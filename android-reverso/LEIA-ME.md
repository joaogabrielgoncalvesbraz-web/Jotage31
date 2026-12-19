# Reverso (app Android)

App que faz reverso automático dos clipes (ping-pong, vai e volta, só volta, bumerangue, suave),
em segundo plano, e salva o resultado na galeria em **Filmes/Reverso**.

## Instalar
1. Passe o `Reverso.apk` para o celular e toque nele.
2. Se o Android pedir, permita "instalar apps desconhecidos" para o app que abriu o arquivo.
3. Abra o **Reverso**, toque em **Escolher vídeos da galeria**, marque o lance e toque em **Fazer reverso de todos**.
   Pode sair do app: a notificação mostra o progresso e avisa quando terminar.

Precisa de Android 10 ou mais novo.

## Compilar
```bash
./gradlew assembleRelease
```
O APK sai em `app/build/outputs/apk/release/app-release.apk`.
A chave de assinatura não fica no Git. Para assinar com ela, crie `keystore.properties` na raiz
(storeFile, storePassword, keyAlias, keyPassword); sem esse arquivo o APK sai com a chave de teste.
