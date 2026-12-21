import * as THREE from 'three';
import { ACCS, ACHS, CHALLENGES, CHARS, EMOTES, FURN, LEVELS, MISSIONS, P, PERSON, PROMPTS, CARRY, Placed, SAY, SPECIALS, UPGRADES, furnIndex, teamLevel, upgCost, xpFor } from '../shared/data';
import { BRUSH, CUTS, Head, TOOL_NAMES, TOOLS, scoreHead, startHead, targetFor, unpackHead } from '../shared/hair';
import { CS } from '../shared/game';
import { lookOf } from '../shared/clients';
import { Save, canPlace, cleanSave, newSave, styleOf } from '../shared/save';
import { Lobby, Session, lastRoom, ls } from './net/net';
import { audio } from './audio';
import { Stage } from './render/stage';
import { CutScene } from './render/cut';
import { Refs } from './render/refs';
import { buildFurn } from './render/furniture';
import { buildHero } from './render/people';
import { esc, ic } from './ui/icons';
import { DICAS, Step, lesson, stepDone } from '../shared/tutorial';
import { AUTOR, pixCode, pixQR, podeDoar } from './doacao';

const $ = (s: string, r: ParentNode = document) => r.querySelector(s) as HTMLElement;
const ui = $('#ui'), labels = $('#labels'), modal = $('#modal'), toasts = $('#toasts'), canvas = $('#gl') as HTMLCanvasElement;
const coarse = matchMedia('(pointer:coarse)').matches;
const opt = { q: ls.get('q') || 'auto', cam: (ls.get('cam') || 'auto') as any, guide: ls.get('guide') !== '0', tut: ls.get('tut') !== '0' };

// ---------- renderizador ----------
const gl = (() => { try { return new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { const p = document.querySelector('.boot p'); if (p) p.textContent = 'Este navegador não conseguiu ligar o 3D. Abra no Chrome ou no Safari atualizado, com a aceleração gráfica ligada.'; throw e; } })();
gl.shadowMap.type = THREE.PCFSoftShadowMap; let ratio = 1;
let level = opt.q === 'baixa' ? 0 : opt.q === 'alta' ? 2 : coarse ? 1 : 2;
function quality() { ratio = Math.min(devicePixelRatio || 1, [1, 1.6, 2][level]); gl.shadowMap.enabled = level > 0; stage.scene.traverse(o => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) m.needsUpdate = true; }); resize(); }
let W = innerWidth, H = innerHeight, tixKey = '', stick = { on: -1, x: 0, z: 0 };
function resize() { tixKey = ''; if (screen === 'title') uiKey = ''; if (stick.on >= 0) stick = { on: -1, x: 0, z: 0 }; const si = document.querySelector('.stick i') as HTMLElement | null; if (si) si.style.cssText = ''; W = innerWidth; H = innerHeight; gl.setPixelRatio(ratio); gl.setSize(W, H, false); stage.snapCam = true; }
const stage = new Stage(), cut = new CutScene(), refs = new Refs(gl), lob = new Lobby();
stage.onStep = () => audio.play('step');

// miniaturas dos móveis e personagens (renderizadas uma vez, quando aparecem)
const thumbs = new Map<string, string>();
const tS = new THREE.Scene(), tC = new THREE.PerspectiveCamera(24, 1, .1, 30), tR = new THREE.WebGLRenderTarget(112, 112, { samples: 4, colorSpace: THREE.SRGBColorSpace }); { const d = new THREE.DirectionalLight(0xffffff, 2.2); d.position.set(3, 5, 6); tS.add(d, new THREE.HemisphereLight(0xffffff, 0x9a7a6a, 2)); tS.background = new THREE.Color('#a9826a'); }
function thumb(kind: 'f' | 'h', id: string) {
  const key = kind + id; let u = thumbs.get(key); if (u) return u; const o = kind === 'f' ? buildFurn(id, 1).o : buildHero(+id).root;
  if (kind === 'f') { const two = FURN[furnIndex(id)].w === 2; o.rotation.y = -.45; tC.position.set(two ? .4 : 0, 2.1, two ? 5.6 : 4.4); tC.lookAt(two ? .4 : 0, .68, 0); } else { o.rotation.y = -.15; const k = o.scale.x; tC.position.set(0, 1.18 * k, 2.6); tC.lookAt(0, 1.12 * k, 0); }
  tS.add(o); const S = 112, b = new Uint8Array(S * S * 4); gl.setRenderTarget(tR); gl.render(tS, tC); gl.readRenderTargetPixels(tR, 0, 0, S, S, b); gl.setRenderTarget(null); tS.remove(o);
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d')!, im = c.createImageData(S, S); for (let y = 0; y < S; y++) im.data.set(b.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4); c.putImageData(im, 0, 0); u = cv.toDataURL('image/jpeg', .85); thumbs.set(key, u); return u;
}

// ---------- estado da interface ----------
type Screen = 'title' | 'lobby' | 'play' | 'result';
let S: Session | null = null, screen: Screen = 'title', tab = 'equipe', mode = 'carreira', chal = 0, building = false, myName = ls.get('name') || '', busy = false, uiKey = '', lastEv = 0, evStart = true;
let bsel: { src: 'inv' | 'lay'; id: string; i: number; x: number; z: number; r: number } | null = null;
const me8 = () => S?.pid.slice(0, 8) || '', meta = () => S?.store.get('meta'), dyn = () => S?.store.dyn as any, meP = () => dyn()?.p.find((p: any) => p[16] === me8()), isHost = () => !!S && meta()?.h === S.pid;
const nameOf = (id8: string) => (meta()?.n || []).find((n: any) => n[0].slice(0, 8) === id8)?.[1] || '...';
const cmd = (...m: any[]) => S?.cmd(m), brl = (n: number) => 'R$ ' + Math.round(n).toLocaleString('pt-BR');
function toast(h: string, cls = '', ms = 2600) { const d = document.createElement('div'); d.className = 'toast ' + cls; d.innerHTML = h; toasts.append(d); while (toasts.children.length > 3) toasts.firstChild!.remove(); setTimeout(() => d.remove(), ms); }
function open(h: string, cls = '') { modal.innerHTML = `<div class="win ${cls}" role="dialog" aria-modal="true">${h}</div>`; modal.hidden = false; } function close() { modal.hidden = true; modal.innerHTML = ''; }

function attach(s: Session) {
  S = s; lastEv = 0; evStart = true; cur = null; stage.clear();
  s.store.onSection = (k, v) => { const m = meta(); if (k === 'lay' || (k === 'meta' && m && m.l !== stage.shop)) { const l = S!.store.get('lay'); if (l && m) { stage.setLayout(l, m.l); if (k === 'lay' && building) { bsel = null; stage.setGhost(null); } } } if (k === 'meta') { stage.upShoes = v.u[UPGRADES.findIndex(u => u.id === 'shoes')]; } if (!k.startsWith('h')) uiKey = ''; };
  s.store.onDyn = d => events((d as any).e);
  s.onEnd = m => { quit(false); if (m) open(`<h2>Fim da conexão</h2><p>${esc(m)}</p><button class="btn red" data-a="close">Entendi</button>`); };
  for (const [k, v] of s.store.val) s.store.onSection(k, v);
}
function quit(leave = true) { if (leave) S?.leave(); if (leave) lastRoom.set(''); S = null; building = false; bsel = null; stage.setGhost(null); stage.clear(); cur = null; audio.loop('clip', false); screen = 'title'; uiKey = ''; close(); demo(); }
function demo() { const s = lob.saves.cur; stage.setLayout(s.layout.map(p => [furnIndex(p[0]), p[1], p[2], p[3]]), s.shop); }

// ---------- telas ----------
const player = () => (myName || 'Barbeiro').slice(0, 14);
function titleUI() {
  const on = lob.online; return `<div class="title"><h1 class="logo"><span>NATHANAEL BRAZ</span><b>THE GAME</b></h1><div class="menu">
  <div class="wide"><label class="fl" for="nm">Seu nome</label><input id="nm" class="field" maxlength="14" autocomplete="off" placeholder="Barbeiro" value="${esc(myName)}"></div>
  <button class="btn red big wide" data-a="solo">${ic('play', 26)}Jogar</button><button class="btn blue" data-a="create">${ic('team')}Criar sala</button><button class="btn blue" data-a="code">${ic('key')}Entrar com código</button>
  ${lastRoom.get() ? `<button class="btn green wide" data-a="rejoin">Voltar para a sala ${esc(lastRoom.get())}</button>` : ''}<button class="btn sm" data-a="how">${ic('help')}Como jogar</button><button class="btn sm" data-a="config">${ic('gear')}Configurações</button>${coarse ? `<button class="btn sm" data-a="full">${ic('full')}${innerWidth > innerHeight ? 'Tela cheia' : 'Jogar deitado'}</button>` : ''}
  <div class="net"><i class="dot ${on ? 'on' : netDone ? 'off' : 'mid'}"></i>${on ? 'Multiplayer online pronto' : netDone ? 'Sem multiplayer aqui. Dá para jogar solo.' : 'Conectando o multiplayer...'}</div>${podeDoar() ? `<button class="btn green donate" data-a="doar">${ic('heart')}Apoiar o jogo</button>` : ''}<p class="credit">Jogo criado por <b>${AUTOR}</b></p></div></div>`;
}
let netDone = false; lob.ready.then(() => { netDone = true; uiKey = ''; if (screen === 'title') demo(); });

const TABS = [['equipe', 'team', 'Equipe'], ['jogar', 'play', 'Partida'], ['loja', 'shop', 'Loja'], ['melhorias', 'up', 'Melhorias'], ['feitos', 'cup', 'Conquistas']];
function lobbyUI() {
  const m = meta(), d = dyn(), p = meP(); if (!m || !d || !p) return `<div class="boot"><p>Entrando na sala...</p></div>`; const host = isHost(); let b = '';
  if (tab === 'equipe') {
    const C = CHARS[p[0]], used = new Set(d.p.filter((q: any) => q !== p).map((q: any) => q[0])); b = `<h3>Escolha seu personagem</h3><div class="chars">${CHARS.map((c, i) => `<button data-a="char" data-v="${i}" class="${p[0] === i ? 'on' : ''}" ${!m.dp && used.has(i) ? 'disabled' : ''}><img alt="" src="${thumb('h', String(i))}">${c.name.split(' ')[0]}${c.id === 'joao' ? ' G.' : ''}</button>`).join('')}</div>
    <div class="card" style="margin-top:9px"><b>${C.name}</b><p class="mut" style="margin:2px 0 0">${C.plus}. ${C.minus}.</p><div class="attrs">${([['Rapidez', C.spd], ['Precisão', C.pre], ['Limpeza', C.wash], ['Simpatia', C.charm]] as const).map(([n, v]) => `<div>${n}<div class="bar"><i style="width:${v * 20}%"></i></div></div>`).join('')}</div><div class="ab">${ic('bolt')}<span><b>${C.ability}</b>${C.abilityDesc}</span></div></div>
    <h3>Na sala (${d.p.length} de 5)</h3>${d.p.map((q: any) => { const full = (m.n.find((n: any) => n[0].slice(0, 8) === q[16]) || [''])[0]; return `<div class="pl"><i class="dot ${q[9] ? 'on' : 'off'}"></i><b>${esc(nameOf(q[16]))}${q === p ? ' (você)' : ''}</b><span class="tag">${CHARS[q[0]].name.split(' ')[0]}</span>${full === m.h ? '<span class="tag g">Anfitrião</span>' : host ? `<button class="tag" data-a="kick" data-v="${esc(full)}">Remover</button>` : ''}</div>`; }).join('')}
    <h3>Acessório</h3><div class="inv">${ACCS.map((a, i) => { const own = m.a.includes(a.id); return `<button data-a="${own ? 'acc' : 'buyA'}" data-v="${own ? i : a.id}" class="${p[14] === i ? 'on' : ''}" ${!own && (teamLevel(m.x) < a.team || !host) ? 'disabled style="opacity:.5"' : ''}><b>${a.name}</b>${own ? (p[14] === i ? 'Usando' : 'Usar') : teamLevel(m.x) < a.team ? `Nível ${a.team}` : brl(a.price)}</button>`; }).join('')}</div>
    ${host ? `<div class="seg" style="margin-top:10px"><button data-a="dup" data-v="0" class="${m.dp ? '' : 'on'}">Personagens únicos</button><button data-a="dup" data-v="1" class="${m.dp ? 'on' : ''}">Pode repetir</button></div>` : ''}`;
  } else if (tab === 'jogar') {
    b = `<h3>Modo de jogo</h3><div class="modes">${[['carreira', `Carreira: dia ${m.d}`, 'Ganhe dinheiro e faça a barbearia crescer.'], ['expediente', 'Expediente', `5 minutos valendo recorde${m.b.exp ? ': ' + brl(m.b.exp) : '.'}`], ['livre', 'Modo livre', 'Treine qualquer corte, sem pressa.'], ['desafio', 'Desafios', `${CHALLENGES.filter(c => m.b[c.id]).length} de ${CHALLENGES.length} vencidos.`]].map(([k, n, t]) => `<button data-a="mode" data-v="${k}" class="${mode === k ? 'on' : ''}"><b>${n}</b><span>${t}</span></button>`).join('')}</div>
    ${mode === 'desafio' ? `<h3>Escolha o desafio</h3><div class="modes">${CHALLENGES.map((c, i) => `<button data-a="chal" data-v="${i}" class="${chal === i ? 'on' : ''}"><b>${c.name}</b><span>${c.desc} ${m.b[c.id] ? 'Vencido!' : 'Prêmio: ' + brl(c.prize)}</span></button>`).join('')}</div>` : ''}
    <button class="btn blue" style="width:100%;margin-top:12px" data-a="escola" ${host ? '' : 'disabled'}>${ic('book')}Escola de cortes</button><h3>Missões</h3><div class="list">${m.ms.map((q: any) => { const M = MISSIONS[q[0]]; return `<div class="row"><div><b>${M.text}</b><div class="bar"><i style="width:${Math.min(100, q[1] / M.goal * 100)}%"></i></div></div><span class="tag g">${brl(M.prize)}</span></div>`; }).join('')}</div>`;
  } else if (tab === 'loja') {
    const L = LEVELS[m.l], inv = S!.store.get('inv') || {}, lay = S!.store.get('lay') || []; b = `${L ? `<div class="big-exp"><h2>${L.name}</h2><p>${L.desc} Nível ${m.l + 1} da barbearia.</p><button class="btn sm red" data-a="expand" ${!host || m.m < L.cost || teamLevel(m.x) < L.team ? 'disabled' : ''}>${teamLevel(m.x) < L.team ? `Precisa de equipe nível ${L.team}` : `Expandir por ${brl(L.cost)}`}</button></div>` : '<div class="big-exp"><h2>Império Braz</h2><p>A barbearia chegou ao tamanho máximo!</p></div>'}
    <button class="btn blue" style="width:100%;margin-bottom:12px" data-a="build" ${host ? '' : 'disabled'}>${ic('build')}Arrumar os móveis</button><h3>Móveis e decoração</h3><div class="list">${FURN.map((f, i) => { const have = lay.filter((q: any) => q[0] === i).length + (inv[f.id] || 0), max = f.id === 'chair' ? LEVELS[m.l - 1].chairs : f.max ?? 12; return `<div class="row ${f.lvl > m.l ? 'done' : ''}"><img alt="" src="${thumb('f', f.id)}"><div><b>${f.name}</b><span>${f.desc}${f.style ? ` Estilo +${f.style}.` : ''} Você tem ${have}.</span></div><button class="btn sm price green" data-a="buyF" data-v="${f.id}" ${!host || f.lvl > m.l || have >= max || m.m < f.price ? 'disabled' : ''}>${f.lvl > m.l ? `Nível ${f.lvl}` : have >= max ? 'Máximo' : brl(f.price)}</button></div>`; }).join('')}</div>`;
  } else if (tab === 'melhorias') b = `<h3>Melhorias da equipe</h3><div class="list">${UPGRADES.map((u, i) => { const l = m.u[i], c = upgCost(u, l); return `<div class="row"><div><b>${u.name}</b><span>${u.desc}</span><div class="pips">${Array.from({ length: u.max }, (_, k) => `<i class="${k < l ? 'on' : ''}"></i>`).join('')}</div></div><button class="btn sm price green" data-a="buyU" data-v="${u.id}" ${!host || l >= u.max || m.m < c ? 'disabled' : ''}>${l >= u.max ? 'Máximo' : brl(c)}</button></div>`; }).join('')}</div>`;
  else { const st = S!.store.get('stats') || {}; const lv = teamLevel(m.x), lay = (S!.store.get('lay') || []).map((q: any) => [FURN[q[0]].id, q[1], q[2], q[3]] as Placed); b = `<div class="card"><b>Equipe nível ${lv}</b><div class="bar"><i style="width:${(m.x - xpFor(lv)) / (xpFor(lv + 1) - xpFor(lv)) * 100}%"></i></div><p class="mut" style="margin:6px 0 0">${m.x} de ${xpFor(lv + 1)} pontos. ${CUTS.find(c => c.lvl > lv) ? `Próximo corte: ${CUTS.filter(c => c.lvl > lv).sort((a, c) => a.lvl - c.lvl)[0].name}.` : 'Todos os cortes liberados!'} Estilo da casa: ${styleOf(lay)}.</p></div><h3>Conquistas (${m.ac.length} de ${ACHS.length})</h3><div class="list">${ACHS.map((a, i) => { const ok = m.ac.includes(i), v = a.stat === 'shop' ? m.l : a.stat === 'style' ? styleOf(lay) : a.stat === 'team' ? lv : st[a.stat] || 0; return `<div class="row">${ic(ok ? 'cup' : 'lock', 26)}<div><b>${a.name}</b><span>${a.desc}</span>${ok ? '' : `<div class="bar"><i style="width:${Math.min(100, v / a.goal * 100)}%"></i></div>`}</div><span class="tag ${ok ? 'g' : ''}">${ok ? 'Feito' : brl(a.prize)}</span></div>`; }).join('')}</div>`; }
  const names: any = { carreira: `Abrir o dia ${m.d}`, expediente: 'Começar expediente', livre: 'Treinar cortes', desafio: 'Começar desafio' };
  return `<div class="lobby"><div class="ltop"><button class="ibtn" data-a="leave" aria-label="Sair">${ic('back')}</button>${S!.kind === 'solo' ? '' : `<button class="code" data-a="copy"><small>Código<br>da sala</small>${esc(S!.code)}${ic('copy', 20)}</button>`}<div class="purse">${ic('coin')}${m.m.toLocaleString('pt-BR')}</div></div>
  <div class="sheet"><div class="tabs">${TABS.map(([k, i, n]) => `<button data-a="tab" data-v="${k}" class="${tab === k ? 'on' : ''}">${ic(i)}${n}</button>`).join('')}</div><div class="body">${b}</div><div class="foot">${host ? `<button class="btn red" data-a="start">${ic('play')}${names[mode]}</button>` : '<button class="btn" disabled>Esperando o anfitrião começar</button>'}</div></div></div>`;
}
function buildUI() {
  const inv = S?.store.get('inv') || {}, ks = Object.keys(inv); return `<div class="bld"><div class="dock"><div class="mut" style="text-align:center">${bsel ? 'Toque no chão para escolher o lugar.' : 'Toque em um móvel para mover ou escolha um do estoque.'}</div>${ks.length ? `<div class="inv">${ks.map(k => `<button data-a="binv" data-v="${k}" class="${bsel?.src === 'inv' && bsel.id === k ? 'on' : ''}"><img alt="" src="${thumb('f', k)}">${FURN[furnIndex(k)].name} (${inv[k]})</button>`).join('')}</div>` : ''}
  <div class="cf">${bsel ? `<button class="btn sm" data-a="brot">${ic('rot')}Girar</button>${bsel.src === 'lay' ? `<button class="btn sm" data-a="bstore">${ic('box')}Guardar</button>` : ''}<button class="btn sm" data-a="bcancel" aria-label="Cancelar">${ic('x')}</button><button class="btn sm green" data-a="bok">${ic('check')}Colocar</button>` : `<button class="btn sm green" data-a="bdone">${ic('check')}Pronto</button>`}</div></div></div>`;
}
function hudUI() {
  return `<div class="hud"><div class="stick"><i></i></div><div class="htop"><div class="pill t">${ic('clock')}<span id="h-t"></span></div><div class="pill g">${ic('coin')}<span id="h-m"></span></div><div class="pill c" id="h-c" hidden></div><div class="sp"></div><button class="ibtn" data-a="pause" aria-label="Pausar">${ic('pause')}</button></div><div class="tix"></div><div class="tip" hidden></div>
  <div class="act"><button class="emo" data-a="emos" aria-label="Falar com a equipe">${ic('chat')}</button><button class="abi" id="b-q" aria-label="Habilidade especial">${ic('bolt', 30)}</button><button class="run" id="b-r" aria-label="Correr">${ic('run', 30)}</button><button class="main" id="b-a"></button></div><div class="emos" hidden>${EMOTES.map((e, i) => `<button class="btn sm" data-a="emote" data-v="${i}">${e}</button>`).join('')}</div><div class="keys">WASD anda. Shift corre. Espaço age. Q especial. T fala.</div></div>`;
}
function resultUI() {
  const r = S?.store.get('res'); if (!r) return ''; const T: any = { carreira: 'Dia encerrado', expediente: r.rec ? 'Novo recorde!' : 'Expediente encerrado', desafio: r.win ? 'Desafio vencido!' : 'Não foi dessa vez' };
  return `<div style="position:absolute;inset:0;display:grid;place-items:center;padding:14px;background:rgba(12,10,16,.55)"><div class="win res"><h2 style="text-align:center;font-size:30px">${T[r.mode]}</h2><div class="stars">${[0, 1, 2].map(i => `<span class="${i < r.stars ? 'on' : ''}" style="animation-delay:${i * .25}s">${ic('star', 58)}</span>`).join('')}</div>
  <div class="kv"><span>Dinheiro ganho</span><b>${brl(r.money)}</b><span>Gorjetas</span><b>${brl(r.tips)}</b>${r.prize ? `<span>Bônus</span><b>${brl(r.prize)}</b>` : ''}<span>Cortes</span><b>${r.cuts}</b><span>Qualidade média</span><b>${r.avg}%</b><span>Desistiram de esperar</span><b>${r.lost}</b><span>Melhor sequência</span><b>${r.best}</b></div>
  <div class="card">${r.per.map((p: any) => `<div class="pl"><b>${esc(p[0])}</b><span class="tag">${p[2]} ${p[2] === 1 ? 'corte' : 'cortes'}</span><span class="tag">${p[3] + p[4]} ${p[3] + p[4] === 1 ? 'ajuda' : 'ajudas'}</span></div>`).join('')}</div>${isHost() ? '<button class="btn red" data-a="again">Voltar para a barbearia</button>' : '<p style="text-align:center">Esperando o anfitrião...</p>'}</div></div>`;
}
const HOW = `<h2>Como jogar</h2><ul class="how"><li>${ic('hand')}Chegue perto do cliente e chame. Ele segue você.</li><li>${ic('drop')}Se aparecer a gota, leve ao lavatório e segure o botão de ação.</li><li>${ic('chair')}Leve até uma cadeira limpa.</li><li>${ic('cape')}Pegue uma capa no estoque e coloque nele. Ferramenta que faltar está no painel.</li><li>${ic('maquina')}Corte de verdade: escolha a altura e passe o dedo no cabelo. Laranja falta cortar, verde está certo, vermelho passou do ponto.</li><li>${ic('navalha')}Penteie, seque e faça o contorno com a navalha. Conta no acabamento.</li><li>${ic('cash')}Cobre no balcão para ganhar a gorjeta.</li><li>${ic('broom')}Varra a cadeira com a vassoura para o próximo.</li></ul><p class="mut">Jogo criado por ${AUTOR}. Todo mundo pode fazer tudo, ao mesmo tempo. Até no mesmo cliente!</p><button class="btn red" data-a="close">Bora!</button>`;
function configUI() {
  open(`<h2>Configurações</h2><label>Efeitos sonoros<input type="range" id="v-sfx" min="0" max="1" step=".05" value="${audio.vol.sfx}"></label><label>Música<input type="range" id="v-mus" min="0" max="1" step=".05" value="${audio.vol.mus}"></label><div>Gráficos<div class="seg">${['auto', 'baixa', 'alta'].map(q => `<button data-a="q" data-v="${q}" class="${opt.q === q ? 'on' : ''}">${q === 'auto' ? 'Automático' : q === 'baixa' ? 'Leve' : 'Bonito'}</button>`).join('')}</div></div><div>Tutorial em todos os cortes<div class="seg"><button data-a="tut" class="${opt.tut ? 'on' : ''}" ${opt.tut ? 'disabled' : ''}>Ligado</button><button data-a="tut" class="${opt.tut ? '' : 'on'}" ${opt.tut ? '' : 'disabled'}>Desligado</button></div></div><div>Câmera<div class="seg">${['auto', 'inteira', 'seguir'].map(q => `<button data-a="cam" data-v="${q}" class="${opt.cam === q ? 'on' : ''}">${q === 'auto' ? 'Automática' : q === 'inteira' ? 'Tudo' : 'Seguir'}</button>`).join('')}</div></div>${S?.kind === 'servidor' || lob.server ? '' : `<p class="mut">${lob.saves.cloud ? 'Seu progresso fica salvo na sua conta.' : 'Seu progresso fica salvo neste aparelho.'}</p>`}<button class="btn red" data-a="close">Pronto</button>`);
  $('#v-sfx').oninput = e => { audio.set('sfx', +(e.target as HTMLInputElement).value); audio.play('snip'); }; $('#v-mus').oninput = e => audio.set('mus', +(e.target as HTMLInputElement).value);
}

// ---------- tela cheia deitada ----------
/** Android: tela cheia e gira sozinho. iPhone não deixa o site girar a tela, então explica como fazer. */
async function landscape() {
  const d = document as any, el = document.documentElement as any, full = d.fullscreenElement || d.webkitFullscreenElement;
  if (full) { try { (window.screen as any).orientation?.unlock?.(); } catch { /* */ } await (d.exitFullscreen || d.webkitExitFullscreen).call(d).catch?.(() => {}); return; }
  let ok = false; try { await (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' }); ok = true; } catch { /* sem tela cheia */ }
  try { await (window.screen as any).orientation.lock('landscape'); return; } catch { /* sem trava de rotação */ }
  if (innerHeight > innerWidth) toast('Agora vire o celular de lado. Se não girar, ligue a rotação automática.', '', 4500); else if (!ok) toast('Este navegador não abre em tela cheia.');
}
document.addEventListener('fullscreenchange', () => setTimeout(resize, 120));

// ---------- cliques ----------
document.addEventListener('pointerdown', () => audio.unlock(), true);
document.addEventListener('click', async e => {
  const b = (e.target as HTMLElement).closest('[data-a]') as HTMLButtonElement | null; if (!b || b.disabled) return; const a = b.dataset.a!, v = b.dataset.v || ''; audio.play('ui');
  const go = async (f: () => Promise<Session | string>) => { if (busy) return; busy = true; open('<h2>Conectando...</h2><p>Só um instante.</p>'); let r: Session | string; try { r = await f(); } catch { r = 'Algo deu errado na conexão. Tente de novo.'; } busy = false; if (typeof r === 'string') { lastRoom.set(''); uiKey = ''; open(`<h2>Não deu certo</h2><p>${esc(r)}</p><button class="btn red" data-a="close">Entendi</button>`); } else { close(); tab = 'equipe'; attach(r); } };
  switch (a) {
    case 'close': close(); break; case 'how': open(HOW); break; case 'config': configUI(); break; case 'full': landscape(); break;
    case 'escola': open(`<h2>Escola de cortes</h2><p>Escolha um corte e aprenda fazendo. Aqui não dá para errar: a máquina não passa do ponto. O cliente seguinte pede o mesmo corte, para você treinar quanto quiser.</p><div class="modes">${aulaBtns()}</div><button class="btn sm" data-a="close">Voltar</button>`, 'esc'); break;
    case 'aula': startAula(+v); break; case 'askip': if (aula) aulaStep(aula.i + 1); break;
    case 'tut': opt.tut = !opt.tut; ls.set('tut', opt.tut ? '1' : '0'); if (!modal.hidden) configUI(); else toast(opt.tut ? 'Tutorial ligado' : 'Tutorial escondido. Toque no livro para voltar.'); break; case 'passos': if (cur) open(`<h2>${CUTS[cur.ci].name}: passo a passo</h2><p>${DICAS[CUTS[cur.ci].id]}</p><ol class="passos">${lesson(cur.ci, cur.seed).map(s => `<li><b>${s.title}</b>${s.text}</li>`).join('')}</ol><button class="btn red" data-a="close">Entendi</button>`); break;
    case 'doar': if (podeDoar()) open(`<h2>Apoiar o jogo</h2><div class="pix">${pixQR()}</div><div class="pixt"><p>Este jogo foi criado por <b>${AUTOR}</b>. Toda doação vai direto para ele, por Pix. O valor é você que escolhe.</p><p class="mut">Doar é opcional e não dá vantagem no jogo. Antes de confirmar, veja se o nome no seu banco é o do criador ou do responsável por ele. Se você é criança, peça para um adulto.</p><button class="btn green" data-a="pix">${ic('copy')}Copiar código Pix</button><button class="btn sm" data-a="close">Voltar</button></div>`, 'doa'); break;
    case 'pix': try { await navigator.clipboard.writeText(pixCode()); toast('Código copiado. Cole no app do seu banco, em Pix copia e cola.', '', 4000); } catch { toast('Não consegui copiar. Use o QR Code.', 'bad'); } break;
    case 'solo': await lob.saves.ready.catch(() => {}); if (lob.server) { go(() => lob.create(player())); break; } attach(lob.solo(player())); tab = 'jogar'; if (!ls.get('seen')) { ls.set('seen', '1'); open(HOW); } break;
    case 'create': go(() => lob.create(player())); break; case 'rejoin': go(() => lob.join(lastRoom.get(), player())); break;
    case 'code': open(`<h2>Entrar com código</h2><input id="cd" class="field" maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="Ex.: K7M2P" aria-label="Código da sala" style="text-transform:uppercase;text-align:center;letter-spacing:.2em;font-size:26px"><button class="btn blue" data-a="join">Entrar na sala</button><button class="btn sm" data-a="close">Cancelar</button>`); $('#cd').focus(); break;
    case 'join': { const c = ($('#cd') as HTMLInputElement).value; go(() => lob.join(c, player())); break; }
    case 'copy': try { await navigator.clipboard.writeText(S!.code); toast('Código copiado. Mande para os amigos!'); } catch { toast(`Código: ${esc(S!.code)}`); } break;
    case 'leave': open(`<h2>Sair da sala?</h2><p>${S?.game && S.kind === 'canal' ? 'Você é o anfitrião: a sala fecha para todos. O progresso fica salvo.' : 'O progresso da barbearia fica salvo.'}</p><button class="btn red" data-a="quit">Sair</button><button class="btn sm" data-a="close">Ficar</button>`); break;
    case 'quit': quit(); break;
    case 'tab': tab = v; uiKey = ''; break; case 'mode': mode = v; uiKey = ''; break; case 'chal': chal = +v; uiKey = ''; break;
    case 'char': case 'acc': cmd(a, +v); break; case 'dup': cmd('dup', +v === 1); break; case 'kick': case 'buyU': case 'buyF': case 'buyA': cmd(a, v); break; case 'expand': cmd('expand'); break;
    case 'start': cmd('start', mode, chal); break; case 'again': cmd('lobby'); break;
    case 'build': building = true; stage.endLineup(); bsel = null; stage.snapCam = true; uiKey = ''; break; case 'bdone': building = false; bsel = null; stage.setGhost(null); uiKey = ''; break;
    case 'binv': { const f = FURN[furnIndex(v)], L = LEVELS[meta().l - 1], lay = layoutP(); bsel = { src: 'inv', id: v, i: -1, x: 4, z: 3, r: 0 }; out: for (let z = 0; z < L.h; z++) for (let x = 0; x < L.w; x++) if (canPlace(lay, [f.id, x, z, 0], meta().l)) { bsel.x = x; bsel.z = z; break out; } ghost(); break; }
    case 'brot': if (bsel) { bsel.r = (bsel.r + 1) % 4; ghost(); } break; case 'bcancel': bsel = null; stage.setGhost(null); uiKey = ''; break; case 'bstore': if (bsel) { cmd('store', bsel.i); bsel = null; stage.setGhost(null); uiKey = ''; } break;
    case 'bok': if (bsel) { if (bsel.src === 'inv') cmd('put', bsel.id, bsel.x, bsel.z, bsel.r); else cmd('move', bsel.i, bsel.x, bsel.z, bsel.r); } break;
    case 'pause': cmd('pause', true); break; case 'resume': cmd('pause', false); break; case 'end': cmd('end'); close(); break;
    case 'emos': $('.emos').hidden = !$('.emos').hidden; break; case 'emote': cmd('emote', +v); $('.emos').hidden = true; break;
    case 'q': opt.q = v; ls.set('q', v); level = v === 'baixa' ? 0 : v === 'alta' ? 2 : coarse ? 1 : 2; quality(); configUI(); break; case 'cam': opt.cam = v; stage.camMode = v as any; ls.set('cam', v); configUI(); break;
    case 'tool': ct.tool = +v; ct.guard = ct.tool === 3 ? 0 : ct.tool === 1 ? 6 : 2; cutUI(); break; case 'gd': ct.guard = +v; cutUI(); break; case 'view': cut.tYaw = near(cut.tYaw, -(+v) * Math.PI / 180); cut.tPitch = .1; break; case 'vtop': cut.tPitch = cut.tPitch > .6 ? .1 : 1.0; break;
    case 'guide': opt.guide = !opt.guide; ls.set('guide', opt.guide ? '1' : '0'); cut.dirty = true; cutUI(); break; case 'cexit': cmd('x'); break;
    case 'cdone': { const q = score(); if (q && q.total < .6 && !sure) { sure = true; open(`<h2>Já terminou?</h2><p>O corte está em ${Math.round(q.total * 100)}%. O cliente pode não gostar.</p><button class="btn green" data-a="cdone">Terminar assim</button><button class="btn sm" data-a="keep">Continuar cortando</button>`); } else { sure = false; close(); cmd('f'); } break; } case 'keep': sure = false; close(); break;
    case 'pcut': open(`<h2>Escolha o corte</h2><div class="modes">${CUTS.map((c, i) => `<button data-a="pset" data-v="${i}"><img alt="" style="width:100%;border-radius:9px" src="${refs.get(i, 7)}"><b style="margin-top:6px">${c.name}</b></button>`).join('')}</div><button class="btn sm" data-a="close">Voltar</button>`); break; case 'pset': cmd('pcut', +v); close(); break;
  }
});
document.addEventListener('input', e => { const t = e.target as HTMLInputElement; if (t.id === 'nm') { myName = t.value.trim(); ls.set('name', myName); } });
const near = (a: number, b: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a));
const layoutP = (skip = -1): Placed[] => (S?.store.get('lay') || []).filter((_: any, i: number) => i !== skip).map((q: any) => [FURN[q[0]].id, q[1], q[2], q[3]]);
function ghost() { if (!bsel) return; stage.setGhost({ ...bsel, ok: canPlace(layoutP(bsel.i), [bsel.id, bsel.x, bsel.z, bsel.r], meta().l), hide: bsel.src === 'lay' ? bsel.i : -1 }); uiKey = ''; }

// ---------- controles ----------
const keys = new Set<string>(); let runT = false, hold = false, sent = '', sentT = 0;
addEventListener('keydown', e => {
  if ((e.target as HTMLElement).tagName === 'INPUT') { if (e.key === 'Enter') $('[data-a=join]')?.click(); return; } const k = e.code; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(k)) e.preventDefault(); if (e.repeat) return; keys.add(k); audio.unlock();
  if (screen !== 'play' || !modal.hidden) { if (k === 'Escape' && !modal.hidden && dyn()?.pz) cmd('pause', false); return; }
  if (cur) { if (/^Digit[1-5]$/.test(k)) $(`[data-a=tool][data-v="${+k[5] - 1}"]`)?.click(); else if (k === 'KeyG') $('[data-a=guide]')?.click(); else if (k === 'Escape') cmd('x'); else if (k === 'KeyQ') cmd('q'); else if (k === 'Enter') $('[data-a=cdone]')?.click(); else if (k === 'BracketLeft' || k === 'Minus' || k === 'BracketRight' || k === 'Equal') { ct.guard = Math.max(0, Math.min(ct.tool === 3 ? 1 : 8, ct.guard + (k === 'BracketLeft' || k === 'Minus' ? -1 : 1))); cutUI(); } return; }
  if (k === 'Space' || k === 'KeyE') press(); else if (k === 'KeyQ') cmd('q'); else if (k === 'Escape' || k === 'KeyP') cmd('pause', true); else if (k === 'KeyT') $('[data-a=emos]')?.click();
});
addEventListener('keyup', e => { keys.delete(e.code); if (e.code === 'Space' || e.code === 'KeyE') hold = false; }); addEventListener('blur', () => { keys.clear(); hold = false; stick = { on: -1, x: 0, z: 0 }; });
function press() { hold = true; cmd('a'); }
document.addEventListener('pointerdown', e => {
  const t = e.target as HTMLElement; if (t.closest('#b-a')) { t.closest('#b-a')!.classList.add('dn'); press(); hid = e.pointerId; } else if (t.closest('#b-q')) cmd('q'); else if (t.closest('#b-r')) { runT = !runT; $('#b-r').classList.toggle('on', runT); }
  else if (t.closest('.stick')) { const i = $('.stick i'), r = $('.stick').getBoundingClientRect(); stick.on = e.pointerId; sx = Math.max(72, Math.min(r.width - 40, e.clientX)); sy = Math.max(r.top + 50, Math.min(H - 70, e.clientY)); i.style.left = sx - 64 + 'px'; i.style.bottom = H - sy - 64 + 'px'; moveStick(e); }
}); let sx = 0, sy = 0, hid = -1;
function moveStick(e: PointerEvent) { let x = (e.clientX - sx) / 52, y = (e.clientY - sy) / 52; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } const i = $('.stick i'); i?.style.setProperty('--x', x * 34 + 'px'); i?.style.setProperty('--y', y * 34 + 'px'); stick.x = l < .18 ? 0 : x; stick.z = l < .18 ? 0 : y; }
document.addEventListener('pointermove', e => { if (e.pointerId === stick.on) moveStick(e); });
const lift = (e: PointerEvent) => { if (e.pointerId === hid) { hid = -1; hold = false; $('#b-a')?.classList.remove('dn'); } if (e.pointerId === stick.on) { stick = { on: -1, x: 0, z: 0 }; const i = $('.stick i'); if (i) { i.style.cssText = ''; } } }; document.addEventListener('pointerup', lift); document.addEventListener('pointercancel', lift);
document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault());
function sendInput(now: number) {
  let x = stick.x, z = stick.z; if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1; if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1; if (keys.has('KeyW') || keys.has('ArrowUp')) z -= 1; if (keys.has('KeyS') || keys.has('ArrowDown')) z += 1; const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; } if (cur || !modal.hidden || dyn()?.pz) x = z = 0;
  x = Math.round(x * 50) / 50; z = Math.round(z * 50) / 50; const run = runT || keys.has('ShiftLeft') || keys.has('ShiftRight'); stage.input = { dx: x, dz: z, run }; const m = ['i', x, z, run ? 1 : 0, hold && !cur ? 1 : 0], k = m.join(); if (k !== sent || now - sentT > 700) { sent = k; sentT = now; S?.input(m); }
}

// ---------- escola de cortes ----------
let aula: { cut: number; steps: Step[]; i: number; key: string } | null = null, wantAula = -1;
const feitas = () => new Set((ls.get('aulas') || '').split(',').filter(Boolean)), aulaBtns = () => { const f = feitas(); return CUTS.map((c, i) => `<button data-a="aula" data-v="${i}"><img alt="" style="width:100%;border-radius:9px" src="${refs.get(i, 7)}"><b style="margin-top:6px">${c.name}</b><span>${f.has(c.id) ? 'Aula feita!' : 'Dificuldade ' + c.hard + ' de 5'}</span></button>`).join(''); };
function aulaStep(i: number) { if (!aula || !cur) return; aula.i = i; const s = aula.steps[i]; if (s) { ct.tool = s.tool; ct.guard = s.guard; cut.tYaw = near(cut.tYaw, s.yaw); cut.tPitch = s.cells.length && s.cells.every(c => c >= 80) ? .6 : .1; } cut.focus = new Set(s?.cells || []); cut.dirty = true; cutUI(); }
/** O tutorial vale para TODO cliente, sempre que o corte aparecer. Só some se o jogador desligar. */
function aulaTick() {
  if (!cur) { if (aula) { aula = null; cut.focus = undefined; } return; }
  const free = dyn().r[5] === 'l';
  if (wantAula >= 0 && free) { if (wantCut !== cur.key) { wantCut = cur.key; cmd('pcut', wantAula); } if (cur.ci === wantAula) wantAula = -1; else return; }
  const on = opt.tut && !!dyn().r[7];
  if (!on) { if (aula) { aula = null; cut.focus = undefined; cut.dirty = true; cutUI(); } }
  else if (!aula || aula.key !== cur.key) { const st = lesson(cur.ci, cur.seed); if (cut.h.wet > 20) st.splice(0, 0, { title: 'Seque', text: 'O cabelo está molhado. Passe o secador até secar.', tool: 4, guard: 0, cells: [], kind: 'dry', yaw: -.45 }); aula = { cut: cur.ci, steps: st, i: 0, key: cur.key }; let i = 0; while (st[i] && passou(st[i])) i++; aulaStep(i); }
  if (free) { const k = cur.key + (aula ? 1 : 0); if (k !== protKey) { protKey = k; cmd('aulaP', !!aula); } }
  const s = aula?.steps[aula.i]; if (!aula || !s) return; const b = $('#a-p'); if (b) b.style.width = Math.min(100, stepDone(s, cut.h) * 100) + '%';
  if (passou(s)) { audio.play('done'); let i = aula.i + 1; while (aula.steps[i] && passou(aula.steps[i])) i++; aulaStep(i); }
}
let wantCut = '', protKey = ''; const passou = (s: Step) => stepDone(s, cut.h) >= (s.kind === 'cut' ? .97 : 1), protege = () => !!aula && dyn()?.r[5] === 'l';
function startAula(i: number) { close(); opt.tut = true; ls.set('tut', '1'); wantAula = i; wantCut = ''; if (dyn()?.ph !== 'p') cmd('start', 'livre', 0); }

// ---------- cena de corte ----------
interface Cur { chair: number; key: string; id: number; seed: number; ci: number; prod: boolean; start: number[]; hv: any; last: number; tools: number }
let cur: Cur | null = null, ct = { tool: 0, guard: 2 }, batch: number[] = [], bt = 0, sure = false, drag: { id: number; m: 'cut' | 'rot'; x: number; y: number; lx: number; ly: number } | null = null, sfxT = 0, using = 0, lq = 0;
const radius = (t: number) => { const u = meta()?.u || [], g = (id: string) => u[UPGRADES.findIndex(q => q.id === id)] || 0; return BRUSH[t] * (1 + (t === 0 ? g('clip') * .12 : t === 1 ? g('sciss') * .1 : t === 3 ? g('razor') * .15 : 0)); };
const power = (t: number) => { const u = meta()?.u || [], pre = CHARS[meP()?.[0] || 0].pre - 3; return t === 1 ? 1 + Math.floor((u[1] || 0) / 3) : t === 2 || t === 4 ? 1 + pre * .12 : 1; };
function score() { return cur ? scoreHead(cut.h, cut.target, cur.start, false, true) : null; }
function syncCut() {
  const p = meP(), d = dyn(); if (!p || p[6] < 0 || d.ph !== 'p') { if (cur) { cur = null; drag = null; batch = []; sure = false; uiKey = ''; stage.snapCam = true; if (modal.querySelector('[data-a=cdone]')) close(); for (const l of ['clip', 'dry', 'razor']) audio.loop(l, false); } return; }
  const st = d.s.find((s: any) => s[0] === p[6]), c = st && d.c.find((c: any) => c[0] === st[1]); if (!c) return; const key = c[0] + '.' + c[1] + '.' + c[3];
  if (!cur || cur.key !== key) { const h = startHead(c[3], c[1]), hv = S!.store.get('h' + c[0]); const fresh = !cur || cur.id !== c[0]; cur = { chair: p[6], key, id: c[0], seed: c[1], ci: c[3], prod: false, start: [...h.len], hv: fresh ? null : hv, last: 0, tools: st[2] }; cut.load(lookOf(c[1], !!c[2]), h, targetFor(c[3], c[1])); if (fresh) { cut.tYaw = cut.yaw = -.5; cut.tPitch = .1; } batch = []; uiKey = ''; }
  cur.prod = !!(c[9] & 2) && !(c[9] & 4); if (cur.tools !== st[2]) { cur.tools = st[2]; cutUI(); }
  const hv = S!.store.get('h' + c[0]); if (hv && hv !== cur.hv) { cur.hv = hv; const s = unpackHead(hv), idle = performance.now() - cur.last > 1500, L = cut.h; if (idle) cut.h = s; else { for (let i = 0; i < L.len.length; i++) L.len[i] = Math.min(L.len[i], s.len[i]); L.fin |= s.fin; L.prep = Math.max(L.prep, s.prep); L.wet = Math.min(L.wet, s.wet); } cut.dirty = true; }
  const bar = $('#c-p'); if (bar) { const live = d.r[5] === 'l'; bar.style.width = (live ? 100 : c[8]) + '%'; bar.style.background = c[8] < 30 ? 'var(--red)' : c[8] < 60 ? 'var(--gold)' : '#31d673'; } const T = $('#c-t'); if (T) T.textContent = d.r[5] === 'l' ? 'Treino' : tm(d.r[0]);
  const q = $('#b-cq'); if (q) { q.innerHTML = p[7] > 0 ? String(p[7]) : ic('bolt'); }
  if (performance.now() - lq > 250) { lq = performance.now(); const s = score()!; const el = $('.live'); if (el) el.innerHTML = [['Precisão', s.prec], ['Simetria', s.sym], ['Altura', s.len], ['Acabam.', s.fin]].map(([n, v]) => `<div>${n}<div class="bar"><i style="width:${(v as number) * 100}%"></i></div></div>`).join(''); const n = $('#c-n'); if (n) n.textContent = cutHint(); }
}
function cutHint() { if (!cur) return ''; const h = cut.h; if (h.wet > 40 && cur.tools & 16) return 'Cabelo molhado: use o secador.'; if (h.prep < 60 && cur.tools & 4) return 'Comece com o pente para alinhar o cabelo.'; const s = score()!; if (s.prec > .82 && h.fin !== 0xffff && cur.tools & 8) return 'Faça o contorno com a navalha nos pontos azuis.'; if (cur.prod && s.prec > .7) return 'Este cliente quer pomada. Alguém traz da prateleira?'; return CUTS[cur.ci].tools + '.'; }
function cutUI() {
  if (!cur) return; const c = CUTS[cur.ci], l = lookOf(cur.seed, false), T = ct.tool, max = T === 0 ? [0, 1, 2, 3, 4, 5, 6] : [2, 3, 4, 5, 6, 7, 8], d = dyn(), g = d.r[7] && opt.guide; cut.guide = !!g; cut.dirty = true; if (!(cur.tools & (1 << T))) { const n = [0, 1, 2, 3, 4].find(i => cur!.tools & (1 << i)); if (n !== undefined) { ct.tool = n; return cutUI(); } }
  const gd = T <= 1 ? `<span>${T ? 'Deixar no' : 'Pente nº'}</span>${max.map(i => `<button data-a="gd" data-v="${i}" class="${ct.guard === i ? 'on' : ''}">${i}</button>`).join('')}` : T === 3 ? `<button class="txt ${ct.guard ? '' : 'on'}" data-a="gd" data-v="0">Contorno</button><button class="txt ${ct.guard ? 'on' : ''}" data-a="gd" data-v="1">Raspar na pele</button>` : `<span style="width:auto">${T === 2 ? 'Passe o pente por todo o cabelo.' : 'Passe o secador até secar.'}</span>`;
  ui.innerHTML = `<div class="cut ${aula ? 'inaula' : ''} ${d.r[5] === 'l' ? 'livre' : ''}">${aulaCard()}<div class="ref"><img alt="Foto do corte pedido: frente, lado e costas" src="${refs.get(cur.ci, cur.seed, l.hair, l.skin, l.curly)}"><div><b>${c.name}</b><span id="c-n">${cutHint()}</span></div><div class="bar" style="padding:0;border-radius:0;height:7px;margin:0"><i id="c-p"></i></div></div>
  <div class="cside"><div class="pill"><span id="c-t"></span></div><button class="ibtn" data-a="tut" aria-label="Ligar ou esconder o tutorial" style="${opt.tut && d.r[7] ? 'background:var(--blue)' : ''}" ${d.r[7] ? '' : 'disabled'}>${ic('book')}</button><button class="ibtn" data-a="guide" aria-label="Guia de cores" style="${g ? 'background:var(--green)' : ''}" ${d.r[7] ? '' : 'disabled'}>${ic('eye')}</button><button class="ibtn" id="b-q" aria-label="Habilidade especial" style="background:var(--gold);color:var(--ink)"><span id="b-cq">${ic('bolt')}</span></button></div><div class="live"></div>
  <div class="views"><button class="btn" data-a="view" data-v="0">Frente</button><button class="btn" data-a="view" data-v="90">Lado</button><button class="btn" data-a="view" data-v="180">Nuca</button><button class="btn" data-a="view" data-v="270">Lado</button><button class="btn" data-a="vtop">Topo</button></div>
  <div class="dock"><div class="tools">${TOOLS.map((t, i) => `<button data-a="tool" data-v="${i}" class="${T === i ? 'on' : ''}" ${cur!.tools & (1 << i) ? '' : 'disabled'}>${ic(t, 26)}${TOOL_NAMES[i]}</button>`).join('')}</div><div class="gd">${gd}</div><div class="cf"><button class="btn sm" data-a="cexit">${ic('back')}Sair</button>${d.r[5] === 'l' ? '<button class="btn sm blue" data-a="pcut">Trocar corte</button><button class="btn sm blue" data-a="escola">Aulas</button>' : ''}<button class="btn sm green" data-a="cdone">${ic('check')}Terminar</button></div></div></div>`; uiKey = 'cut' + cur.key;
}
function aulaCard() {
  if (!aula) return ''; const s = aula.steps[aula.i], n = aula.steps.length;
  return `<div class="aula"><div class="ah"><b>${s ? `${aula.i + 1} de ${n}: ${s.title}` : 'Corte pronto!'}</b>${s ? '<button data-a="askip">Pular</button>' : ''}</div><p>${s && !(cur!.tools & (1 << s.tool)) ? `Falta ${s.tool === 2 ? 'o pente' : s.tool === 4 ? 'o secador' : 'a ' + TOOL_NAMES[s.tool].toLowerCase()} aqui. Saia, pegue no painel de ferramentas e deixe na cadeira.` : s ? s.text : 'Gire a cabeça para conferir e toque em Terminar para ver sua nota.'}</p>${s && !aula.i ? `<p class="dica">${DICAS[CUTS[aula.cut].id]}</p>` : ''}${s ? '<div class="bar"><i id="a-p"></i></div>' : ''}</div>`;
}
const ndc = (e: { clientX: number; clientY: number }) => [e.clientX / W * 2 - 1, -(e.clientY / H * 2 - 1)] as const;
function dab(x: number, y: number) {
  if (!cur || !(cur.tools & (1 << ct.tool))) return false; const h = cut.hit(...ndc({ clientX: x, clientY: y })); if (!h) return false; const p = meP(), prot = protege() || (p?.[8] > 0 && CHARS[p[0]].id === 'nathanael') ? cut.target : undefined, th = Math.round(h[0]), la = Math.round(h[1]);
  const r = cut.stroke(ct.tool, ct.guard, th, la, radius(ct.tool), power(ct.tool), prot); batch.push(th, la); cur.last = performance.now(); using = .22; if (ct.tool === 1 && r.cut && performance.now() - sfxT > 110) { sfxT = performance.now(); audio.play('snip'); } return true;
}
canvas.addEventListener('pointerdown', e => {
  if (building && S) { const t = stage.tileAt(...ndc(e)); if (!t) return; if (bsel) { bsel.x = t[0]; bsel.z = t[1]; ghost(); bdrag = true; } else { const rows = S.store.get('lay') || []; const i = rows.findIndex((q: any) => { const f = FURN[q[0]], v = q[3] % 2; return (q[1] === t[0] && q[2] === t[1]) || (f.w === 2 && q[1] + (v ? 0 : 1) === t[0] && q[2] + (v ? 1 : 0) === t[1]); }); if (i >= 0) { const q = rows[i]; bsel = { src: 'lay', id: FURN[q[0]].id, i, x: q[1], z: q[2], r: q[3] }; bdrag = true; ghost(); audio.play('pick'); } } return; }
  if (!cur || drag) return; canvas.setPointerCapture(e.pointerId); drag = { id: e.pointerId, m: dab(e.clientX, e.clientY) ? 'cut' : 'rot', x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY };
}); let bdrag = false, acc = 0;
canvas.addEventListener('pointermove', e => {
  if (building && bsel && bdrag) { const t = stage.tileAt(...ndc(e)); if (t && (t[0] !== bsel.x || t[1] !== bsel.z)) { bsel.x = t[0]; bsel.z = t[1]; ghost(); } return; }
  if (!drag || e.pointerId !== drag.id) { if (cur && !drag && e.pointerType === 'mouse') { const h = cut.hit(...ndc(e)); if (h) cut.point(ct.tool, h[0], h[1], radius(ct.tool)); } return; } if (drag.m === 'rot') cut.rot((e.clientX - drag.x) * .009, (e.clientY - drag.y) * .006); drag.x = e.clientX; drag.y = e.clientY;
});
const endDrag = (e: PointerEvent) => { bdrag = false; if (drag?.id === e.pointerId) drag = null; }; canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag); canvas.addEventListener('wheel', e => { if (cur) cut.rot(e.deltaY * .004, 0); }, { passive: true });
function stepCut(dt: number) {
  if (!cur) return; acc += dt; using -= dt; if (drag?.m === 'cut') { const iv = 1 / 20; if (acc >= iv) { acc = 0; const D = Math.hypot(drag.x - drag.lx, drag.y - drag.ly), n = Math.min(3, Math.max(1, Math.ceil(D / 26))); for (let i = 1; i <= n; i++) dab(drag.lx + (drag.x - drag.lx) * i / n, drag.ly + (drag.y - drag.ly) * i / n); drag.lx = drag.x; drag.ly = drag.y; } }
  if (keys.has('KeyA') || keys.has('ArrowLeft')) cut.rot(-dt * 2.6, 0); if (keys.has('KeyD') || keys.has('ArrowRight')) cut.rot(dt * 2.6, 0); if (keys.has('KeyW') || keys.has('ArrowUp')) cut.rot(0, dt * 1.6); if (keys.has('KeyS') || keys.has('ArrowDown')) cut.rot(0, -dt * 1.6);
  bt += dt; if (bt > .09 && batch.length) { bt = 0; for (let i = 0; i < batch.length; i += 20) cmd('k', ct.tool, ct.guard, batch.slice(i, i + 20)); batch = []; }
  const on = using > 0; audio.loop('clip', on && ct.tool === 0, .9); audio.loop('dry', on && ct.tool === 4, .7); audio.loop('razor', on && (ct.tool === 3 || ct.tool === 2), .5);
}

// ---------- eventos do servidor ----------
const flyAt: { el: HTMLElement; x: number; z: number }[] = [], says = new Map<string, { t: string; until: number }>();
function events(list: any[]) {
  if (evStart) { evStart = false; for (const e of list) lastEv = Math.max(lastEv, e[0]); return; }
  for (const e of list) {
    if (e[0] <= lastEv) { if (lastEv - e[0] > 200) lastEv = 0; else continue; } lastEv = e[0]; const d = dyn(); const who = (i: number) => d?.p[i]?.[16];
    switch (e[1]) {
      case 'sfx': audio.play(e[2]); break; case 'say': says.set('c' + e[2], { t: (SAY as any)[e[3]]?.[e[4]] || '', until: performance.now() + 2800 }); audio.play('voice', e[2]); break;
      case 'emote': says.set('p' + who(e[2]), { t: EMOTES[e[3]], until: performance.now() + 2600 }); audio.play('voice', e[2] + 3); break;
      case 'pay': { audio.play('cash'); stage.pop(e[4] / 10, e[5] / 10, 6); const el = document.createElement('div'); el.className = 'fly'; el.textContent = `+${brl(e[2])}${e[3] ? ` e ${brl(e[3])} de gorjeta` : ''}`; labels.append(el); flyAt.push({ el, x: e[4] / 10, z: e[5] / 10 }); setTimeout(() => { el.remove(); flyAt.shift(); }, 1500); break; }
      case 'eval': { const q = e[7]; let extra = ''; if (aula && who(e[10]) === me8()) { const f = feitas(); f.add(CUTS[aula.cut].id); ls.set('aulas', [...f].join(',')); if (d.r[5] === 'l') extra = `<small>Outro cliente, mesmo corte. Aulas feitas: ${f.size} de ${CUTS.length}.</small>`; aula = null; cut.focus = undefined; } audio.play(q >= 75 ? 'great' : q >= 45 ? 'done' : 'bad'); toast(`${q >= 90 ? 'Na régua!' : q >= 75 ? 'Mandou bem!' : q >= 50 ? 'Ficou bom' : 'Precisa treinar'} ${q}%<small>Precisão ${e[3]}. Simetria ${e[4]}. Altura ${e[5]}. Acabamento ${e[6]}.</small>${extra}`, 'sc' + (q < 45 ? ' bad' : ''), 4200); break; }
      case 'tip': if (who(e[2]) === me8()) { toast(esc(e[3]), '', 1700); audio.play('no'); } break; case 'no': if (isHost()) { toast(esc(e[2]), 'bad'); audio.play('no'); } break;
      case 'ability': audio.play('power'); says.set('p' + who(e[2]), { t: CHARS[e[3]].ability + '!', until: performance.now() + 2000 }); break;
      case 'mission': toast(`Missão cumprida: ${MISSIONS[e[2]].text}. Ganhou ${brl(MISSIONS[e[2]].prize)}`); audio.play('great'); break; case 'ach': toast(`Conquista: ${ACHS[e[2]].name}. Ganhou ${brl(ACHS[e[2]].prize)}`); audio.play('great'); break;
      case 'buy': audio.play('cash'); break; case 'expand': toast(`Agora é ${LEVELS[e[2] - 1].name}!`, 'sc', 3500); audio.play('end'); break; case 'closing': toast('Portas fechadas. Termine quem já está sendo atendido!'); audio.play('end'); break; case 'end': audio.play('end'); break;
      case 'join': toast(`${esc(e[2])} entrou`); break; case 'left': toast(`${esc(e[2])} saiu`); break; case 'host': toast(`${esc(e[2])} agora comanda a sala`); break; case 'start': runT = false; break;
    }
  }
}

// ---------- rótulos sobre o mundo ----------
const lbs = new Map<string, HTMLElement>(); const put = (el: HTMLElement, x: number, y: number) => { el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; };
function lab(id: string, cls: string, html: string, x: number, y: number, z: number, seen: Set<string>) { seen.add(id); let e = lbs.get(id); if (!e) { e = document.createElement('div'); labels.append(e); lbs.set(id, e); } if (e.dataset.h !== html) { e.dataset.h = html; e.className = 'lb ' + cls; e.innerHTML = html; } const [px, py] = stage.project(x, y, z, W, H); put(e, px, py); }
function drawLabels() {
  const d = dyn(), seen = new Set<string>(), now = performance.now(); if (S && d && screen === 'play' && !cur) {
    const say = (k: string) => { const s = says.get(k); if (!s) return ''; if (s.until < now) { says.delete(k); return ''; } return `<div class="say">${esc(s.t)}</div>`; };
    for (const p of d.p) { const a = stage.players.get(p[16]); if (a) lab('p' + p[16], '', `${say('p' + p[16])}<div class="nm ${p[16] === me8() ? 'me' : ''}">${esc(nameOf(p[16]))}${p[9] ? '' : ' (caiu)'}</div>`, a.x, 1.72, a.z, seen); }
    for (const c of d.c) {
      const a = stage.clients.get(c[0]); if (!a) continue; const st = c[7], pat = c[8], col = pat > 60 ? '#31d673' : pat > 30 ? '#ffc93c' : '#ff3b4b'; let n = '', pro = 0; const s = d.s.find((s: any) => s[1] === c[0]);
      if (st === CS.wait) n = 'hand'; else if (st === CS.follow) n = c[9] & 1 ? 'drop' : 'chair'; else if (st === CS.wash) { n = 'drop'; pro = c[10]; } else if (st === CS.washed) n = 'hand'; else if (st === CS.chair && d.r[5] !== 'l') n = s && !s[3] ? 'cape' : c[9] & 2 && !(c[9] & 4) && d.p.some((p: any) => p[6] === c[11]) ? 'prod' : 'tesoura'; else if (st === CS.pay) n = 'cash';
      lab('c' + c[0], '', `${say('c' + c[0])}${n ? `<div class="need ${pro ? 'pro' : ''}" style="--c:${col};--p:${pro}%">${ic(n, 22)}</div>` : ''}`, a.x, st === CS.chair ? 1.85 : 1.72, a.z, seen);
    }
    for (const s of d.s) if (s[4] > 0) { const f = stage.rows[s[0]]; if (f) lab('s' + s[0], 'prog', `<div class="need" style="--c:#b9b4c2">${ic('broom', 22)}</div>${s[4] < 100 ? `<div class="bar"><i style="width:${100 - s[4]}%"></i></div>` : ''}`, f[1] + .5, 1.35, f[2] + .5, seen); }
  }
  for (const [k, e] of lbs) if (!seen.has(k)) { e.remove(); lbs.delete(k); } for (const f of flyAt) { const [x, y] = stage.project(f.x, 2, f.z, W, H); f.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; }
}
const tm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; let tipKey = '';
function hud() {
  const d = dyn(), p = meP(); if (!d || !p || !$('#h-t')) return; const r = d.r, free = r[5] === 'l'; $('#h-t').textContent = free ? 'Livre' : r[0] ? tm(r[0]) : 'Fechando'; $('.pill.t').classList.toggle('hot', !free && r[0] < 30); $('#h-m').textContent = r[1].toLocaleString('pt-BR'); const c = $('#h-c'); c.hidden = r[2] < 2; c.textContent = `${r[2]} seguidos`;
  const b = $('#b-a'), pk = p[11] as number; let t = PROMPTS[pk] || 'Ação'; if ([P.take, P.swap, P.back, P.floor, P.drop, P.tool].includes(pk)) t = (pk === P.floor ? 'Pegar' : pk === P.tool ? 'Deixar' : t) + ' ' + CARRY[p[13]].toLowerCase(); if (pk === P.wash) t = 'Levar para lavar'; b.classList.toggle('off', !pk); if (b.textContent !== t) b.textContent = t;
  const q = $('#b-q'), cd = p[7]; q.classList.toggle('cd', cd > 0); const qk = cd > 0 ? String(cd) : 'ok'; if (q.dataset.k !== qk) { q.dataset.k = qk; q.innerHTML = cd > 0 ? String(cd) : ic('bolt', 30); }
  const tx = d.c.filter((c: any) => c[7] <= CS.chair && !free).slice(0, Math.max(3, Math.floor((W < H ? W : W * .68) / 105))), key = tx.map((c: any) => c[0] + '.' + c[7]).join(); const box = $('.tix');
  if (key !== tixKey || !box.children.length) { tixKey = key; box.innerHTML = tx.map((c: any) => { const l = lookOf(c[1], !!c[2]); return `<div class="tk ${c[2] ? 'sp1' : ''}" title="${esc(l.name)}, ${PERSON[l.person].toLowerCase()}"><span class="im" style="background-image:url(${refs.get(c[3], c[1], l.hair, l.skin, l.curly)})"></span><b>${c[2] ? SPECIALS[l.special - 1] + ': ' : ''}${CUTS[c[3]].name}</b><div class="bar"><i></i></div></div>`; }).join(''); }
  tx.forEach((c: any, i: number) => { const e = box.children[i]?.querySelector('i') as HTMLElement; if (e) { e.style.width = c[8] + '%'; e.style.background = c[8] > 60 ? '#25b35c' : c[8] > 30 ? '#e79a00' : '#e0202e'; } });
  const tip = $('.tip'), T = guide(d, p); if (T !== tipKey || tip.hidden !== !T) { tipKey = T; tip.textContent = T; tip.hidden = !T; }
  const wash = d.p.some((q: any) => q[5] === 3 && q[11] === P.washing), sweep = d.p.some((q: any) => q[5] === 3 && q[11] === P.sweep), clip = d.p.some((q: any) => q[6] >= 0); audio.loop('water', wash, .5); audio.loop('sweep', sweep, .5); audio.loop('clip', clip, .12);
}
/** Dica do próximo passo, enquanto o tutorial estiver ligado. */
function guide(d: any, p: any) {
  const st = S?.store.get('stats'); if (!st || !opt.tut || d.r[5] === 'l') return ''; const cs = d.c, seat = d.s.find((s: any) => s[1] && cs.some((c: any) => c[0] === s[1] && c[7] === CS.chair));
  if (p[15]) return cs.find((c: any) => c[0] === p[15])?.[9] & 1 ? 'Leve o cliente até o lavatório ou direto para uma cadeira.' : 'Leve o cliente até uma cadeira limpa e aperte o botão.'; if (cs.some((c: any) => c[7] === CS.pay)) return 'Vá até o balcão e cobre o cliente.'; if (seat && !seat[3]) return p[4] === 6 ? 'Agora coloque a capa no cliente da cadeira.' : 'Pegue uma capa no estoque, perto da parede direita.';
  if (seat) return p[4] ? 'Solte o que está na mão e chegue perto da cadeira.' : 'Chegue perto da cadeira e aperte Cortar cabelo.'; if (cs.some((c: any) => c[7] === CS.wait)) return 'Tem cliente esperando. Chegue perto e chame.'; if (d.s.some((s: any) => s[4] > 0)) return p[4] === 7 ? 'Segure o botão perto da cadeira suja para varrer.' : 'Pegue a vassoura para limpar a cadeira.'; return 'O próximo cliente já está chegando.';
}

// ---------- laço principal ----------
function route() {
  const d = dyn(); const nx: Screen = !S ? 'title' : !d ? 'lobby' : d.ph === 'p' ? 'play' : d.ph === 'r' ? 'result' : 'lobby';
  if (nx !== screen) { const was = screen; screen = nx; uiKey = ''; tixKey = ''; if (was === 'title' || was === 'lobby') stage.endLineup(); if (nx === 'play') { building = false; bsel = null; stage.setGhost(null); close(); stage.snapCam = true; } if (nx !== 'play') { stage.clear(); for (const l of ['water', 'sweep', 'clip', 'dry', 'razor']) audio.loop(l, false); } if (nx === 'lobby' && was === 'result') tab = 'jogar'; }
  audio.mood = nx !== 'play' ? 'menu' : d.r[5] !== 'l' && d.r[0] < 45 ? 'rush' : 'play';
}
function paint() {
  const key = cur ? 'cut' + cur.key : screen + (building ? 'b' + JSON.stringify(bsel && [bsel.src, bsel.id]) : '') + (screen === 'lobby' ? tab + mode + chal + (dyn()?.p || []).map((p: any) => [p[0], p[9], p[14], p[16]]).join() : '') + (screen === 'title' ? +netDone : '');
  if (key === uiKey) return; if (cur) { cutUI(); return; } const sc = $('.body')?.scrollTop, same = $('.body')?.dataset.t === tab, f = document.activeElement?.id, iv = $('.inv')?.scrollLeft;
  ui.innerHTML = screen === 'title' ? titleUI() : screen === 'play' ? hudUI() : screen === 'result' ? resultUI() : building ? buildUI() : lobbyUI(); uiKey = key; const b = $('.body'); if (b) { b.dataset.t = tab; if (same && sc) b.scrollTop = sc; } if (iv && $('.inv')) $('.inv').scrollLeft = iv; if (f === 'nm') { const i = $('#nm') as HTMLInputElement; i?.focus(); i?.setSelectionRange(99, 99); } if (screen === 'result' && !$('.win')) uiKey = '';
}
let last = performance.now(), T = 0, slow = 0, pz = false;
function frame(now: number, manual = false) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; route(); syncCut(); aulaTick(); paint(); if (S) sendInput(now);
  // pausa e reconexão
  const d = dyn(), P0 = screen === 'play' && !!d?.pz; if (P0 !== pz) { pz = P0; if (pz) open(`<h2>Jogo pausado</h2><button class="btn red" data-a="resume">Continuar</button><button class="btn sm" data-a="how2">Como jogar</button><button class="btn sm" data-a="config2">Configurações</button>${coarse ? `<button class="btn sm" data-a="full">${ic('full')}${innerWidth > innerHeight ? 'Tela cheia' : 'Jogar deitado'}</button>` : ''}${isHost() ? '<button class="btn sm" data-a="end">Encerrar partida</button>' : ''}<button class="btn sm" data-a="leave">Sair da sala</button>`, 'menu2'); else if (modal.querySelector('[data-a=resume]')) close(); }
  if (pz && modal.hidden) { pz = false; } const bad = !!S && S.kind !== 'solo' && !!d && !S.status().ok; let rc = $('.recon'); if (bad && !rc) { rc = document.createElement('div'); rc.className = 'recon'; rc.textContent = 'Sem conexão. Reconectando...'; ui.append(rc); } else if (!bad && rc) rc.remove();
  const asp = W / H;
  if (cur) { stepCut(dt); cut.shift = asp < 1 ? .035 : 0; if (asp > 1.1) { const k = Math.min(330, W * .42); cut.tick(dt, W, H, ct.tool === 3); cut.cam.setViewOffset(W, H, k / 2 - (H < 460 ? W * .075 : 0), 0, W, H); } else cut.tick(dt, W, H, ct.tool === 3); gl.render(cut.scene, cut.cam); drawLabels(); }
  else {
    stage.tick(T, dt);
    if (screen === 'title' || (screen === 'lobby' && !building)) { stage.setGhost(null); const land = asp > 1.1, list = screen === 'title' ? CHARS.map((_, i) => ({ char: i, acc: 0 })) : (d?.p || []).map((p: any) => ({ char: p[0], acc: p[14] })); const sheet = land ? Math.min(480, W * .54) / W : 0, vw = land ? (screen === 'title' ? .56 : 1 - sheet) : 1, vh = land ? 1 : screen === 'title' ? .42 : .34; stage.cam.clearViewOffset(); stage.cam.aspect = asp; stage.lineup(list, T, dt, asp * vw, vh); stage.cam.setViewOffset(W, H, land ? (screen === 'title' ? -W * .21 : W * sheet / 2) : 0, land ? 0 : screen === 'title' ? H * .1 : H * .29, W, H); stage.cam.updateProjectionMatrix(); }
    else { stage.cam.clearViewOffset(); if (S && !building) stage.sync(S.store, me8(), dt, T); stage.camera(W, H, dt, building); if (screen === 'play') hud(); }
    drawLabels(); gl.render(stage.scene, stage.cam);
  }
  // qualidade automática: se o aparelho não dá conta, baixa um nível
  if (opt.q === 'auto' && !manual && !document.hidden) { slow = dt > .034 ? slow + 1 : Math.max(0, slow - .6); if (slow > 90 && level > 0) { level--; slow = 0; quality(); } }
}
document.addEventListener('click', e => { const a = ((e.target as HTMLElement).closest('[data-a]') as HTMLElement)?.dataset.a; if (a === 'how2') { open(HOW); } if (a === 'config2') configUI(); });
stage.camMode = opt.cam; demo(); quality(); addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250)); paint();
document.fonts?.load('40px "Lilita One"').then(() => stage.refresh()).catch(() => {});
let raf = true; const loop = (n: number) => { if (raf) { frame(n); requestAnimationFrame(loop); } }; requestAnimationFrame(loop);
// ganchos usados pelos testes automáticos
(window as any).__nb = { gl, get S() { return S; }, get screen() { return screen; }, get cur() { return cur; }, cut, stage, lob, ct, cmd, stop() { raf = false; }, step(ms = 33, n = 1) { for (let i = 0; i < n; i++) frame(last + ms, true); }, start() { raf = true; last = performance.now(); requestAnimationFrame(loop); } };
