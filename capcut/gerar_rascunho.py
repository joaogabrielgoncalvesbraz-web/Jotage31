"""Gera um rascunho (projeto) do CapCut a partir de um arquivo projeto.json.

Uso:
    python gerar_rascunho.py projeto.json
    python gerar_rascunho.py projeto.json --pasta "C:\\caminho\\dos\\rascunhos"
    python gerar_rascunho.py projeto.json --substituir

Depois de rodar, abra o CapCut: o rascunho aparece na lista de projetos.
"""

import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

try:
    import pycapcut as cc
    from pycapcut import (TrackType, TransitionType, IntroType, OutroType,
                          TextIntro, TextOutro, ClipSettings, TextStyle,
                          TextBorder, TextBackground, VideoMaterial, AudioMaterial)
except ImportError:
    sys.exit("Falta instalar a biblioteca. Rode:  pip install -r requirements.txt")


# --------------------------------------------------------------------------
# Apelidos em portugues para efeitos gratuitos do CapCut.
# Tambem da para usar o nome interno exato da biblioteca (ex.: "叠化").
# --------------------------------------------------------------------------
TRANSICOES = {
    "dissolver": "叠化",
    "aproximar": "推近",
    "afastar": "拉远",
    "deslizar_esquerda": "左移",
    "deslizar_direita": "右移",
    "subir": "向上",
    "descer": "向下",
    "flash_branco": "White_Flash",
    "dobrar": "Fold_Over",
    "virar": "Cutout_Flip",
    "desfoque": "横向模糊",
}

ANIMACOES_ENTRADA_CLIPE = {
    "aparecer": "渐显",
    "zoom_entrada": "放大",
    "zoom_saida": "缩小",
    "zoom_rapido": "动感放大",
    "desfoque": "模糊渐显",
}

ANIMACOES_SAIDA_CLIPE = {
    "sumir": "渐隐",
    "zoom_entrada": "放大",
    "zoom_saida": "缩小",
}

ANIMACOES_ENTRADA_TEXTO = {
    "aparecer": "渐显",
    "digitar": "打字机_I",
    "zoom": "放大",
    "subir": "向上滑动",
}

ANIMACOES_SAIDA_TEXTO = {
    "sumir": "渐隐",
    "zoom": "缩小",
    "descer": "向下滑动",
}

FORMATOS = {
    "vertical": (1080, 1920),     # Reels, TikTok, Shorts, Stories
    "horizontal": (1920, 1080),   # YouTube
    "quadrado": (1080, 1080),     # Feed do Instagram
    "retrato": (1080, 1350),      # Feed 4:5
}

POSICOES_TEXTO = {
    "topo": 0.7,
    "centro": 0.0,
    "baixo": -0.7,
}


def erro(msg):
    sys.exit(f"\nERRO: {msg}")


def buscar_efeito(enum_cls, nome, apelidos, tipo):
    """Acha um efeito pelo apelido em portugues ou pelo nome interno."""
    if not nome:
        return None
    chave = apelidos.get(nome.lower().strip(), nome)
    for candidato in (chave, chave.replace(" ", "_")):
        if candidato in enum_cls.__members__:
            return enum_cls[candidato]
    for membro in enum_cls:
        if membro.value.name.strip().lower() == chave.strip().lower():
            return membro
    opcoes = ", ".join(sorted(apelidos))
    erro(f"{tipo} '{nome}' nao encontrado(a). Opcoes em portugues: {opcoes}")


def segundos(valor, campo):
    """Aceita 3, 2.5, "2.5s", "1m30s" ou "00:01:30" e devolve microssegundos."""
    if valor is None:
        return None
    if isinstance(valor, (int, float)):
        return int(round(valor * 1_000_000))
    texto = str(valor).strip()
    if ":" in texto:
        partes = [float(p) for p in texto.split(":")]
        total = 0.0
        for p in partes:
            total = total * 60 + p
        return int(round(total * 1_000_000))
    try:
        return cc.tim(texto)
    except Exception:
        erro(f"Tempo invalido em '{campo}': {valor!r}. Use 3, 2.5, \"1m30s\" ou \"00:01:30\".")


def cor_hex(cor, campo):
    """'#FFCC00' -> (1.0, 0.8, 0.0)"""
    cor = cor.lstrip("#")
    if len(cor) != 6:
        erro(f"Cor invalida em '{campo}': use o formato #RRGGBB, ex.: #FFFFFF")
    return tuple(int(cor[i:i + 2], 16) / 255 for i in (0, 2, 4))


def resolver_arquivo(caminho, base, campo):
    p = Path(os.path.expandvars(os.path.expanduser(caminho)))
    if not p.is_absolute():
        p = base / p
    if not p.exists():
        erro(f"Arquivo nao encontrado em '{campo}': {p}")
    return str(p.resolve())


MODOS_REVERSO = ("vai_e_volta", "suave", "pingpong", "so_volta", "bumerangue")


def caminho_ffmpeg():
    """Usa o FFmpeg que vem junto com o pacote imageio-ffmpeg (sem instalar nada a mais)."""
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        achado = shutil.which("ffmpeg")
        if achado:
            return achado
    erro("Para o reverso preciso do FFmpeg. Rode:  pip install -r requirements.txt")


def criar_reverso(arquivo, fonte, base, indice):
    """Corta o trecho do clipe e salva uma copia tocando de tras para frente.

    O arquivo vai para a pasta 'reversos', ao lado do projeto.json. Nao apague
    essa pasta: o CapCut le o video invertido direto dela.
    """
    pasta = base / "reversos"
    pasta.mkdir(exist_ok=True)
    origem = Path(arquivo)
    ini, dur = fonte.start / 1e6, fonte.duration / 1e6
    destino = pasta / f"{origem.stem}_{indice}_reverso_{ini:.2f}_{dur:.2f}.mp4"
    if destino.exists():
        return str(destino)
    print(f"Criando reverso de {origem.name} ({ini:.2f}s a {ini + dur:.2f}s)...")
    cmd = [caminho_ffmpeg(), "-v", "error", "-y", "-ss", f"{ini:.3f}", "-t", f"{dur:.3f}",
           "-i", str(origem), "-vf", "reverse", "-an",
           "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-pix_fmt", "yuv420p",
           str(destino)]
    resultado = subprocess.run(cmd, capture_output=True, text=True)
    if resultado.returncode != 0 or not destino.exists():
        destino.unlink(missing_ok=True)
        erro(f"Falha ao criar o reverso de {origem.name}: {resultado.stderr.strip()[-300:]}\n"
             "Dica: trechos curtos (1 a 5s) funcionam melhor.")
    return str(destino)


def criar_reverso_suave(arquivo, ini, dur_fonte, dur_alvo, base, indice, fps=30,
                        zoom_virada=0.10, curva=1.7):
    """Vai e volta com rampa de velocidade, ja pronto num arquivo so.

    O lance vai rapido e desacelera ate quase parar no meio (a virada, que deve
    cair na batida), depois volta de tras para frente acelerando. Na virada tem
    um zoom de impacto. O arquivo tem exatamente `dur_alvo` segundos.
    """
    pasta = base / "reversos"
    pasta.mkdir(exist_ok=True)
    origem = Path(arquivo)
    destino = pasta / (f"{origem.stem}_{indice}_suave_{ini:.2f}_{dur_fonte:.2f}_"
                       f"{dur_alvo:.2f}_{zoom_virada:.2f}.mp4")
    if destino.exists():
        return str(destino)
    print(f"Criando reverso suave de {origem.name} ({ini:.2f}s a {ini + dur_fonte:.2f}s)...")
    h, d, p = dur_alvo / 2, dur_fonte, curva
    zoom = (f"zoompan=z='1+{zoom_virada}*exp(-pow((on/{fps}-{h:.4f})/0.09\\,2))'"
            f":d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=hd1080:fps={fps}")
    grafo = (
        "[0:v]setpts=PTS-STARTPTS,split[a][b];"
        f"[a]setpts='{h:.4f}*(1-pow(1-min(T/{d:.4f}\\,1)\\,1/{p}))/TB'[ida];"
        f"[b]reverse,setpts=PTS-STARTPTS,"
        f"setpts='{h:.4f}*pow(min(T/{d:.4f}\\,1)\\,1/{p})/TB'[volta];"
        f"[ida][volta]concat=n=2:v=1:a=0,fps={fps},{zoom},"
        f"tpad=stop_mode=clone:stop_duration=0.2,trim=duration={dur_alvo:.4f},"
        "setpts=PTS-STARTPTS,format=yuv420p[v]"
    )
    cmd = [caminho_ffmpeg(), "-v", "error", "-y", "-ss", f"{ini:.3f}", "-t", f"{dur_fonte:.3f}",
           "-i", str(origem), "-filter_complex", grafo, "-map", "[v]", "-an",
           "-c:v", "libx264", "-crf", "16", "-preset", "fast", str(destino)]
    resultado = subprocess.run(cmd, capture_output=True, text=True)
    if resultado.returncode != 0 or not destino.exists():
        destino.unlink(missing_ok=True)
        erro(f"Falha ao criar o reverso suave de {origem.name}: {resultado.stderr.strip()[-300:]}")
    return str(destino)


def criar_trecho(arquivo, ini, dur, base, indice, pb=False, borrao=False):
    """Copia um trecho do video ja em preto e branco e/ou com desfoque de movimento.

    Os filtros de preto e branco do CapCut sao pagos; assim fica gratis e igual a previa.
    """
    pasta = base / "reversos"
    pasta.mkdir(exist_ok=True)
    origem = Path(arquivo)
    destino = pasta / (f"{origem.stem}_{indice}_trecho_{ini:.2f}_{dur:.2f}"
                       f"{'_pb' if pb else ''}{'_borrao' if borrao else ''}.mp4")
    if destino.exists():
        return str(destino)
    filtros = []
    if borrao:
        filtros.append("tmix=frames=3")
    if pb:
        filtros.append("hue=s=0,eq=contrast=1.15")
    filtros.append("format=yuv420p")
    cmd = [caminho_ffmpeg(), "-v", "error", "-y", "-ss", f"{ini:.3f}", "-t", f"{dur:.3f}",
           "-i", str(origem), "-vf", ",".join(filtros), "-an",
           "-c:v", "libx264", "-crf", "16", "-preset", "fast", str(destino)]
    resultado = subprocess.run(cmd, capture_output=True, text=True)
    if resultado.returncode != 0 or not destino.exists():
        destino.unlink(missing_ok=True)
        erro(f"Falha ao tratar o trecho de {origem.name}: {resultado.stderr.strip()[-300:]}")
    return str(destino)


def criar_pingpong(arquivo, ini, dur_fonte, dur_alvo, base, indice, fps=30,
                   viradas=4, zoom_virada=0.07, borrao=False):
    """Reverso estilo ping-pong: um trecho curto vai e volta varias vezes.

    `viradas` = quantas metades (vai, volta, vai, volta...). Cada metade dura
    dur_alvo/viradas; com a musica a 120 BPM e 1s de cena, 4 metades = 1 por
    meia batida. A cada virada tem um zoom de impacto rapido.
    """
    pasta = base / "reversos"
    pasta.mkdir(exist_ok=True)
    origem = Path(arquivo)
    destino = pasta / (f"{origem.stem}_{indice}_pingpong_{ini:.2f}_{dur_fonte:.2f}_"
                       f"{dur_alvo:.2f}_{viradas}_{zoom_virada:.2f}{'_borrao' if borrao else ''}.mp4")
    if destino.exists():
        return str(destino)
    print(f"Criando reverso ping-pong de {origem.name} ({ini:.2f}s a {ini + dur_fonte:.2f}s)...")
    meia = dur_alvo / viradas
    fator = meia / dur_fonte
    pre = "tmix=frames=3," if borrao else ""
    partes = [f"[0:v]{pre}setpts=PTS-STARTPTS,split={viradas}" + "".join(f"[s{i}]" for i in range(viradas))]
    for i in range(viradas):
        rev = "reverse," if i % 2 else ""
        partes.append(f"[s{i}]{rev}setpts=(PTS-STARTPTS)*{fator:.6f}[p{i}]")
    zoom = (f"zoompan=z='1+{zoom_virada}*exp(-mod(on/{fps}\\,{meia:.4f})/0.06)'"
            f":d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=hd1080:fps={fps}")
    partes.append("".join(f"[p{i}]" for i in range(viradas)) +
                  f"concat=n={viradas}:v=1:a=0,fps={fps},{zoom},"
                  f"tpad=stop_mode=clone:stop_duration=0.2,trim=duration={dur_alvo:.4f},"
                  "setpts=PTS-STARTPTS,format=yuv420p[v]")
    cmd = [caminho_ffmpeg(), "-v", "error", "-y", "-ss", f"{ini:.3f}", "-t", f"{dur_fonte:.3f}",
           "-i", str(origem), "-filter_complex", ";".join(partes), "-map", "[v]", "-an",
           "-c:v", "libx264", "-crf", "16", "-preset", "fast", str(destino)]
    resultado = subprocess.run(cmd, capture_output=True, text=True)
    if resultado.returncode != 0 or not destino.exists():
        destino.unlink(missing_ok=True)
        erro(f"Falha ao criar o ping-pong de {origem.name}: {resultado.stderr.strip()[-300:]}")
    return str(destino)


EFEITOS = {
    "shake": "抖动",
    "tremor": "抖动",
    "balanco": "左右摇晃",
}


def pasta_padrao_capcut():
    """Onde o CapCut guarda os rascunhos, conforme o sistema."""
    candidatos = []
    if sys.platform == "win32":
        local = os.environ.get("LOCALAPPDATA", "")
        candidatos.append(Path(local) / "CapCut" / "User Data" / "Projects" / "com.lveditor.draft")
    elif sys.platform == "darwin":
        candidatos.append(Path.home() / "Movies" / "CapCut" / "User Data" / "Projects" / "com.lveditor.draft")
    for c in candidatos:
        if c.exists():
            return c
    return None


def montar(projeto, base, pasta_rascunhos, substituir):
    nome = projeto.get("nome") or erro("Falta o campo 'nome' no projeto.json")

    formato = projeto.get("formato", "vertical")
    if isinstance(formato, dict):
        largura, altura = formato["largura"], formato["altura"]
    elif formato in FORMATOS:
        largura, altura = FORMATOS[formato]
    else:
        erro(f"Formato '{formato}' invalido. Use: {', '.join(FORMATOS)} "
             f"ou {{\"largura\": 1080, \"altura\": 1920}}")
    fps = int(projeto.get("fps", 30))

    pasta = cc.DraftFolder(str(pasta_rascunhos))
    if pasta.has_draft(nome) and not substituir:
        erro(f"Ja existe um rascunho chamado '{nome}'. Mude o nome ou rode com --substituir.")
    script = pasta.create_draft(nome, largura, altura, fps, allow_replace=substituir)

    # ---------------- Clipes (trilha principal, um atras do outro) ----------
    clipes = projeto.get("clipes") or erro("O projeto precisa de pelo menos um item em 'clipes'.")
    script.add_track(TrackType.video)
    cursor = 0
    segmentos = []
    for i, c in enumerate(clipes, 1):
        campo = f"clipes[{i}]"
        arquivo = resolver_arquivo(c.get("arquivo") or erro(f"Falta 'arquivo' em {campo}"), base, campo)
        material = VideoMaterial(arquivo)
        e_foto = material.material_type == "photo"

        inicio = segundos(c.get("cortar_inicio", 0), campo) or 0
        velocidade = float(c.get("velocidade", 1.0))
        dur = segundos(c.get("duracao"), campo)
        fim = segundos(c.get("cortar_fim"), campo)

        if e_foto:
            dur = dur or 3_000_000
            fonte = cc.Timerange(0, dur)
        else:
            if fim is None:
                fim = material.duration if dur is None else inicio + round(dur * velocidade)
            if fim > material.duration:
                erro(f"{campo}: o corte vai ate {fim / 1e6:.2f}s, mas o video tem "
                     f"so {material.duration / 1e6:.2f}s.")
            if fim <= inicio:
                erro(f"{campo}: 'cortar_fim' precisa ser maior que 'cortar_inicio'.")
            fonte = cc.Timerange(inicio, fim - inicio)

        # Monta as partes do clipe: normal, ou com reverso (vai e volta)
        modo = c.get("reverso", False)
        if modo is True:
            modo = "vai_e_volta"
        if modo and e_foto:
            erro(f"{campo}: 'reverso' so funciona com video, nao com foto.")
        if modo and modo not in MODOS_REVERSO:
            erro(f"{campo}: reverso '{modo}' invalido. Use: true, {', '.join(MODOS_REVERSO)}")

        if not modo and not e_foto and (c.get("preto_e_branco") or c.get("borrao")):
            caminho = criar_trecho(arquivo, fonte.start / 1e6, fonte.duration / 1e6, base, i,
                                   pb=bool(c.get("preto_e_branco")), borrao=bool(c.get("borrao")))
            material = VideoMaterial(caminho)
            fonte = cc.Timerange(0, min(material.duration, fonte.duration))

        partes = [(material, fonte)]
        if modo in ("suave", "pingpong"):
            # 'cortar_inicio'/'cortar_fim' = trecho do lance; 'duracao' = tempo na edit
            if c.get("cortar_fim") is None or dur is None:
                erro(f"{campo}: o reverso '{modo}' precisa de 'cortar_inicio', 'cortar_fim' e "
                     "'duracao' (tempo do vai e volta na edit).")
            if modo == "suave":
                caminho = criar_reverso_suave(arquivo, fonte.start / 1e6, fonte.duration / 1e6,
                                              dur / 1e6, base, i, fps=fps,
                                              zoom_virada=float(c.get("zoom_virada", 0.10)))
            else:
                caminho = criar_pingpong(arquivo, fonte.start / 1e6, fonte.duration / 1e6,
                                         dur / 1e6, base, i, fps=fps,
                                         viradas=int(c.get("viradas", 4)),
                                         zoom_virada=float(c.get("zoom_virada", 0.07)),
                                         borrao=bool(c.get("borrao")))
            mat_suave = VideoMaterial(caminho)
            partes = [(mat_suave, cc.Timerange(0, min(mat_suave.duration, dur)))]
            velocidade = 1.0
        elif modo:
            caminho_rev = criar_reverso(arquivo, fonte, base, i)
            mat_rev = VideoMaterial(caminho_rev)
            rev = (mat_rev, cc.Timerange(0, min(mat_rev.duration, fonte.duration)))
            partes = {
                "vai_e_volta": [partes[0], rev],
                "so_volta": [rev],
                "bumerangue": [partes[0], rev, partes[0]],
            }[modo]

        zoom = float(c.get("zoom", 1.0))
        # 'foco_x': onde o jogador esta na imagem (0 = esquerda, 0.5 = meio, 1 = direita)
        desloc_x = 0.0
        if c.get("foco_x") is not None:
            limite = max(zoom - 1.0, 0.0)  # nao deixa aparecer a borda do video
            desloc_x = max(-limite, min(limite, (0.5 - float(c["foco_x"])) * 2 * zoom))
        for n, (mat, trecho) in enumerate(partes):
            primeira, ultima = n == 0, n == len(partes) - 1
            duracao_final = round(trecho.duration / velocidade)
            seg = cc.VideoSegment(
                mat,
                cc.Timerange(cursor, duracao_final),
                source_timerange=trecho,
                speed=velocidade if not e_foto else None,
                # o trecho invertido fica sem som (audio ao contrario soa estranho)
                volume=0.0 if mat is not material else float(c.get("volume", 1.0)),
                clip_settings=ClipSettings(scale_x=zoom, scale_y=zoom, transform_x=desloc_x),
            )
            if primeira and c.get("entrada"):
                seg.add_animation(buscar_efeito(IntroType, c["entrada"], ANIMACOES_ENTRADA_CLIPE,
                                                "Animacao de entrada"))
            if ultima and c.get("saida"):
                seg.add_animation(buscar_efeito(OutroType, c["saida"], ANIMACOES_SAIDA_CLIPE,
                                                "Animacao de saida"))
            if not ultima and c.get("flash_na_virada"):
                seg.add_transition(TransitionType.White_Flash, duration="0.3s")
            if ultima and c.get("transicao") and i < len(clipes):
                seg.add_transition(buscar_efeito(TransitionType, c["transicao"], TRANSICOES,
                                                 "Transicao"),
                                   duration=segundos(c.get("duracao_transicao"), campo))
            if c.get("fundo_desfocado"):
                seg.add_background_filling("blur", 0.0625)

            segmentos.append(seg)
            cursor += duracao_final

    for seg in segmentos:
        script.add_segment(seg)
    duracao_total = cursor

    # ---------------- Efeitos na tela (ex.: shake no drop) -----------------
    efeitos = projeto.get("efeitos", [])
    if efeitos:
        script.add_track(TrackType.effect, "efeitos")
    for i, e in enumerate(efeitos, 1):
        campo = f"efeitos[{i}]"
        tipo = buscar_efeito(cc.VideoSceneEffectType, e.get("tipo"), EFEITOS, "Efeito")
        script.add_effect(tipo, cc.Timerange(segundos(e.get("inicio", 0), campo),
                                             segundos(e.get("duracao", 0.5), campo)), "efeitos")

    # ---------------- Textos ----------------------------------------------
    textos = projeto.get("textos", [])
    trilhas_texto = []  # cada trilha guarda os intervalos ja ocupados
    for i, t in enumerate(textos, 1):
        campo = f"textos[{i}]"
        inicio = segundos(t.get("inicio", 0), campo)
        dur = segundos(t.get("duracao", 3), campo)
        pos = t.get("posicao", "centro")
        y = POSICOES_TEXTO.get(pos, pos) if isinstance(pos, str) else float(pos)
        if isinstance(y, str):
            erro(f"{campo}: posicao '{pos}' invalida. Use topo, centro, baixo ou um numero de -1 a 1.")

        borda = None
        if t.get("contorno"):
            borda = TextBorder(color=cor_hex(t["contorno"], campo), width=40.0)
        fundo = None
        if t.get("fundo"):
            fundo = TextBackground(color=t["fundo"], alpha=float(t.get("fundo_opacidade", 1.0)),
                                   round_radius=0.3)

        seg = cc.TextSegment(
            t.get("texto") or erro(f"Falta 'texto' em {campo}"),
            cc.Timerange(inicio, dur),
            style=TextStyle(size=float(t.get("tamanho", 10)),
                            bold=bool(t.get("negrito", True)),
                            color=cor_hex(t.get("cor", "#FFFFFF"), campo),
                            align=1, auto_wrapping=True),
            clip_settings=ClipSettings(transform_y=y),
            border=borda,
            background=fundo,
        )
        if t.get("entrada"):
            seg.add_animation(buscar_efeito(TextIntro, t["entrada"], ANIMACOES_ENTRADA_TEXTO,
                                            "Animacao de texto"))
        if t.get("saida"):
            seg.add_animation(buscar_efeito(TextOutro, t["saida"], ANIMACOES_SAIDA_TEXTO,
                                            "Animacao de texto"))
        # textos ao mesmo tempo vao para trilhas diferentes
        ini_t, fim_t = inicio, inicio + dur
        for n, ocupados in enumerate(trilhas_texto):
            if all(fim_t <= a or ini_t >= b for a, b in ocupados):
                break
        else:
            n = len(trilhas_texto)
            trilhas_texto.append([])
            script.add_track(TrackType.text, f"textos_{n + 1}", relative_index=n)
        trilhas_texto[n].append((ini_t, fim_t))
        script.add_segment(seg, f"textos_{n + 1}")

    # ---------------- Legendas .srt ---------------------------------------
    if projeto.get("legendas"):
        srt = resolver_arquivo(projeto["legendas"], base, "legendas")
        script.import_srt(srt, "legendas",
                          text_style=TextStyle(size=7, bold=True, align=1, auto_wrapping=True),
                          clip_settings=ClipSettings(transform_y=-0.6))

    # ---------------- Musica / narracao -----------------------------------
    for chave in ("musica", "narracao"):
        a = projeto.get(chave)
        if not a:
            continue
        arquivo = resolver_arquivo(a.get("arquivo") or erro(f"Falta 'arquivo' em '{chave}'"),
                                   base, chave)
        material = AudioMaterial(arquivo)
        inicio_no_video = segundos(a.get("inicio", 0), chave)
        corte = segundos(a.get("cortar_inicio", 0), chave)
        disponivel = material.duration - corte
        if disponivel <= 0:
            erro(f"'{chave}': 'cortar_inicio' passa do fim do audio.")
        # por padrao, a musica acaba junto com o video
        dur = min(disponivel, max(duracao_total - inicio_no_video, 1))
        if a.get("duracao") is not None:
            dur = min(disponivel, segundos(a["duracao"], chave))
        seg = cc.AudioSegment(material, cc.Timerange(inicio_no_video, dur),
                              source_timerange=cc.Timerange(corte, dur),
                              volume=float(a.get("volume", 1.0 if chave == "narracao" else 0.4)))
        fi, fo = a.get("fade_entrada", 0), a.get("fade_saida", 1 if chave == "musica" else 0)
        if fi or fo:
            seg.add_fade(segundos(fi, chave), segundos(fo, chave))
        script.add_track(TrackType.audio, chave)
        script.add_segment(seg, chave)

    script.save()
    return Path(pasta_rascunhos) / nome, duracao_total


def main():
    ap = argparse.ArgumentParser(description="Gera um rascunho do CapCut a partir de um projeto.json")
    ap.add_argument("projeto", help="caminho do projeto.json")
    ap.add_argument("--pasta", help="pasta de rascunhos do CapCut (detectada sozinha no Windows/Mac)")
    ap.add_argument("--substituir", action="store_true", help="sobrescreve um rascunho com o mesmo nome")
    args = ap.parse_args()

    caminho = Path(args.projeto).resolve()
    if not caminho.exists():
        erro(f"Nao achei o arquivo {caminho}")
    try:
        projeto = json.loads(caminho.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        erro(f"O {caminho.name} tem um erro de formatacao na linha {e.lineno}: {e.msg}")

    pasta = Path(args.pasta) if args.pasta else (Path(projeto["pasta_rascunhos"])
                                                 if projeto.get("pasta_rascunhos")
                                                 else pasta_padrao_capcut())
    if pasta is None:
        erro("Nao achei a pasta de rascunhos do CapCut. Informe com --pasta. "
             "No CapCut: Configuracoes > Projetos > Local dos rascunhos.")
    if not pasta.exists():
        erro(f"A pasta de rascunhos nao existe: {pasta}")

    destino, dur = montar(projeto, caminho.parent, pasta, args.substituir)
    print(f"\nPronto! Rascunho criado: {destino}")
    print(f"Duracao: {dur / 1e6:.1f}s")
    print("Abra (ou reabra) o CapCut: o projeto aparece na lista da tela inicial.")


if __name__ == "__main__":
    main()
