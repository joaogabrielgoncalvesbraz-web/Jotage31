package com.jgedits.headbop

import android.content.ContentValues
import android.content.Context
import android.graphics.Canvas
import android.media.MediaCodec
import android.media.MediaCodecInfo
import android.media.MediaFormat
import android.media.MediaMuxer
import android.net.Uri
import android.provider.MediaStore
import java.io.File

class Cancelado : Exception("cancelado")

object Codificador {
    /** Grava n quadros em H.264 (MP4). `desenhar(canvas, i, W, H)` pinta cada quadro. */
    fun gravar(
        saida: File, W0: Int, H0: Int, fps: Int, n: Int,
        desenhar: (Canvas, Int, Int, Int) -> Unit, progresso: (Float) -> Unit, cancelado: () -> Boolean,
    ) {
        var W = W0; var H = H0
        val codec = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_VIDEO_AVC)
        fun formato(w: Int, h: Int) = MediaFormat.createVideoFormat(MediaFormat.MIMETYPE_VIDEO_AVC, w, h).apply {
            setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface)
            setInteger(MediaFormat.KEY_BIT_RATE, if (w * h >= 1920 * 1080) 14_000_000 else 8_000_000)
            setInteger(MediaFormat.KEY_FRAME_RATE, fps)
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

        val esvaziar = Thread {
            try {
                val info = MediaCodec.BufferInfo(); var trilha = -1; var k = 0L
                while (true) {
                    val idx = codec.dequeueOutputBuffer(info, 10_000)
                    if (idx == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                        trilha = muxer.addTrack(codec.outputFormat); muxer.start()
                    } else if (idx >= 0) {
                        val buf = codec.getOutputBuffer(idx)!!
                        if (info.flags and MediaCodec.BUFFER_FLAG_CODEC_CONFIG != 0) info.size = 0
                        if (info.size > 0 && trilha >= 0) {
                            info.presentationTimeUs = k * 1_000_000L / fps; k++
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
        try {
            for (i in 0 until n) {
                if (cancelado()) throw Cancelado()
                erro?.let { throw it }
                val c = superficie.lockHardwareCanvas()
                try { desenhar(c, i, W, H) } finally { superficie.unlockCanvasAndPost(c) }
                progresso((i + 1f) / n)
            }
            codec.signalEndOfInputStream()
            esvaziar.join(15_000)
            erro?.let { throw it }
        } finally {
            if (esvaziar.isAlive) esvaziar.interrupt()
            runCatching { codec.stop() }; codec.release(); superficie.release()
            runCatching { muxer.stop() }; runCatching { muxer.release() }
        }
    }

    fun salvarNaGaleria(ctx: Context, arq: File, nome: String, pasta: String): Uri {
        val cr = ctx.contentResolver
        val v = ContentValues().apply {
            put(MediaStore.Video.Media.DISPLAY_NAME, nome)
            put(MediaStore.Video.Media.MIME_TYPE, "video/mp4")
            put(MediaStore.Video.Media.RELATIVE_PATH, "Movies/$pasta")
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
