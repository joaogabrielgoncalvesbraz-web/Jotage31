/** Todo o conteúdo do jogo (personagens, móveis, melhorias, missões...) fica aqui. */

export interface CharDef { id: string; name: string; plus: string; minus: string; ability: string; abilityDesc: string; cd: number; dur: number; spd: number; pre: number; wash: number; charm: number }
/** Atributos de 1 a 5. A soma é igual para todos (12). Ninguém tem função fixa. */
export const CHARS: CharDef[] = [
  { id: 'nathanael', name: 'Nathanael Braz', plus: 'Mão firme no corte', minus: 'Anda mais devagar', ability: 'Mão de Mestre', abilityDesc: 'Por 9 s o corte não passa do ponto.', cd: 50, dur: 9, spd: 2, pre: 5, wash: 2, charm: 3 },
  { id: 'gabriel', name: 'Gabriel', plus: 'Equilibrado e preciso', minus: 'Conversa pouco', ability: 'Acabamento Fino', abilityDesc: 'Faz o contorno da cadeira mais perto na hora.', cd: 45, dur: 0, spd: 3, pre: 4, wash: 3, charm: 2 },
  { id: 'renata', name: 'Renata', plus: 'Clientes adoram ela', minus: 'Corta com menos precisão', ability: 'Simpatia Total', abilityDesc: 'Recupera a paciência de todos os clientes.', cd: 55, dur: 0, spd: 3, pre: 2, wash: 2, charm: 5 },
  { id: 'joao', name: 'João Gabriel', plus: 'O mais rápido da equipe', minus: 'Lava com pressa', ability: 'Arrancada', abilityDesc: 'Corre muito mais por 7 s.', cd: 35, dur: 7, spd: 5, pre: 3, wash: 1, charm: 3 },
  { id: 'henrique', name: 'Henrique', plus: 'Lava e limpa voando', minus: 'Ainda aprendendo a cortar', ability: 'Faxina Relâmpago', abilityDesc: 'Limpa todas as cadeiras sujas de uma vez.', cd: 50, dur: 0, spd: 3, pre: 1, wash: 5, charm: 3 },
];

export interface Furn { id: string; name: string; w: number; price: number; lvl: number; kind: 'uso' | 'decor'; style: number; max?: number; desc: string }
export const FURN: Furn[] = [
  { id: 'chair', name: 'Cadeira de barbeiro', w: 1, price: 350, lvl: 1, kind: 'uso', style: 0, desc: 'Mais uma estação de corte.' },
  { id: 'bench', name: 'Bancada com espelho', w: 1, price: 140, lvl: 1, kind: 'uso', style: 1, desc: 'Perto de uma cadeira, aumenta a gorjeta em 10%.' },
  { id: 'reception', name: 'Balcão de recepção', w: 2, price: 200, lvl: 1, kind: 'uso', style: 0, max: 2, desc: 'Onde os clientes pagam.' },
  { id: 'sofa', name: 'Sofá de espera', w: 2, price: 160, lvl: 1, kind: 'uso', style: 0, desc: 'Cliente sentado perde paciência mais devagar.' },
  { id: 'rack', name: 'Painel de ferramentas', w: 1, price: 180, lvl: 1, kind: 'uso', style: 0, desc: 'Máquina, tesoura, pente, navalha e secador.' },
  { id: 'stock', name: 'Estoque de capas', w: 1, price: 120, lvl: 1, kind: 'uso', style: 0, desc: 'Capas limpas.' },
  { id: 'broom', name: 'Suporte de vassouras', w: 1, price: 80, lvl: 1, kind: 'uso', style: 0, desc: 'Para limpar as cadeiras.' },
  { id: 'products', name: 'Prateleira de produtos', w: 1, price: 150, lvl: 1, kind: 'uso', style: 1, desc: 'Pomada para o acabamento.' },
  { id: 'wash', name: 'Lavatório', w: 1, price: 300, lvl: 2, kind: 'uso', style: 0, desc: 'Lava o cabelo de quem pede.' },
  { id: 'coffee', name: 'Máquina de café', w: 1, price: 280, lvl: 3, kind: 'uso', style: 1, desc: 'Leve um café e recupere a paciência do cliente.' },
  { id: 'plant', name: 'Planta', w: 1, price: 40, lvl: 1, kind: 'decor', style: 1, desc: 'Deixa tudo mais vivo.' },
  { id: 'pole', name: 'Poste de barbeiro', w: 1, price: 120, lvl: 1, kind: 'decor', style: 2, desc: 'O clássico giratório.' },
  { id: 'lamp', name: 'Luminária', w: 1, price: 70, lvl: 1, kind: 'decor', style: 1, desc: 'Luz quentinha.' },
  { id: 'tv', name: 'TV com futebol', w: 1, price: 260, lvl: 2, kind: 'decor', style: 3, desc: 'Clientes esperam mais tranquilos.' },
  { id: 'arcade', name: 'Fliperama', w: 1, price: 420, lvl: 3, kind: 'decor', style: 4, desc: 'Diversão na espera.' },
  { id: 'aquarium', name: 'Aquário', w: 2, price: 520, lvl: 3, kind: 'decor', style: 4, desc: 'Peixes de verdade... quase.' },
  { id: 'trophy', name: 'Vitrine de troféus', w: 1, price: 700, lvl: 4, kind: 'decor', style: 5, desc: 'Prova que a casa é boa.' },
  { id: 'statue', name: 'Tesoura dourada', w: 1, price: 1500, lvl: 5, kind: 'decor', style: 8, desc: 'O símbolo da barbearia, em ouro.' },
];
export const furnIndex = (id: string) => FURN.findIndex(f => f.id === id);

/** [móvel, x, z, rotação] - rotação 0 olha para a câmera, 1 para a direita, 2 para o fundo, 3 para a esquerda */
export type Placed = [string, number, number, number];
export interface LevelDef { name: string; w: number; h: number; cost: number; team: number; desc: string; walls: [number, number][]; zones: { x: number; name: string; floor: [string, string] }[]; adds: Placed[]; chairs: number }
const col = (x: number, n: number): [number, number][] => Array.from({ length: n }, (_, z) => [x, z]);
export const LEVELS: LevelDef[] = [
  { name: 'Barbearia de bairro', w: 10, h: 8, cost: 0, team: 1, chairs: 3, desc: 'Duas cadeiras e recepção simples.', walls: [], zones: [{ x: 0, name: 'Salão', floor: ['#c9c4c2', '#7d7a80'] }],
    adds: [['bench', 4, 0, 0], ['chair', 4, 1, 0], ['bench', 7, 0, 0], ['chair', 7, 1, 0], ['rack', 9, 2, 3], ['stock', 9, 3, 3], ['products', 9, 5, 3], ['broom', 9, 6, 3], ['sofa', 0, 5, 1], ['reception', 3, 5, 0], ['plant', 9, 0, 0], ['pole', 2, 0, 0]] },
  { name: 'Barbearia reformada', w: 13, h: 9, cost: 900, team: 3, chairs: 5, desc: 'Mais cadeiras, lavatório e equipamento melhor.', walls: [], zones: [{ x: 10, name: 'Ala nova', floor: ['#d8cfc4', '#8d7f78'] }],
    adds: [['bench', 10, 0, 0], ['chair', 10, 1, 0], ['wash', 12, 3, 3], ['wash', 12, 5, 3], ['sofa', 6, 8, 2], ['plant', 12, 0, 0]] },
  { name: 'Barbearia profissional', w: 17, h: 11, cost: 2600, team: 6, chairs: 7, desc: 'Sala nova separada, café e mais espaço.', walls: col(13, 5), zones: [{ x: 13, name: 'Sala do café', floor: ['#e6c9a0', '#b98a5c'] }],
    adds: [['bench', 15, 0, 0], ['chair', 15, 1, 0], ['coffee', 16, 5, 3], ['rack', 16, 3, 3], ['sofa', 14, 10, 2], ['plant', 16, 10, 0]] },
  { name: 'Barbearia de luxo', w: 21, h: 12, cost: 6500, team: 10, chairs: 9, desc: 'Sala VIP com piso premium e mais estações.', walls: [...col(13, 5), ...col(17, 6)], zones: [{ x: 17, name: 'Sala VIP', floor: ['#3a3340', '#241f2b'] }],
    adds: [['bench', 19, 0, 0], ['chair', 19, 1, 0], ['stock', 20, 3, 3], ['wash', 20, 5, 3], ['lamp', 18, 0, 0], ['sofa', 18, 11, 2], ['trophy', 20, 11, 0]] },
  { name: 'Império Braz', w: 25, h: 14, cost: 15000, team: 15, chairs: 12, desc: 'Enorme, com spa e área de lazer.', walls: [...col(13, 5), ...col(17, 6), ...col(21, 6)], zones: [{ x: 21, name: 'Spa e lazer', floor: ['#bfe0e2', '#5fa3ab'] }],
    adds: [['bench', 23, 0, 0], ['chair', 23, 1, 0], ['wash', 24, 3, 3], ['wash', 24, 5, 3], ['coffee', 24, 7, 3], ['arcade', 24, 13, 0], ['aquarium', 21, 13, 2], ['broom', 24, 9, 3], ['statue', 12, 12, 0]] },
];
export const DOOR = { x: 1, z: 0 };

export interface Upg { id: string; name: string; desc: string; max: number; base: number }
export const UPGRADES: Upg[] = [
  { id: 'clip', name: 'Máquina turbo', desc: 'Lâmina 12% mais larga por nível.', max: 4, base: 150 },
  { id: 'sciss', name: 'Tesoura afiada', desc: 'Tesoura mais larga e rápida.', max: 4, base: 140 },
  { id: 'razor', name: 'Navalha profissional', desc: 'Contorno mais fácil e +1,5% de qualidade.', max: 3, base: 180 },
  { id: 'shoes', name: 'Tênis leves', desc: 'Equipe 7% mais rápida por nível.', max: 4, base: 160 },
  { id: 'clean', name: 'Água e limpeza', desc: 'Lavar e varrer 25% mais rápido.', max: 4, base: 130 },
  { id: 'comfort', name: 'Espera confortável', desc: 'Clientes têm 12% mais paciência.', max: 4, base: 170 },
  { id: 'fame', name: 'Divulgação', desc: 'Mais clientes e gorjetas melhores.', max: 4, base: 200 },
  { id: 'kit', name: 'Estação equipada', desc: 'As cadeiras começam o dia com mais ferramentas.', max: 3, base: 220 },
];
export const upgCost = (u: Upg, lvl: number) => Math.round((u.base * Math.pow(2, lvl)) / 10) * 10;

export interface Acc { id: string; name: string; price: number; team: number }
export const ACCS: Acc[] = [
  { id: 'none', name: 'Sem acessório', price: 0, team: 1 },
  { id: 'cap', name: 'Boné vermelho', price: 80, team: 1 },
  { id: 'capb', name: 'Boné azul', price: 80, team: 2 },
  { id: 'apron', name: 'Avental da casa', price: 120, team: 2 },
  { id: 'bow', name: 'Gravata-borboleta', price: 150, team: 3 },
  { id: 'phones', name: 'Fones', price: 220, team: 4 },
  { id: 'chef', name: 'Cartola', price: 350, team: 6 },
  { id: 'cape', name: 'Capa de herói', price: 500, team: 8 },
  { id: 'crown', name: 'Coroa', price: 1200, team: 12 },
];

export type Stat = 'cuts' | 'perfect' | 'earned' | 'tips' | 'washes' | 'sweeps' | 'special' | 'fades' | 'coffees' | 'days' | 'bestCombo' | 'coop' | 'lost';
export interface Ach { id: string; name: string; desc: string; stat: Stat | 'shop' | 'team' | 'style'; goal: number; prize: number }
export const ACHS: Ach[] = [
  { id: 'a1', name: 'Primeiro corte', desc: 'Termine um corte.', stat: 'cuts', goal: 1, prize: 20 },
  { id: 'a2', name: 'Mão na massa', desc: 'Termine 25 cortes.', stat: 'cuts', goal: 25, prize: 150 },
  { id: 'a3', name: 'Lenda da tesoura', desc: 'Termine 150 cortes.', stat: 'cuts', goal: 150, prize: 800 },
  { id: 'a4', name: 'Na régua', desc: 'Faça um corte com 90% ou mais.', stat: 'perfect', goal: 1, prize: 60 },
  { id: 'a5', name: 'Perfeccionista', desc: 'Faça 30 cortes com 90% ou mais.', stat: 'perfect', goal: 30, prize: 600 },
  { id: 'a6', name: 'Rei do degradê', desc: 'Faça 20 degradês.', stat: 'fades', goal: 20, prize: 300 },
  { id: 'a7', name: 'Cabelo cheiroso', desc: 'Lave 20 clientes.', stat: 'washes', goal: 20, prize: 200 },
  { id: 'a8', name: 'Tudo limpo', desc: 'Limpe 30 cadeiras.', stat: 'sweeps', goal: 30, prize: 200 },
  { id: 'a9', name: 'Cliente famoso', desc: 'Atenda 5 clientes especiais.', stat: 'special', goal: 5, prize: 300 },
  { id: 'a10', name: 'Trabalho em equipe', desc: 'Dois jogadores no mesmo cliente, 10 vezes.', stat: 'coop', goal: 10, prize: 300 },
  { id: 'a11', name: 'Em sequência', desc: 'Faça 5 bons cortes seguidos.', stat: 'bestCombo', goal: 5, prize: 200 },
  { id: 'a12', name: 'Caixa cheio', desc: 'Ganhe R$ 10.000 no total.', stat: 'earned', goal: 10000, prize: 1000 },
  { id: 'a13', name: 'De casa nova', desc: 'Chegue ao nível 3 da barbearia.', stat: 'shop', goal: 3, prize: 400 },
  { id: 'a14', name: 'Império Braz', desc: 'Chegue ao nível 5 da barbearia.', stat: 'shop', goal: 5, prize: 2000 },
  { id: 'a15', name: 'Bom gosto', desc: 'Junte 20 pontos de estilo.', stat: 'style', goal: 20, prize: 400 },
];

export interface Mission { text: string; stat: Stat; goal: number; prize: number }
export const MISSIONS: Mission[] = [
  { text: 'Termine 4 cortes', stat: 'cuts', goal: 4, prize: 60 },
  { text: 'Faça 2 cortes com 90% ou mais', stat: 'perfect', goal: 2, prize: 90 },
  { text: 'Faça 3 degradês', stat: 'fades', goal: 3, prize: 80 },
  { text: 'Limpe 4 cadeiras', stat: 'sweeps', goal: 4, prize: 50 },
  { text: 'Ganhe R$ 80 de gorjeta', stat: 'tips', goal: 80, prize: 90 },
  { text: 'Lave 3 clientes', stat: 'washes', goal: 3, prize: 70 },
  { text: 'Atenda 1 cliente especial', stat: 'special', goal: 1, prize: 100 },
  { text: 'Ganhe R$ 500', stat: 'earned', goal: 500, prize: 120 },
  { text: 'Termine 10 cortes', stat: 'cuts', goal: 10, prize: 160 },
];

export interface Challenge { id: string; name: string; desc: string; time: number; goal: number; what: 'money' | 'cuts' | 'perfect'; prize: number; cuts?: string[]; rush?: number; noGuide?: boolean; special?: boolean; patience?: number }
export const CHALLENGES: Challenge[] = [
  { id: 'c1', name: 'Festival do degradê', desc: 'Só degradês. Faça 4 em 5 minutos.', time: 300, goal: 4, what: 'cuts', prize: 200, cuts: ['low', 'mid', 'high', 'taper'] },
  { id: 'c2', name: 'Quartel', desc: 'Fila de recrutas: 6 cortes em 4 minutos.', time: 240, goal: 6, what: 'cuts', prize: 220, cuts: ['mil', 'buzz', 'careca'], rush: 1.7 },
  { id: 'c3', name: 'No olho', desc: 'Sem a guia de cores. 2 cortes com 90%.', time: 300, goal: 2, what: 'perfect', prize: 300, noGuide: true },
  { id: 'c4', name: 'Tapete vermelho', desc: 'Só famosos. Ganhe R$ 400.', time: 300, goal: 400, what: 'money', prize: 350, special: true },
  { id: 'c5', name: 'Sem paciência', desc: 'Todo mundo com pressa. Ganhe R$ 350.', time: 240, goal: 350, what: 'money', prize: 350, patience: .55, rush: 1.3 },
  { id: 'c6', name: 'Cabelo maluco', desc: 'Moicano, mullet e invenções. Faça 4.', time: 330, goal: 4, what: 'cuts', prize: 400, cuts: ['moicano', 'mullet', 'custom', 'risco'] },
];

export const PERSON = ['Tranquilo', 'Apressado', 'Exigente', 'Generoso', 'Falante'];
/** paciência, exigência de qualidade, gorjeta */
export const PERSON_MOD = [[1.3, 0, 1], [.75, 0, 1.1], [1, .1, 1.2], [1.05, -.05, 1.7], [1.1, 0, 1]];
export const SPECIALS = ['Noivo', 'Craque de futebol', 'Influenciador', 'Cantor', 'Empresário', 'Astronauta'];
export const NAMES = ['Caio', 'Bruno', 'Diego', 'Rafael', 'Lucas', 'Pedro', 'Tiago', 'André', 'Marcos', 'Vitor', 'Igor', 'Davi', 'Samuel', 'Otávio', 'Leandro', 'Murilo', 'Breno', 'Cauã', 'Ícaro', 'Nando', 'Juca', 'Zé', 'Beto', 'Dudu'];
export const SAY = {
  enter: ['E aí, tem vaga?', 'Bom dia!', 'Quero ficar na régua!', 'Opa, beleza?', 'Hoje tem festa!'],
  wait: ['Será que demora?', 'Vi esse corte na internet.', 'E o jogo ontem, hein?', 'Que lugar bacana.', 'Meu cabelo cresceu demais.', 'Lá em casa todo mundo corta aqui.'],
  mad: ['Tá demorando...', 'Vou acabar indo embora!', 'Alguém me atende?'],
  leave: ['Cansei de esperar!', 'Vou em outro lugar!'],
  great: ['Ficou na régua!', 'Que corte é esse! Top!', 'Virei outra pessoa!', 'Perfeito, obrigado!'],
  ok: ['Gostei, valeu!', 'Ficou bom.', 'Dá pro gasto!'],
  bad: ['Hum... não era isso.', 'Vou usar boné um mês.', 'Minha mãe vai rir de mim.'],
  coffee: ['Opa, cafezinho!', 'Agora sim!'],
  cut: ['Só não corta a orelha!', 'Capricha aí!', 'Tá ficando bom?'],
};
export const EMOTES = ['Vem cá!', 'Preciso de capa!', 'Limpa aqui!', 'Boa!', 'Ajuda no corte!', 'Cobra o cliente!'];

export const CARRY = ['', 'Máquina', 'Tesoura', 'Pente', 'Navalha', 'Secador', 'Capa', 'Vassoura', 'Pomada', 'Café'];
export const C_CAPE = 6, C_BROOM = 7, C_PROD = 8, C_COFFEE = 9;

export const PROMPTS = ['', 'Chamar cliente', 'Sentar na cadeira', 'Levar para lavar', 'Pegar', 'Trocar por', 'Guardar', 'Colocar capa', 'Deixar ferramenta', 'Cortar cabelo', 'Precisa de capa', 'Segure para varrer', 'Precisa de vassoura', 'Segure para lavar', 'Buscar cliente', 'Cobrar', 'Deixar pomada', 'Dar café', 'Pegar do chão', 'Soltar', 'Mãos ocupadas', 'Ajudar no corte'];
export const enum P { none, call, seat, wash, take, swap, back, cape, tool, cut, needCape, sweep, needBroom, washing, fetch, pay, prod, coffee, floor, drop, busy, help }

export const teamLevel = (xp: number) => Math.floor(Math.sqrt(Math.max(0, xp) / 60)) + 1;
export const xpFor = (l: number) => (l - 1) * (l - 1) * 60;
