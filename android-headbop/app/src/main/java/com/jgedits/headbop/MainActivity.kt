package com.jgedits.headbop

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.res.ColorStateList
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.provider.OpenableColumns
import android.text.SpannableString
import android.text.Spanned
import android.text.style.ForegroundColorSpan
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.CheckBox
import android.widget.FrameLayout
import android.widget.HorizontalScrollView
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.ScrollView
import android.widget.SeekBar
import android.widget.TextView
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import org.json.JSONObject
import java.util.concurrent.Executors
import kotlin.math.min
import kotlin.math.roundToInt

/** Previa animada ao vivo do headbop. */
class Previa(ctx: Context) : View(ctx) {
    var cena: Cena? = null; set(v) { field = v; t0 = SystemClock.uptimeMillis(); invalidate() }
    var ajustes = Ajustes(); set(v) { field = v; invalidate() }
    var aviso: String = "Escolhe uma foto de um jogador"; set(v) { field = v; invalidate() }
    private var t0 = SystemClock.uptimeMillis()
    private val pintura = Paint(Paint.FILTER_BITMAP_FLAG or Paint.ANTI_ALIAS_FLAG)
    private val txt = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.parseColor("#A3A3A3"); textAlign = Paint.Align.CENTER; textSize = 15 * resources.displayMetrics.scaledDensity }
    private val ponto = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.parseColor("#E0112B") }

    override fun onDraw(cv: Canvas) {
        val c = cena
        if (c == null) { cv.drawText(aviso, width / 2f, height / 2f, txt); return }
        val (W, H) = Render.tamanhoSaida(c, ajustes)
        val s = min(width.toFloat() / W, height.toFloat() / H)
        val t = ((SystemClock.uptimeMillis() - t0) / 1000f) % ajustes.dur
        cv.save()
        cv.translate((width - W * s) / 2f, (height - H * s) / 2f); cv.scale(s, s)
        cv.clipRect(0, 0, W, H)
        Render.desenhar(cv, c, t, ajustes, W, H, pintura)
        cv.restore()
        // bolinha que pisca na batida (ajuda a conferir o BPM)
        val fase = (t * ajustes.bpm / 60f) % 1f
        if (fase < 0.15f) cv.drawCircle(width - 18f * resources.displayMetrics.density, 18f * resources.displayMetrics.density, 7f * resources.displayMetrics.density, ponto)
        postInvalidateOnAnimation()
    }
}

class MainActivity : ComponentActivity() {
    private val VERMELHO = Color.parseColor("#E0112B")
    private val BRANCO = Color.parseColor("#F1F1F1")
    private val CINZA = Color.parseColor("#A3A3A3")
    private val PAINEL = Color.parseColor("#18181B")
    private val LINHA = Color.parseColor("#2B2B30")

    private val ui = Handler(Looper.getMainLooper())
    private val trabalho = Executors.newSingleThreadExecutor()
    private var aj = Ajustes()
    private lateinit var previa: Previa
    private lateinit var status: TextView
    private lateinit var barra: ProgressBar
    private lateinit var gerar: Button
    private lateinit var cancelar: Button
    private lateinit var acoes: LinearLayout
    private lateinit var bpmBarra: SeekBar
    private val estiloViews = HashMap<Estilo, TextView>()
    private val formatoViews = HashMap<Formato, TextView>()
    private val cadaViews = HashMap<Int, TextView>()
    private val toques = ArrayList<Long>()
    private var analisando = false

    private val escolher = registerForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri -> uri?.let { abrirFoto(it) } }
    private val pedirNotif = registerForActivityResult(ActivityResultContracts.RequestPermission()) { iniciar() }

    private fun dp(v: Int) = (v * resources.displayMetrics.density).roundToInt()
    private fun fundo(cor: Int, raio: Int = 14, borda: Int? = null) = GradientDrawable().apply {
        setColor(cor); cornerRadius = dp(raio).toFloat(); borda?.let { setStroke(dp(1), it) }
    }
    private fun texto(s: CharSequence, tam: Float = 16f, cor: Int = BRANCO, negrito: Boolean = false) = TextView(this).apply {
        text = s; textSize = tam; setTextColor(cor); if (negrito) setTypeface(typeface, Typeface.BOLD)
    }
    private fun botao(s: String, principal: Boolean = false) = Button(this).apply {
        text = s; isAllCaps = false; textSize = 16f; setTextColor(if (principal) Color.WHITE else BRANCO)
        background = fundo(if (principal) VERMELHO else PAINEL, 12, if (principal) null else LINHA)
        minHeight = dp(50); setPadding(dp(16), 0, dp(16), 0); stateListAnimator = null
    }
    private fun lp(w: Int = ViewGroup.LayoutParams.MATCH_PARENT, h: Int = ViewGroup.LayoutParams.WRAP_CONTENT, topo: Int = 0, peso: Float = 0f) =
        LinearLayout.LayoutParams(w, h, peso).apply { topMargin = dp(topo) }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        aj = runCatching { ajustesDe(JSONObject(getSharedPreferences("ajustes", MODE_PRIVATE).getString("a", "{}")!!)) }.getOrDefault(Ajustes())
        val raiz = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(16), dp(16), dp(16), dp(32)) }
        val rolagem = ScrollView(this).apply { addView(raiz); setBackgroundColor(Color.parseColor("#0C0C0D")) }
        rolagem.setOnApplyWindowInsetsListener { v, ins ->
            if (android.os.Build.VERSION.SDK_INT >= 30) {
                val b = ins.getInsets(android.view.WindowInsets.Type.systemBars()); v.setPadding(b.left, b.top, b.right, b.bottom)
            } else {
                @Suppress("DEPRECATION")
                v.setPadding(ins.systemWindowInsetLeft, ins.systemWindowInsetTop, ins.systemWindowInsetRight, ins.systemWindowInsetBottom)
            }
            ins
        }
        setContentView(rolagem)

        val titulo = SpannableString("HeadBop").apply { setSpan(ForegroundColorSpan(VERMELHO), 4, 7, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE) }
        raiz.addView(texto(titulo, 36f, negrito = true).apply { typeface = Typeface.create("sans-serif-condensed", Typeface.BOLD) })
        raiz.addView(texto("A cabeça do jogador balança na batida e o corpo fica parado. Escolhe a foto, ajusta o ritmo e gera o vídeo.", 15f, CINZA), lp(topo = 4))

        raiz.addView(botao("Escolher foto da galeria", true).apply {
            setOnClickListener { escolher.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }
        }, lp(topo = 16))

        previa = Previa(this).apply { background = fundo(Color.BLACK, 14, LINHA); clipToOutline = true; ajustes = aj }
        raiz.addView(FrameLayout(this).apply { addView(previa) }, lp(h = dp(420), topo = 12))

        raiz.addView(painel(), lp(topo = 16))

        status = texto("", 14f, CINZA)
        barra = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply { max = 1000; progressTintList = ColorStateList.valueOf(VERMELHO) }
        val linha = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        gerar = botao("Gerar vídeo", true).apply { setOnClickListener { comecar() } }
        cancelar = botao("Cancelar").apply { setOnClickListener { startService(Intent(this@MainActivity, ServicoHeadBop::class.java).setAction(ServicoHeadBop.ACAO_CANCELAR)) } }
        linha.addView(gerar, lp(0, peso = 1f)); linha.addView(cancelar, lp(ViewGroup.LayoutParams.WRAP_CONTENT).apply { marginStart = dp(10) })
        raiz.addView(linha, lp(topo = 16)); raiz.addView(status, lp(topo = 8)); raiz.addView(barra, lp(topo = 4))
        acoes = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        acoes.addView(botao("Ver").apply { setOnClickListener { abrir(Intent.ACTION_VIEW) } }, lp(0, peso = 1f))
        acoes.addView(View(this), lp(dp(10), 1))
        acoes.addView(botao("Mandar pro CapCut", true).apply { setOnClickListener { abrir(Intent.ACTION_SEND) } }, lp(0, peso = 1.6f))
        raiz.addView(acoes, lp(topo = 8))
        raiz.addView(texto("Dica: o vídeo começa exatamente numa batida. No CapCut, coloque a música e alinhe o começo do vídeo com uma batida. Use \"Toque no ritmo\" tocando junto com a música pra achar o BPM.", 13f, CINZA), lp(topo = 16))

        Estado.cena?.let { previa.cena = it }
        mostrar(); atualizar()
        ui.post(object : Runnable { override fun run() { atualizar(); ui.postDelayed(this, 300) } })
    }

    override fun onDestroy() { super.onDestroy(); ui.removeCallbacksAndMessages(null); trabalho.shutdownNow() }

    // ---------------------------------------------------------------- ajustes
    private fun chips(p: LinearLayout, titulo: String, itens: List<Pair<String, () -> Unit>>, mapa: (Int, TextView) -> Unit) {
        p.addView(texto(titulo, 18f, negrito = true), lp(topo = 12))
        val l = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        itens.forEachIndexed { i, (nome, acao) ->
            val c = texto(nome, 15f, negrito = true).apply {
                setPadding(dp(14), dp(10), dp(14), dp(10)); gravity = Gravity.CENTER
                setOnClickListener { acao(); salvar(); mostrar() }
            }
            mapa(i, c)
            l.addView(c, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { marginEnd = dp(8) })
        }
        p.addView(HorizontalScrollView(this).apply { addView(l); isHorizontalScrollBarEnabled = false }, lp(topo = 8))
    }

    private fun controle(p: LinearLayout, nome: String, maxV: Int, valor: Int, fmt: (Int) -> String, mudou: (Int) -> Unit): SeekBar {
        val linha = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        val v = texto(fmt(valor), 15f, CINZA)
        linha.addView(texto(nome, 15f, negrito = true), lp(0, peso = 1f)); linha.addView(v)
        p.addView(linha, lp(topo = 12))
        val s = SeekBar(this).apply {
            max = maxV; progress = valor
            progressTintList = ColorStateList.valueOf(VERMELHO); thumbTintList = ColorStateList.valueOf(VERMELHO)
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(b: SeekBar?, x: Int, user: Boolean) { v.text = fmt(x); if (user) { mudou(x); salvar(); mostrar() } }
                override fun onStartTrackingTouch(b: SeekBar?) {}
                override fun onStopTrackingTouch(b: SeekBar?) {}
            })
        }
        p.addView(s, lp(h = dp(40)))
        return s
    }

    private fun painel(): View {
        val p = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; background = fundo(PAINEL, 14, LINHA); setPadding(dp(14), dp(4), dp(14), dp(10)) }
        chips(p, "Estilo", Estilo.entries.map { e -> e.nome to { aj = aj.copy(estilo = e) } }) { i, v -> estiloViews[Estilo.entries[i]] = v }

        bpmBarra = controle(p, "Ritmo (BPM)", 140, (aj.bpm - 60).roundToInt(), { "${it + 60}" }) { aj = aj.copy(bpm = (it + 60).toFloat()) }
        p.addView(botao("Toque no ritmo (toca junto com a música)").apply { setOnClickListener { toque() } }, lp(topo = 4))
        controle(p, "Força", 15, ((aj.forca - 0.5f) / 0.1f).roundToInt(), { "${50 + it * 10}%" }) { aj = aj.copy(forca = 0.5f + it * 0.1f) }
        controle(p, "Duração", 27, (aj.dur - 3).roundToInt(), { "${it + 3} s" }) { aj = aj.copy(dur = (it + 3).toFloat()) }
        chips(p, "Formato", Formato.entries.map { f -> f.nome to { aj = aj.copy(formato = f) } }) { i, v -> formatoViews[Formato.entries[i]] = v }
        p.addView(CheckBox(this).apply {
            text = "Zoom na batida"; textSize = 15f; setTextColor(BRANCO); isChecked = aj.zoomBatida
            buttonTintList = ColorStateList.valueOf(VERMELHO)
            setOnCheckedChangeListener { _, b -> aj = aj.copy(zoomBatida = b); salvar(); mostrar() }
        }, lp(topo = 8))
        controle(p, "Impacto", 10, (aj.impacto * 10).roundToInt(), { if (it == 0) "desligado" else "${it * 10}%" }) {
            aj = aj.copy(impacto = it / 10f) }
        val cadas = listOf(1, 2, 4)
        chips(p, "Impacto a cada", cadas.map { n -> (if (n == 1) "1 batida" else "$n batidas") to { aj = aj.copy(cadaImpacto = n) } }) { i, v -> cadaViews[cadas[i]] = v }
        return p
    }

    private fun toque() {
        val agora = SystemClock.uptimeMillis()
        if (toques.isNotEmpty() && agora - toques.last() > 2000) toques.clear()
        toques += agora
        if (toques.size > 8) toques.removeAt(0)
        if (toques.size >= 3) {
            val media = (toques.last() - toques.first()).toFloat() / (toques.size - 1)
            val bpm = (60000f / media).roundToInt().coerceIn(60, 200)
            aj = aj.copy(bpm = bpm.toFloat()); bpmBarra.progress = bpm - 60; salvar(); mostrar()
            Toast.makeText(this, "$bpm BPM", Toast.LENGTH_SHORT).show()
        }
    }

    private fun mostrar() {
        for ((e, c) in estiloViews) marcar(c, e == aj.estilo)
        for ((f, c) in formatoViews) marcar(c, f == aj.formato)
        for ((n, c) in cadaViews) marcar(c, n == aj.cadaImpacto)
        previa.ajustes = aj
    }
    private fun marcar(c: TextView, sel: Boolean) {
        c.background = fundo(if (sel) VERMELHO else Color.TRANSPARENT, 22, if (sel) null else LINHA)
        c.setTextColor(if (sel) Color.WHITE else BRANCO)
    }
    private fun salvar() = getSharedPreferences("ajustes", MODE_PRIVATE).edit().putString("a", aj.json().toString()).apply()

    // ---------------------------------------------------------------- foto
    private fun abrirFoto(uri: Uri) {
        analisando = true; previa.cena = null; previa.aviso = "Procurando a cabeça…"
        Estado.resultado = null; Estado.erro = null
        Estado.nomeFoto = contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use {
            if (it.moveToFirst()) it.getString(0) else null } ?: "foto"
        trabalho.execute {
            val r = runCatching { Analisador.analisar(Analisador.carregar(this, uri)) }
            ui.post {
                analisando = false
                r.onSuccess { Estado.cena = it; previa.cena = it }
                 .onFailure { previa.aviso = "Não deu: tenta outra foto"; Toast.makeText(this, it.message ?: "Erro ao ler a foto", Toast.LENGTH_LONG).show() }
                atualizar()
            }
        }
    }

    private fun atualizar() {
        val rod = Estado.rodando
        gerar.isEnabled = Estado.cena != null && !rod && !analisando
        gerar.alpha = if (gerar.isEnabled) 1f else 0.45f
        gerar.text = if (rod) "Gerando em segundo plano…" else "Gerar vídeo"
        cancelar.visibility = if (rod) View.VISIBLE else View.GONE
        barra.visibility = if (rod) View.VISIBLE else View.GONE
        barra.progress = (Estado.progresso * 1000).toInt()
        status.setTextColor(if (Estado.erro != null) VERMELHO else CINZA)
        status.text = when {
            analisando -> "Procurando a cabeça na foto…"
            rod -> "Gerando… ${(Estado.progresso * 100).toInt()}%  (pode sair do app)"
            Estado.erro != null -> "Deu erro: ${Estado.erro}"
            Estado.resultado != null -> "Pronto! Salvo na galeria em Filmes/HeadBop."
            Estado.cena != null -> "Confere a prévia e toca em Gerar vídeo."
            else -> ""
        }
        acoes.visibility = if (Estado.resultado != null && !rod) View.VISIBLE else View.GONE
    }

    private fun abrir(acao: String) {
        val u = Estado.resultado ?: return
        val i = if (acao == Intent.ACTION_SEND)
            Intent.createChooser(Intent(Intent.ACTION_SEND).setType("video/mp4").putExtra(Intent.EXTRA_STREAM, u)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), "Mandar o vídeo para…")
        else Intent(Intent.ACTION_VIEW).setDataAndType(u, "video/mp4").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        runCatching { startActivity(i) }.onFailure { Toast.makeText(this, "Nenhum app para abrir", Toast.LENGTH_SHORT).show() }
    }

    // ---------------------------------------------------------------- gerar
    private fun comecar() {
        if (android.os.Build.VERSION.SDK_INT >= 33 &&
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
            pedirNotif.launch(Manifest.permission.POST_NOTIFICATIONS)
        else iniciar()
    }

    private fun iniciar() {
        if (Estado.rodando || Estado.cena == null) return
        Estado.resultado = null; Estado.erro = null; Estado.progresso = 0f
        startForegroundService(Intent(this, ServicoHeadBop::class.java).putExtra(ServicoHeadBop.EXTRA_AJUSTES, aj.json().toString()))
        Toast.makeText(this, "Pode sair do app: o vídeo continua sendo feito.", Toast.LENGTH_LONG).show()
        atualizar()
    }
}
