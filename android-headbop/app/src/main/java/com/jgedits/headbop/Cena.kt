package com.jgedits.headbop

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.ColorMatrix
import android.graphics.ColorMatrixColorFilter
import android.graphics.ImageDecoder
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.RectF
import android.net.Uri
import com.google.android.gms.tasks.Tasks
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.face.FaceContour
import com.google.mlkit.vision.face.FaceDetection
import com.google.mlkit.vision.face.FaceDetectorOptions
import com.google.mlkit.vision.segmentation.Segmentation
import com.google.mlkit.vision.segmentation.selfie.SelfieSegmenterOptions
import org.json.JSONObject
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/** Foto preparada: fundo sem a cabeca + cabeca recortada (com transparencia). */
class Cena(
    val fundo: Bitmap, val cabeca: Bitmap, val cabX: Int, val cabY: Int,
    val pivX: Float, val pivY: Float, val alturaRosto: Float, val rosto: RectF,
)

fun Ajustes.json(): JSONObject = JSONObject().put("estilo", estilo.name).put("bpm", bpm.toDouble())
    .put("forca", forca.toDouble()).put("dur", dur.toDouble()).put("formato", formato.name)
    .put("zoomBatida", zoomBatida).put("fps", fps)
    .put("impacto", impacto.toDouble()).put("cadaImpacto", cadaImpacto)

fun ajustesDe(j: JSONObject) = Ajustes(
    runCatching { Estilo.valueOf(j.getString("estilo")) }.getOrDefault(Estilo.BALANCO),
    j.optDouble("bpm", 100.0).toFloat(), j.optDouble("forca", 1.0).toFloat(), j.optDouble("dur", 8.0).toFloat(),
    runCatching { Formato.valueOf(j.getString("formato")) }.getOrDefault(Formato.VERTICAL),
    j.optBoolean("zoomBatida", true), j.optInt("fps", 30),
    j.optDouble("impacto", 0.6).toFloat(), j.optInt("cadaImpacto", 1),
)

class SemRosto : Exception("Não achei um rosto nessa foto. Tenta uma foto com o rosto de frente e bem visível.")

object Analisador {

    fun carregar(ctx: Context, uri: Uri): Bitmap {
        val src = ImageDecoder.createSource(ctx.contentResolver, uri)
        val b = ImageDecoder.decodeBitmap(src) { dec, info, _ ->
            dec.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
            val k = min(1f, 1920f / max(info.size.width, info.size.height))
            if (k < 1f) dec.setTargetSize((info.size.width * k).roundToInt(), (info.size.height * k).roundToInt())
        }
        return if (b.config == Bitmap.Config.ARGB_8888) b else b.copy(Bitmap.Config.ARGB_8888, false)
    }

    /** Acha o rosto, recorta a cabeca e prepara o fundo (onde a cabeca estava fica preenchido). */
    fun analisar(foto: Bitmap): Cena {
        val W = foto.width; val H = foto.height
        val img = InputImage.fromBitmap(foto, 0)

        // 1) rosto
        val det = FaceDetection.getClient(FaceDetectorOptions.Builder()
            .setPerformanceMode(FaceDetectorOptions.PERFORMANCE_MODE_ACCURATE)
            .setContourMode(FaceDetectorOptions.CONTOUR_MODE_ALL)
            .setMinFaceSize(0.04f).build())
        val faces = try { Tasks.await(det.process(img)) } finally { det.close() }
        val f = faces.maxByOrNull { it.boundingBox.width() * it.boundingBox.height() } ?: throw SemRosto()
        val box = f.boundingBox
        val fw = box.width().toFloat(); val fh = box.height().toFloat()
        val cx = box.exactCenterX()
        val contorno = f.getContour(FaceContour.FACE)?.points
        val queixo = contorno?.maxOfOrNull { it.y } ?: (box.top + fh * 1.02f)
        val topo = box.top.toFloat()

        // 2) pessoa (para pegar o cabelo certinho)
        val seg = Segmentation.getClient(SelfieSegmenterOptions.Builder()
            .setDetectorMode(SelfieSegmenterOptions.SINGLE_IMAGE_MODE).build())
        val pessoa = FloatArray(W * H)
        try {
            val m = Tasks.await(seg.process(img))
            val buf = m.buffer.apply { rewind() }.asFloatBuffer()
            if (m.width == W && m.height == H) buf.get(pessoa)
            else {
                val tmp = FloatArray(m.width * m.height); buf.get(tmp)
                for (y in 0 until H) for (x in 0 until W) pessoa[y * W + x] = tmp[(y * m.height / H) * m.width + (x * m.width / W)]
            }
        } catch (e: Exception) { pessoa.fill(0f) } finally { seg.close() }

        // se o recorte da pessoa falhou na regiao do rosto, usa uma elipse em volta do rosto
        var soma = 0f; var cont = 0
        for (y in box.top.coerceAtLeast(0) until box.bottom.coerceAtMost(H) step 4)
            for (x in box.left.coerceAtLeast(0) until box.right.coerceAtMost(W) step 4) { soma += pessoa[y * W + x]; cont++ }
        if (cont == 0 || soma / cont < 0.35f) {
            val ecy = topo + fh * 0.35f
            for (y in 0 until H) for (x in 0 until W) {
                val dx = (x - cx) / (fw * 0.68f); val dy = (y - ecy) / (fh * 0.85f)
                pessoa[y * W + x] = ((1f - dx * dx - dy * dy) * 4f).coerceIn(0f, 1f)
            }
        }

        // 3) mascara da cabeca: pessoa, acima do pescoco, perto do rosto (some suave no pescoco)
        val cab = FloatArray(W * H)
        for (y in 0 until H) {
            val corte = ((queixo + fh * 0.10f - y) / (fh * 0.16f)).coerceIn(0f, 1f)
            if (corte <= 0f) continue
            val larg = fw * (0.95f - 0.5f * ((y - topo - fh * 0.6f) / fh).coerceIn(0f, 1f))
            for (x in 0 until W) {
                val lado = ((larg - abs(x - cx)) / (fw * 0.12f)).coerceIn(0f, 1f)
                if (lado > 0f) cab[y * W + x] = pessoa[y * W + x] * corte * lado
            }
        }
        Borrao.caixa(cab, W, H, 2, 2)

        // 4) area a preencher no fundo (so acima do queixo)
        val m = FloatArray(W * H)
        val raio = 4
        val limite = queixo - fh * 0.02f
        for (y in 0 until H) {
            if (y >= limite) break
            for (x in 0 until W) if (cab[y * W + x] > 0.3f) {
                for (yy in max(0, y - raio)..min(H - 1, y + raio)) if (yy < limite)
                    for (xx in max(0, x - raio)..min(W - 1, x + raio)) m[yy * W + xx] = 1f
            }
        }
        Borrao.caixa(m, W, H, 3, 2)

        val px = IntArray(W * H); foto.getPixels(px, 0, W, 0, 0, W, H)
        val fundoPx = Preenchimento.preencher(px, m, W, H)
        val fundo = Bitmap.createBitmap(fundoPx, W, H, Bitmap.Config.ARGB_8888)

        // 5) cabeca recortada (so o retangulo que tem cabeca)
        var x0 = W; var y0 = H; var x1 = -1; var y1 = -1
        for (y in 0 until H) for (x in 0 until W) if (cab[y * W + x] > 0.01f) {
            if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y
        }
        if (x1 < x0) throw SemRosto()
        val cw = x1 - x0 + 1; val ch = y1 - y0 + 1
        val cpx = IntArray(cw * ch)
        for (y in 0 until ch) for (x in 0 until cw) {
            val i = (y + y0) * W + (x + x0)
            val a = (cab[i] * 255f).roundToInt().coerceIn(0, 255)
            cpx[y * cw + x] = (a shl 24) or (px[i] and 0xFFFFFF)
        }
        val cabeca = Bitmap.createBitmap(cpx, cw, ch, Bitmap.Config.ARGB_8888)

        return Cena(fundo, cabeca, x0, y0, cx, queixo + fh * 0.05f, fh, RectF(box))
    }
}

object Borrao {
    /** Borrao de caixa separavel, repetido `passadas` vezes (fica parecido com gaussiano). */
    fun caixa(a: FloatArray, w: Int, h: Int, r: Int, passadas: Int) {
        if (r <= 0) return
        val tmp = FloatArray(max(w, h))
        repeat(passadas) {
            for (y in 0 until h) linha(a, y * w, 1, w, r, tmp)
            for (x in 0 until w) linha(a, x, w, h, r, tmp)
        }
    }

    private fun linha(a: FloatArray, ini: Int, passo: Int, n: Int, r: Int, tmp: FloatArray) {
        var s = 0f
        val div = 2f * r + 1f
        for (k in -r..r) s += a[ini + k.coerceIn(0, n - 1) * passo]
        for (i in 0 until n) {
            tmp[i] = s / div
            s += a[ini + min(n - 1, i + r + 1) * passo] - a[ini + max(0, i - r) * passo]
        }
        for (i in 0 until n) a[ini + i * passo] = tmp[i]
    }
}

object Preenchimento {
    /**
     * Preenche onde m=1 com as cores em volta (convolucao normalizada numa versao 4x menor),
     * para nao aparecer a cabeca "fantasma" quando ela se mexe.
     */
    fun preencher(px: IntArray, m: FloatArray, W: Int, H: Int): IntArray {
        val k = 4
        val sw = (W + k - 1) / k; val sh = (H + k - 1) / k
        val r = FloatArray(sw * sh); val g = FloatArray(sw * sh); val b = FloatArray(sw * sh); val w = FloatArray(sw * sh)
        for (y in 0 until H) for (x in 0 until W) {
            val i = y * W + x; val j = (y / k) * sw + x / k
            val p = 1f - m[i]; val c = px[i]
            r[j] += ((c shr 16) and 255) * p; g[j] += ((c shr 8) and 255) * p; b[j] += (c and 255) * p; w[j] += p
        }
        for (a in listOf(r, g, b, w)) Borrao.caixa(a, sw, sh, 20, 3)
        val out = px.copyOf()
        for (y in 0 until H) for (x in 0 until W) {
            val i = y * W + x; val mm = m[i]
            if (mm <= 0.001f) continue
            // amostra bilinear da versao pequena
            val fx = ((x + 0.5f) / k - 0.5f).coerceIn(0f, sw - 1f); val fy = ((y + 0.5f) / k - 0.5f).coerceIn(0f, sh - 1f)
            val x0 = fx.toInt(); val y0 = fy.toInt(); val x1 = min(sw - 1, x0 + 1); val y1 = min(sh - 1, y0 + 1)
            val ax = fx - x0; val ay = fy - y0
            fun s(a: FloatArray) = (a[y0 * sw + x0] * (1 - ax) + a[y0 * sw + x1] * ax) * (1 - ay) + (a[y1 * sw + x0] * (1 - ax) + a[y1 * sw + x1] * ax) * ay
            val ww = max(s(w), 1e-3f)
            val c = px[i]
            val rr = ((c shr 16) and 255) * (1 - mm) + s(r) / ww * mm
            val gg = ((c shr 8) and 255) * (1 - mm) + s(g) / ww * mm
            val bb = (c and 255) * (1 - mm) + s(b) / ww * mm
            out[i] = Color.rgb(rr.roundToInt().coerceIn(0, 255), gg.roundToInt().coerceIn(0, 255), bb.roundToInt().coerceIn(0, 255))
        }
        return out
    }
}

object Render {
    fun tamanhoSaida(c: Cena, a: Ajustes): Pair<Int, Int> = when (a.formato) {
        Formato.VERTICAL -> 1080 to 1920
        Formato.ORIGINAL -> {
            val k = min(1f, 1920f / max(c.fundo.width, c.fundo.height))
            ((c.fundo.width * k / 2).roundToInt() * 2) to ((c.fundo.height * k / 2).roundToInt() * 2)
        }
    }

    /** Desenha o quadro do instante t (segundos) num canvas de W x H. */
    fun desenhar(cv: Canvas, c: Cena, t: Float, a: Ajustes, W: Int, H: Int, pintura: Paint) {
        val pw = c.fundo.width.toFloat(); val ph = c.fundo.height.toFloat()
        val base = Matrix(); val mc = Matrix()   // locais: a previa e o servico desenham ao mesmo tempo
        if (a.formato == Formato.VERTICAL) {
            val s = max(W / pw, H / ph)
            val tx = (W / 2f - c.rosto.centerX() * s).coerceIn(W - pw * s, 0f)
            val ty = (H * 0.38f - c.rosto.centerY() * s).coerceIn(H - ph * s, 0f)
            base.setScale(s, s); base.postTranslate(tx, ty)
        } else base.setScale(W / pw, H / ph)
        val pose = Movimento.pose(t, a)
        if (pose.zoom != 1f) {
            // zoom do quadro todo puxando para o rosto
            val pts = floatArrayOf(c.rosto.centerX(), c.rosto.centerY()); base.mapPoints(pts)
            base.postScale(pose.zoom, pose.zoom, pts[0], pts[1])
        }
        val imp = Movimento.impacto(t, a)
        if (imp.ativo) {
            base.postScale(imp.zoom, imp.zoom, W / 2f, H / 2f)
            base.postRotate(imp.giro, W / 2f, H / 2f)
            base.postTranslate(imp.dx * W, imp.dy * H)
        }
        mc.set(base)
        mc.preTranslate(0f, pose.dy * c.alturaRosto)
        mc.preRotate(pose.ang, c.pivX, c.pivY)
        mc.preScale(pose.esc, pose.esc, c.pivX, c.pivY)
        mc.preTranslate(c.cabX.toFloat(), c.cabY.toFloat())

        val filtroAntes = pintura.colorFilter
        if (imp.brilho > 0.005f) pintura.colorFilter = ColorMatrixColorFilter(brilho(imp.brilho))
        cv.drawColor(Color.BLACK)
        val sep = imp.rgb * W
        if (sep < 0.75f) {
            cv.drawBitmap(c.fundo, base, pintura); cv.drawBitmap(c.cabeca, mc, pintura)
        } else {
            // separacao RGB: desenha a cena 3 vezes, cada vez so um canal, deslocado, somando
            for ((k, desl) in listOf(0 to sep, 1 to 0f, 2 to -sep)) {
                cv.saveLayer(null, CANAIS[k])
                cv.translate(desl, 0f)
                cv.drawBitmap(c.fundo, base, pintura); cv.drawBitmap(c.cabeca, mc, pintura)
                cv.restore()
            }
        }
        pintura.colorFilter = filtroAntes
    }

    private fun brilho(v: Float) = ColorMatrix().apply {
        val k = 1f + v; val o = 18f * v   // mais claro e com mais contraste por um instante
        set(floatArrayOf(k, 0f, 0f, 0f, o, 0f, k, 0f, 0f, o, 0f, 0f, k, 0f, o, 0f, 0f, 0f, 1f, 0f))
    }

    private val CANAIS = (0..2).map { ch ->
        Paint().apply {
            val m = FloatArray(20); m[ch * 5 + ch] = 1f; m[18] = 1f
            colorFilter = ColorMatrixColorFilter(ColorMatrix(m))
            xfermode = PorterDuffXfermode(PorterDuff.Mode.ADD)
        }
    }
}
