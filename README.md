# NATHANAEL BRAZ: THE GAME

Jogo cooperativo 3D de barbearia para 1 a 5 jogadores, no navegador do celular e do computador.
Feito por João Gabriel Gonçalves Braz.

## Rodar no computador

Precisa do Node.js 22.5 ou mais novo (https://nodejs.org).

```
npm install
npm run dev
```

Abra `http://localhost:3000`. Para jogar com celulares na mesma rede Wi-Fi, abra neles `http://IP-DO-PC:3000`
(no Windows, o IP aparece no comando `ipconfig`, linha "Endereço IPv4").

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Compila e abre o servidor |
| `npm run build` | Só compila para `dist/` |
| `npm start` | Abre o servidor já compilado |
| `npm test` | Roda os testes (regras, robô jogando um dia, 5 conexões reais) |
| `npm run check` | Confere os tipos do TypeScript |

## Colocar na internet

O jogo precisa de um servidor que fique ligado com WebSocket. **Vercel não serve** para o servidor. Use Render, Railway, Fly.io ou uma VPS.

1. Suba esta pasta para um repositório no GitHub.
2. No Render, escolha **New > Blueprint** e aponte para o repositório. O `render.yaml` já configura tudo.
3. Em `DATABASE_URL`, cole o endereço Postgres do seu banco (no Supabase: Connect > Session pooler). A tabela `nb_accounts` é criada sozinha.

Sem `DATABASE_URL`, o progresso fica em um arquivo SQLite (`data/nbraz.db`). Em hospedagens que apagam o disco a cada publicação, ele se perde: use o Postgres.
Também há um `Dockerfile` pronto.

| Variável | Para que serve | Padrão |
| --- | --- | --- |
| `PORT` | Porta | 3000 |
| `DATABASE_URL` | Postgres | SQLite |
| `DB_FILE` | Arquivo SQLite | `data/nbraz.db` |
| `TRUST_PROXY` | `1` quando está atrás de Render, Railway, Nginx | vazio |
| `PGSSL` | `off` para Postgres sem SSL | ligado |
| `PGSSL_STRICT` | `1` para exigir certificado válido do banco | vazio |

## Controles

| | Celular | Computador |
| --- | --- | --- |
| Andar | Direcional | WASD ou setas |
| Correr | Botão azul | Shift |
| Agir, segurar para lavar ou varrer | Botão vermelho | Espaço ou E |
| Habilidade | Raio | Q |
| Cortar | Arraste no cabelo | Arraste no cabelo |
| Girar a cabeça | Arraste fora do cabelo | A e D, ou a roda do mouse |
| Ferramentas | Botões | 1 a 5 |
| Pausar | Botão | P ou Esc |

## Como o código está organizado

```
src/shared   regras do jogo, iguais no servidor e no aparelho
  game.ts      simulação autoritativa: jogadores, clientes, dinheiro, partidas
  hair.ts      cabelo em grade 16x8, ferramentas, os 14 cortes e a nota
  data.ts      TODO o conteúdo: personagens, móveis, níveis, melhorias, missões
  save.ts      progresso e validação; grid.ts: colisão e caminhos
src/server   salas, WebSocket, contas e banco de dados
src/client   render/ (Three.js), net/ (rede), ui/, audio.ts, main.ts
tests        testes automáticos
```

Para mudar preços, atributos ou criar móveis e missões, mexa só em `src/shared/data.ts`.

## Segurança

- O aparelho só manda intenções. Movimento, cortes, notas, compras e pagamentos são calculados no servidor.
- Cada pagamento muda o estado do cliente antes de creditar, então não há recompensa em dobro.
- A conta é anônima: o aparelho guarda uma chave e o banco guarda só o hash. Limpar os dados do navegador perde a conta.
- Há limite de mensagens, de salas e de tentativas de código por endereço.

## Site grátis no GitHub Pages (sem servidor)

`npm run build` gera `dist/public`, que é o conteúdo da branch `gh-pages`. Nesse modo os aparelhos se ligam direto por WebRTC e o progresso fica no navegador de cada um.

## Três formas de multiplayer

- **GitHub Pages**: direto entre os aparelhos (`src/client/net/p2p.ts`), apresentados pelo serviço público do PeerJS. O aparelho do anfitrião roda a partida.

- **Servidor Node** (este projeto): a simulação roda no servidor. Se o anfitrião cair, a partida continua.
- **Página publicada no Claude**: a simulação roda no aparelho do anfitrião e viaja pelo canal em tempo real da página. Se o anfitrião fechar o jogo, a sala acaba.
