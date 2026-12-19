package com.jgedits.reverso

import android.content.ContentValues
import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Matrix
import android.graphics.Paint
import android.media.MediaCodec
import android.media.MediaCodecInfo
import android.media.MediaFormat
import android.media.MediaMetadataRetriever
import android.media.MediaMuxer
import android.net.Uri
import android.provider.MediaStore
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import kotlin.math.abs
import kotlin.math.exp
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.roundToInt

/** Estilos de reverso (mesmos da pagina web). */
enum class Estilo(val nome: String) {
    PINGPONG("Ping-pong"), VAIEVOLTA("Vai e volta"), VOLTA("Só volta"),
    BUMERANGUE("Bumerangue"), SUAVE("Suave")
}

data class Ajustes(
    val estilo: Estilo = Estilo.PINGPONG,
    val dur: Float = 1f,        // duracao do ping-pong (s)
    val viradas: Int = 3,
    val vel: Float = 1f,
    val zoom: Int = 7,          // % de zoom na virada
    val desfoque: Boolean = true,
    val fps: Int = 30,
) {
    fun json(): JSONObject = JSONObject().put("estilo", estilo.name).put("dur", dur.toDouble())
        .put("viradas", viradas).put("vel", vel.toDouble()).put("zoom", zoom)
        .put("desfoque", desfoque).put("fps", fps)

    companion object {
        fun de(j: JSONObject) = Ajustes(
            Estilo.valueOf(j.optString("estilo", "PINGPONG")), j.optDouble("dur", 1.0).toFloat(),
            j.optInt("viradas", 3), j.optDouble("vel", 1.0).toFloat(), j.optInt("zoom", 7),
            j.optBoolean("desfoque", true), j.optInt("fps", 30)
        )
    }
}

/** Posicao no trecho (segundos) e zoom de cada quadro do video final. */
class Caminho(val pos: FloatArray, val zoom: FloatArray, val viradas: List<Int>)

object Motor {
    private fun ease(u: Float) = if (u < .5f) 2 * u * u else 1 - (-2 * u + 2).pow(2) / 2

    fun caminho(estilo: Estilo, L: Float, a: Ajustes): Caminho {
        val fps = a.fps
        val n = { s: Float -> max(2, (s * fps).roundToInt()) }
        val p = ArrayList<Float>()
        when (estilo) {
            Estilo.PINGPONG -> {
                val N = n(a.dur); val legs = a.viradas + 1
                for (i in 0 until N) {
                    val x = i.toFloat() / (N - 1) * legs
                    val k = min(legs - 1, floor(x).toInt()); val e = ease(x - k)
                    p.add(if (k % 2 == 0) L * e else L * (1 - e))
                }
            }
            Estilo.VOLTA -> { val N = n(L / a.vel); for (i in 0 until N) p.add(L * (1 - i.toFloat() / (N - 1))) }
            Estilo.SUAVE -> { val N = n(L / a.vel * 1.3f); for (i in 0 until N) p.add(L * (1 - ease(i.toFloat() / (N - 1)))) }
            else -> {
                val N = n(L / a.vel); val voltas = if (estilo == Estilo.BUMERANGUE) 2 else 1
                for (v in 0 until voltas) {
                    for (i in (if (v > 0) 1 else 0) until N) p.add(L * i / (N - 1))
                    for (i in 1 until N) p.add(L * (1 - i.toFloat() / (N - 1)))
                }
            }
        }
        val viradas = ArrayList<Int>()
        for (i in 1 until p.size - 1) if ((p[i] - p[i - 1]) * (p[i + 1] - p[i]) < 0) viradas.add(i)
        val z = FloatArray(p.size) { i ->
            1f + a.zoom / 100f * viradas.sumOf { j -> exp(-(((i - j).toDouble() / fps / 0.07).pow(2))) }.toFloat()
        }
        return Caminho(p.toFloatArray(), z, viradas)
    }

    class Cancelado : Exception("cancelado")

    /**
     * Faz o reverso de um trecho do video e salva na galeria (Filmes/Reverso).
     * progresso(0..1). Retorna a Uri do video salvo.
     */
    fun processar(
        ctx: Context, uri: Uri, nome: String, ini: Float, fim: Float, a: Ajustes,
        progresso: (Float) -> Unit, cancelado: () -> Boolean,
    ): Uri {
        val L = max(0.1f, fim - ini)
        val pasta = File(ctx.cacheDir, "quadros_${System.nanoTime()}").apply { mkdirs() }
        try {
            // 1) tira os quadros do trecho e guarda em JPEG (economiza memoria)
            val mmr = MediaMetadataRetriever()
            mmr.setDataSource(ctx, uri)
            val durS = (mmr.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)?.toFloatOrNull() ?: 0f) / 1000f
            val nq = mmr.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_FRAME_COUNT)?.toFloatOrNull()
            val fpsFonte = if (nq != null && durS > 0) nq / durS else 30f
            val ext = min(60f, max(24f, fpsFonte)).roundToInt()
            val M = floor(L * ext).toInt() + 1
            var W = 0; var H = 0
            for (j in 0 until M) {
                if (cancelado()) throw Cancelado()
                val t = min(durS - 0.001f, ini + j.toFloat() / ext)
                var bmp = mmr.getFrameAtTime((t * 1_000_000).toLong(), MediaMetadataRetriever.OPTION_CLOSEST)
                    ?: (if (j > 0) BitmapFactory.decodeFile(File(pasta, "${j - 1}.jpg").path) else null)
                    ?: throw IllegalStateException("não consegui ler os quadros do vídeo")
                if (W == 0) {
                    val k = min(1f, 1920f / max(bmp.width, bmp.height))
                    W = ((bmp.width * k / 2).roundToInt() * 2); H = ((bmp.height * k / 2).roundToInt() * 2)
                }
                if (bmp.width != W || bmp.height != H) {
                    val s = Bitmap.createScaledBitmap(bmp, W, H, true); if (s !== bmp) bmp.recycle(); bmp = s
                }
                FileOutputStream(File(pasta, "$j.jpg")).use { bmp.compress(Bitmap.CompressFormat.JPEG, 92, it) }
                bmp.recycle()
                progresso((j + 1f) / M * 0.5f)
            }
            mmr.release()

            // 2) monta o caminho e codifica em H.264
            val cam = caminho(a.estilo, L, a)
            val saida = File(ctx.cacheDir, "saida_${System.nanoTime()}.mp4")
            codificar(saida, W, H, a, cam, pasta, ext, M, { progresso(0.5f + it * 0.5f) }, cancelado)

            // 3) salva na galeria
            val base = nome.substringBeforeLast('.').ifBlank { "clipe" }
            return salvarNaGaleria(ctx, saida, "${base}_reverso_${a.estilo.name.lowercase()}.mp4").also { saida.delete() }
        } finally {
            pasta.deleteRecursively()
        }
    }

    private fun codificar(
        saida: File, W0: Int, H0: Int, a: Ajustes, cam: Caminho, pasta: File, ext: Int, M: Int,
        progresso: (Float) -> Unit, cancelado: () -> Boolean,
    ) {
        var W = W0; var H = H0
        val codec = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_VIDEO_AVC)
        fun formato(w: Int, h: Int) = MediaFormat.createVideoFormat(MediaFormat.MIMETYPE_VIDEO_AVC, w, h).apply {
            setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface)
            setInteger(MediaFormat.KEY_BIT_RATE, if (w * h >= 1920 * 1080) 14_000_000 else 8_000_000)
            setInteger(MediaFormat.KEY_FRAME_RATE, a.fps)
            setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 1)
            setInteger(MediaFormat.KEY_MAX_B_FRAMES, 0)
        }
        try { codec.configure(formato(W, H), null, null, MediaCodec.CONFIGURE_FLAG_ENCODE) }
        catch (e: Exception) {   // alguns aparelhos so aceitam multiplos de 16
            W = W / 16 * 16; H = H / 16 * 16
            codec.reset()
            codec.configure(formato(W, H), null, null, MediaCodec.CONFIGURE_FLAG_ENCODE)
        }
        val superficie = codec.createInputSurface()
        codec.start()
        val muxer = MediaMuxer(saida.path, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4)
        var erro: Throwable? = null

        // esvazia a saida do codificador numa thread separada (evita travar)
        val esvaziar = Thread {
            try {
                val info = MediaCodec.BufferInfo(); var trilha = -1; var n = 0L
                while (true) {
                    val idx = codec.dequeueOutputBuffer(info, 10_000)
                    if (idx == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                        trilha = muxer.addTrack(codec.outputFormat); muxer.start()
                    } else if (idx >= 0) {
                        val buf = codec.getOutputBuffer(idx)!!
                        if (info.flags and MediaCodec.BUFFER_FLAG_CODEC_CONFIG != 0) info.size = 0
                        if (info.size > 0 && trilha >= 0) {
                            info.presentationTimeUs = n * 1_000_000L / a.fps; n++
                            buf.position(info.offset); buf.limit(info.offset + info.size)
                            muxer.writeSampleData(trilha, buf, info)
                        }
                        codec.releaseOutputBuffer(idx, false)
                        if (info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) break
                    }
                }
            } catch (t: Throwable) { erro = t }
        }
        esvaziar.start()

        val cache = object : LinkedHashMap<Int, Bitmap>(32, 0.75f, true) {
            override fun removeEldestEntry(e: MutableMap.MutableEntry<Int, Bitmap>?): Boolean {
                if (size > 16) { e?.value?.recycle(); return true }; return false
            }
        }
        fun quadro(j0: Float): Bitmap {
            val j = j0.roundToInt().coerceIn(0, M - 1)
            return cache.getOrPut(j) { BitmapFactory.decodeFile(File(pasta, "$j.jpg").path) }
        }
        val pintura = Paint(Paint.FILTER_BITMAP_FLAG)
        val mat = Matrix()
        try {
            val n = cam.pos.size
            for (i in 0 until n) {
                if (cancelado()) throw Cancelado()
                erro?.let { throw it }
                val p = cam.pos[i]; val z = cam.zoom[i]
                val dp = if (i < n - 1) cam.pos[i + 1] - p else p - cam.pos[i - 1]
                val c: Canvas = superficie.lockHardwareCanvas()
                try {
                    c.drawColor(Color.BLACK)
                    val b = quadro(p * ext)
                    mat.reset()
                    mat.setScale(W.toFloat() / b.width * z, H.toFloat() / b.height * z)
                    mat.postTranslate(W / 2f * (1 - z), H / 2f * (1 - z))
                    pintura.alpha = 255; c.drawBitmap(b, mat, pintura)
                    if (a.desfoque && abs(dp * ext) > 1.5f) {   // desfoque de movimento
                        pintura.alpha = 128; c.drawBitmap(quadro((p - dp * 0.5f) * ext), mat, pintura)
                        pintura.alpha = 85; c.drawBitmap(quadro((p + dp * 0.5f) * ext), mat, pintura)
                    }
                } finally { superficie.unlockCanvasAndPost(c) }
                progresso((i + 1f) / n)
            }
            codec.signalEndOfInputStream()
            esvaziar.join(15_000)
            erro?.let { throw it }
        } finally {
            if (esvaziar.isAlive) esvaziar.interrupt()
            cache.values.forEach { it.recycle() }; cache.clear()
            runCatching { codec.stop() }; codec.release(); superficie.release()
            runCatching { muxer.stop() }; runCatching { muxer.release() }
        }
    }

    private fun salvarNaGaleria(ctx: Context, arq: File, nome: String): Uri {
        val cr = ctx.contentResolver
        val v = ContentValues().apply {
            put(MediaStore.Video.Media.DISPLAY_NAME, nome)
            put(MediaStore.Video.Media.MIME_TYPE, "video/mp4")
            put(MediaStore.Video.Media.RELATIVE_PATH, "Movies/Reverso")
            put(MediaStore.Video.Media.IS_PENDING, 1)
        }
        val uri = cr.insert(MediaStore.Video.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY), v)
            ?: throw IllegalStateException("não consegui salvar na galeria")
        cr.openOutputStream(uri)!!.use { out -> arq.inputStream().use { it.copyTo(out) } }
        v.clear(); v.put(MediaStore.Video.Media.IS_PENDING, 0)
        cr.update(uri, v, null, null)
        return uri
    }
}
