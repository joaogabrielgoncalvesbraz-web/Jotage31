# HeadBop (app Android)

A cabeça do jogador balança na batida e o corpo fica parado (efeito "head bop"), a partir de uma foto.
Tudo roda no celular (ML Kit acha o rosto e recorta a pessoa) e o vídeo é gerado em segundo plano,
salvo na galeria em **Filmes/HeadBop**.

## Usar
1. **Escolher foto da galeria**: de preferência com o rosto de frente e bem visível.
2. Escolha o estilo (Balanço, Aceno, Pulo, Doidão), o BPM (ou "Toque no ritmo"), força, duração e formato.
   **Impacto**: em cada batida a tela treme, dá um soco de zoom, separa as cores (RGB) e clareia por um instante.
   Dá pra escolher a força e se o impacto vem a cada 1, 2 ou 4 batidas.
3. **Gerar vídeo**. Pode sair do app; a notificação avisa quando terminar.
4. No CapCut, coloque a música e alinhe o começo do vídeo com uma batida.

Precisa de Android 10 ou mais novo.

## Compilar
```bash
./gradlew assembleRelease
```
A chave de assinatura não fica no Git (veja `keystore.properties` no LEIA-ME do Reverso).
