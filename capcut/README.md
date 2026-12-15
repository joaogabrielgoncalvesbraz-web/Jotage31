# Gerador de rascunhos do CapCut

Monta um projeto do CapCut automaticamente a partir de um arquivo `projeto.json`, com clipes, cortes, transições, textos, legendas e música. Depois é só abrir o CapCut, revisar e exportar.

> Usa a biblioteca open source [pyCapCut](https://github.com/GuanYixuan/pyCapCut). Não é oficial do CapCut: uma atualização do aplicativo pode quebrar o formato. Foi testada pelos autores no **CapCut para Windows** (versões 8.x e 9.x). No Mac pode funcionar, mas não há garantia.

## 1. Instalar (uma vez só)

1. Instale o **Python 3** pelo site python.org. No instalador, marque **"Add Python to PATH"**.
2. Baixe esta pasta `capcut` para o seu computador.
3. Abra o terminal dentro da pasta e rode:

```bash
pip install -r requirements.txt
```

## 2. Testar com o exemplo

**Feche o CapCut** e rode:

```bash
python gerar_rascunho.py exemplo/projeto.json
```

No Windows, também dá para dar dois cliques no `gerar.bat`.

Abra o CapCut: o projeto **"Exemplo Claude"** aparece na tela inicial.

O script acha sozinho a pasta de rascunhos do CapCut. Se não achar, veja o caminho no CapCut em **Configurações → Projetos → Local dos rascunhos** e passe com `--pasta`:

```bash
python gerar_rascunho.py exemplo/projeto.json --pasta "C:\Users\SEU_USUARIO\AppData\Local\CapCut\User Data\Projects\com.lveditor.draft"
```

## 3. Fazer o seu vídeo

Copie a pasta `exemplo`, coloque seus vídeos, fotos e música nela e edite o `projeto.json`. Os caminhos dos arquivos podem ser relativos ao `projeto.json`.

> ⚠️ Não mova nem apague os arquivos de mídia depois de gerar o rascunho: o CapCut lê direto deles. Isso vale também para a pasta `reversos`, que o script cria ao lado do `projeto.json` quando você usa o reverso.

### Campos do `projeto.json`

| Campo | O que faz |
|---|---|
| `nome` | Nome do projeto no CapCut |
| `formato` | `vertical` (1080x1920), `horizontal` (1920x1080), `quadrado` (1080x1080), `retrato` (1080x1350) ou `{"largura": 1280, "altura": 720}` |
| `fps` | Quadros por segundo (padrão 30) |
| `clipes` | Lista de vídeos e fotos, que entram um depois do outro |
| `textos` | Títulos e chamadas na tela |
| `legendas` | Arquivo `.srt` para importar como legenda |
| `efeitos` | Efeitos na tela, ex.: `[{"tipo": "shake", "inicio": 8.25, "duracao": 0.6}]`. Tipos: `shake`, `balanco` |
| `musica` | Música de fundo (volume padrão 0.4, acaba junto com o vídeo, com fade de saída de 1s) |
| `narracao` | Áudio de narração (mesmos campos de `musica`, volume padrão 1.0) |

**Tempos** podem ser escritos como `3`, `2.5`, `"1m30s"` ou `"00:01:30"`, sempre em segundos.

#### Cada clipe

| Campo | Exemplo | O que faz |
|---|---|---|
| `arquivo` | `"praia.mp4"` | Vídeo ou foto (obrigatório) |
| `cortar_inicio` | `2` | Começa a partir do segundo 2 do vídeo |
| `cortar_fim` | `8` | Vai até o segundo 8 do vídeo |
| `duracao` | `3` | Duração no vídeo final (para fotos o padrão é 3s) |
| `velocidade` | `1.5` | Acelera (2 = 2x) ou desacelera (0.5) |
| `volume` | `0` | 0 = mudo, 1 = normal |
| `zoom` | `1.2` | Aumenta a imagem |
| `entrada` | `"aparecer"` | `aparecer`, `zoom_entrada`, `zoom_saida`, `zoom_rapido`, `desfoque` |
| `saida` | `"sumir"` | `sumir`, `zoom_entrada`, `zoom_saida` |
| `transicao` | `"dissolver"` | Transição para o **próximo** clipe: `dissolver`, `aproximar`, `afastar`, `deslizar_esquerda`, `deslizar_direita`, `subir`, `descer`, `flash_branco`, `dobrar`, `virar`, `desfoque` |
| `reverso` | `"suave"` | Efeito reverso. **`"suave"` (recomendado):** o lance vai rápido, desacelera até quase parar no meio e volta acelerando, com zoom de impacto na virada. Nesse modo, `cortar_inicio`/`cortar_fim` marcam o lance e `duracao` é o tempo do vai e volta na edit; a virada cai no meio da `duracao`. **`"pingpong"`:** um trecho curto do lance (uns 0,3s) vai e volta várias vezes seguidas (vai, volta, vai, volta), com zoom rápido em cada virada. Use os mesmos campos do `"suave"` e `viradas` para quantas idas e voltas (padrão 4). Outros modos: `true` ou `"vai_e_volta"` (toca e volta de trás para frente), `"bumerangue"` (vai, volta, vai) ou `"so_volta"` (só de trás para frente). O trecho invertido fica sem som |
| `zoom_virada` | `0.1` | Força do zoom na virada do reverso `"suave"` (0 = sem zoom) |
| `flash_na_virada` | `true` | Flash branco no momento em que o reverso começa a voltar |
| `duracao_transicao` | `0.15` | Duração da transição, em segundos (padrão: a do CapCut) |
| `foco_x` | `0.3` | Onde o jogador está na imagem (0 = esquerda, 0.5 = meio, 1 = direita). O enquadramento é movido para deixar ele no centro (funciona junto com `zoom`) |
| `preto_e_branco` | `true` | Deixa o clipe em preto e branco (o gerador cria a cópia, sem usar filtro pago do CapCut) |
| `borrao` | `true` | Desfoque de movimento, para partes rápidas ficarem fluidas |
| `fundo_desfocado` | `true` | Preenche as bordas com fundo desfocado (útil para vídeo horizontal num projeto vertical) |

#### Cada texto

| Campo | Exemplo | O que faz |
|---|---|---|
| `texto` | `"PROMOÇÃO"` | O texto (obrigatório) |
| `inicio`, `duracao` | `0`, `3` | Quando aparece e por quanto tempo |
| `posicao` | `"topo"` | `topo`, `centro`, `baixo` ou um número de -1 (embaixo) a 1 (em cima) |
| `tamanho` | `14` | Tamanho da fonte (padrão 10) |
| `cor` | `"#FFFFFF"` | Cor do texto |
| `contorno` | `"#000000"` | Cor do contorno |
| `fundo` | `"#FFCC00"` | Cor da caixa de fundo |
| `negrito` | `false` | Padrão: `true` |
| `entrada` | `"zoom"` | `aparecer`, `digitar`, `zoom`, `subir` |
| `saida` | `"sumir"` | `sumir`, `zoom`, `descer` |

Todos os efeitos acima são **gratuitos** no CapCut. Na primeira vez que o projeto é aberto, o CapCut pode baixar alguns deles. Se aparecer "falha ao carregar", feche e abra o projeto de novo.

## Usando com o Claude

Peça algo como: *"monta um projeto.json de um Reels de 15s com os vídeos praia.mp4 e por-do-sol.mp4, título 'Férias' no topo e a música trilha.mp3"*. Depois rode o script.

O Claude também pode gerar as legendas `.srt` e a narração (pelo ElevenLabs) para usar no projeto.
