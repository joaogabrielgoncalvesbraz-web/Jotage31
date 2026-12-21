#!/bin/sh
# Baixa os arquivos do MediaPipe (Apache 2.0) que a página usa e coloca em mp/.
# Eles não ficam no git por serem grandes (~32 MB).
set -e
cd "$(dirname "$0")"
mkdir -p mp tmp_mp
curl -sL https://registry.npmjs.org/@mediapipe/tasks-vision/-/tasks-vision-0.10.35.tgz | tar xz -C tmp_mp
cp tmp_mp/package/vision_bundle.mjs tmp_mp/package/wasm/vision_wasm_internal.js tmp_mp/package/wasm/vision_wasm_internal.wasm mp/
sed -i '/^\/\/# sourceMappingURL/d' mp/vision_bundle.mjs
curl -sL https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite | base64 -w0 > mp/selfie_multiclass_256x256.b64.txt
rm -rf tmp_mp
ls -la mp
