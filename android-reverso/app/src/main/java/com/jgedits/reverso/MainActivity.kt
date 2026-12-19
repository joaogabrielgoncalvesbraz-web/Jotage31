package com.jgedits.reverso

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.OpenableColumns
import android.text.SpannableString
import android.text.Spanned
import android.text.style.ForegroundColorSpan
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.AdapterView
import android.widget.ArrayAdapter
import android.widget.Button
import android.widget.CheckBox
import android.widget.HorizontalScrollView
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.ScrollView
import android.widget.SeekBar
import android.widget.Spinner
import android.widget.TextView
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import org.json.JSONArray
import java.util.concurrent.Executors
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/** Clipes escolhidos (sobrevivem enquanto o app estiver vivo, mesmo se a tela for recriada). */
class Clipe(val id: Long, val uri: Uri, val nome: String, val dur: Float, var ini: Float, var fim: Float, var estilo: Estilo? = null)
object Sessao { val clipes = mutableListOf<Clipe>(); var proximo = 1L }

class MainActivity : ComponentActivity() {
    private val VERMELHO = Color.parseColor("#E0112B")
    private val BRANCO = Color.parseColor("#F1F1F1")
    private val CINZA = Color.parseColor("#A3A3A3")
    private val PAINEL = Color.parseColor("#18181B")
    private val LINHA = Color.parseColor("#2B2B30")

    private val ui = Handler(Looper.getMainLooper())
    private val miniaturas = Executors.newSingleThreadExecutor()
    private lateinit var lista: LinearLayout
    private lateinit var botaoTodos: Button
    private lateinit var botaoCancelar: Button
    private lateinit var resumo: TextView
    private val cartoes = HashMap<Long, Cartao>()
    private val estiloViews = HashMap<Estilo, TextView>()
    private val soPingPong = ArrayList<View>()
    private val semPingPong = ArrayList<View>()
    private var aj = Ajustes()

    private val escolher = registerForActivityResult(ActivityResultContracts.PickMultipleVisualMedia(30)) { uris ->
        adicionar(uris)
    }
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
        aj = carregarAjustes()
        val raiz = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(16), dp(16), dp(16), dp(32)) }
        val rolagem = ScrollView(this).apply { addView(raiz); setBackgroundColor(Color.parseColor("#0C0C0D")) }
        rolagem.setOnApplyWindowInsetsListener { v, ins ->
            if (android.os.Build.VERSION.SDK_INT >= 30) {
                val b = ins.getInsets(android.view.WindowInsets.Type.systemBars())
                v.setPadding(b.left, b.top, b.right, b.bottom)
            } else {
                @Suppress("DEPRECATION")
                v.setPadding(ins.systemWindowInsetLeft, ins.systemWindowInsetTop, ins.systemWindowInsetRight, ins.systemWindowInsetBottom)
            }
            ins
        }
        setContentView(rolagem)

        val titulo = SpannableString("Reverso automático").apply {
            setSpan(ForegroundColorSpan(VERMELHO), 8, length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
        }
        raiz.addView(texto(titulo, 34f, negrito = true).apply { typeface = Typeface.create("sans-serif-condensed", Typeface.BOLD) })
        raiz.addView(texto("Escolhe os clipes, o estilo, e pode sair do app: o reverso continua em segundo plano e vai pra galeria.", 15f, CINZA), lp(topo = 4))

        raiz.addView(botao("Escolher vídeos da galeria", true).apply {
            setOnClickListener { escolher.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.VideoOnly)) }
        }, lp(topo = 16))

        raiz.addView(painelAjustes(), lp(topo = 16))

        resumo = texto("", 14f, CINZA)
        raiz.addView(resumo, lp(topo = 16))
        lista = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        raiz.addView(lista, lp(topo = 8))

        val barra = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        botaoTodos = botao("Fazer reverso de todos", true).apply { setOnClickListener { comecar() } }
        botaoCancelar = botao("Cancelar").apply {
            setOnClickListener { startService(Intent(this@MainActivity, ServicoReverso::class.java).setAction(ServicoReverso.ACAO_CANCELAR)) }
        }
        barra.addView(botaoTodos, lp(0, topo = 0, peso = 1f))
        barra.addView(botaoCancelar, lp(ViewGroup.LayoutParams.WRAP_CONTENT).apply { marginStart = dp(10) })
        raiz.addView(barra, lp(topo = 12))
        raiz.addView(texto("Dica: no ping-pong, marque um trecho curto (0,3 a 1 s) do lance. O vídeo sai sem som; a música você coloca no CapCut.", 13f, CINZA), lp(topo = 16))

        Sessao.clipes.forEach { criarCartao(it) }
        mostrarAjustes(); atualizar()
        ui.post(object : Runnable { override fun run() { atualizar(); ui.postDelayed(this, 300) } })
    }

    override fun onDestroy() {
        super.onDestroy(); ui.removeCallbacksAndMessages(null)
        cartoes.values.forEach { runCatching { it.mmr.release() } }
        miniaturas.shutdownNow()
    }

    // ---------------------------------------------------------------- ajustes
    private fun painelAjustes(): View {
        val p = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; background = fundo(PAINEL, 14, LINHA); setPadding(dp(14), dp(14), dp(14), dp(10)) }
        p.addView(texto("Estilo", 20f, negrito = true))
        val chips = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        for (e in Estilo.entries) {
            val c = texto(e.nome, 15f, negrito = true).apply {
                setPadding(dp(14), dp(10), dp(14), dp(10)); gravity = Gravity.CENTER
                setOnClickListener { aj = aj.copy(estilo = e); salvarAjustes(); mostrarAjustes() }
            }
            estiloViews[e] = c
            chips.addView(c, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { marginEnd = dp(8) })
        }
        p.addView(HorizontalScrollView(this).apply { addView(chips); isHorizontalScrollBarEnabled = false }, lp(topo = 10))

        soPingPong += controle(p, "Duração do ping-pong", 0, 14, ((aj.dur - 0.5f) / 0.25f).roundToInt(), { "%.2f s".format(0.5f + it * 0.25f).replace('.', ',') }) {
            aj = aj.copy(dur = 0.5f + it * 0.25f) }
        soPingPong += controle(p, "Viradas", 0, 7, aj.viradas - 1, { "${it + 1}" }) { aj = aj.copy(viradas = it + 1) }
        semPingPong += controle(p, "Velocidade", 0, 7, ((aj.vel - 0.25f) / 0.25f).roundToInt(), { "%.2fx".format(0.25f + it * 0.25f).replace('.', ',') }) {
            aj = aj.copy(vel = 0.25f + it * 0.25f) }
        controle(p, "Zoom na virada", 0, 20, aj.zoom, { "$it%" }) { aj = aj.copy(zoom = it) }
        controle(p, "Quadros por segundo", 0, 1, if (aj.fps == 60) 1 else 0, { if (it == 1) "60" else "30" }) { aj = aj.copy(fps = if (it == 1) 60 else 30) }
        p.addView(CheckBox(this).apply {
            text = "Desfoque de movimento"; textSize = 15f; setTextColor(BRANCO); isChecked = aj.desfoque
            buttonTintList = android.content.res.ColorStateList.valueOf(VERMELHO)
            setOnCheckedChangeListener { _, b -> aj = aj.copy(desfoque = b); salvarAjustes() }
        }, lp(topo = 6))
        return p
    }

    private fun controle(p: LinearLayout, nome: String, minV: Int, maxV: Int, valor: Int, fmt: (Int) -> String, mudou: (Int) -> Unit): View {
        val caixa = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        val linha = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        val v = texto(fmt(valor), 15f, CINZA)
        linha.addView(texto(nome, 15f, negrito = true), lp(0, peso = 1f)); linha.addView(v)
        caixa.addView(linha, lp(topo = 12))
        caixa.addView(SeekBar(this).apply {
            min = minV; max = maxV; progress = valor
            progressTintList = android.content.res.ColorStateList.valueOf(VERMELHO)
            thumbTintList = android.content.res.ColorStateList.valueOf(VERMELHO)
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(s: SeekBar?, x: Int, user: Boolean) { v.text = fmt(x); if (user) { mudou(x); salvarAjustes() } }
                override fun onStartTrackingTouch(s: SeekBar?) {}
                override fun onStopTrackingTouch(s: SeekBar?) {}
            })
        }, lp(h = dp(40)))
        p.addView(caixa)
        return caixa
    }

    private fun mostrarAjustes() {
        for ((e, c) in estiloViews) {
            val sel = e == aj.estilo
            c.background = fundo(if (sel) VERMELHO else Color.TRANSPARENT, 22, if (sel) null else LINHA)
            c.setTextColor(if (sel) Color.WHITE else BRANCO)
        }
        soPingPong.forEach { it.visibility = if (aj.estilo == Estilo.PINGPONG) View.VISIBLE else View.GONE }
        semPingPong.forEach { it.visibility = if (aj.estilo == Estilo.PINGPONG) View.GONE else View.VISIBLE }
    }

    private fun salvarAjustes() = getSharedPreferences("ajustes", MODE_PRIVATE).edit().putString("a", aj.json().toString()).apply()
    private fun carregarAjustes() = runCatching {
        Ajustes.de(org.json.JSONObject(getSharedPreferences("ajustes", MODE_PRIVATE).getString("a", "{}")!!))
    }.getOrDefault(Ajustes())

    // ---------------------------------------------------------------- clipes
    private fun adicionar(uris: List<Uri>) {
        for (u in uris) {
            val nome = contentResolver.query(u, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use {
                if (it.moveToFirst()) it.getString(0) else null } ?: "clipe.mp4"
            val dur = runCatching {
                MediaMetadataRetriever().run { setDataSource(this@MainActivity, u)
                    val d = extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)!!.toFloat() / 1000f; release(); d }
            }.getOrNull()
            if (dur == null || dur <= 0.1f) { Toast.makeText(this, "Não consegui abrir $nome", Toast.LENGTH_SHORT).show(); continue }
            val c = Clipe(Sessao.proximo++, u, nome, dur, 0f, min(dur, if (aj.estilo == Estilo.PINGPONG) 0.8f else 1.5f))
            Sessao.clipes += c; criarCartao(c)
        }
        atualizar()
    }

    inner class Cartao(val c: Clipe) {
        val mmr = MediaMetadataRetriever().apply { runCatching { setDataSource(this@MainActivity, c.uri) } }
        val raiz = LinearLayout(this@MainActivity).apply { orientation = LinearLayout.VERTICAL; background = fundo(PAINEL, 14, LINHA); setPadding(dp(12), dp(12), dp(12), dp(12)) }
        val imgIni = ImageView(this@MainActivity).apply { scaleType = ImageView.ScaleType.CENTER_CROP; background = fundo(Color.BLACK, 10) }
        val imgFim = ImageView(this@MainActivity).apply { scaleType = ImageView.ScaleType.CENTER_CROP; background = fundo(Color.BLACK, 10) }
        val tIni = texto("", 14f, CINZA); val tFim = texto("", 14f, CINZA)
        val status = texto("", 14f, CINZA)
        val barra = ProgressBar(this@MainActivity, null, android.R.attr.progressBarStyleHorizontal).apply {
            max = 1000; progressTintList = android.content.res.ColorStateList.valueOf(VERMELHO); visibility = View.GONE }
        val acoes = LinearLayout(this@MainActivity).apply { orientation = LinearLayout.HORIZONTAL; visibility = View.GONE }
        val passo = 0.05f
        val sIni = SeekBar(this@MainActivity); val sFim = SeekBar(this@MainActivity)
        private val pendente = arrayOfNulls<Runnable>(2)

        init {
            val topo = LinearLayout(this@MainActivity).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
            topo.addView(texto("${c.nome}\n${"%.1f s".format(c.dur).replace('.', ',')}", 15f, negrito = true), lp(0, peso = 1f))
            topo.addView(botao("Remover").apply { textSize = 14f; minHeight = dp(44); setOnClickListener { remover() } })
            raiz.addView(topo)

            val fotos = LinearLayout(this@MainActivity).apply { orientation = LinearLayout.HORIZONTAL }
            val altura = dp(150)
            fotos.addView(coluna(imgIni, tIni, altura), lp(0, peso = 1f))
            fotos.addView(View(this@MainActivity), lp(dp(10), 1))
            fotos.addView(coluna(imgFim, tFim, altura), lp(0, peso = 1f))
            raiz.addView(fotos, lp(topo = 10))

            val n = (c.dur / passo).toInt()
            for ((s, inicio) in listOf(sIni to true, sFim to false)) {
                s.max = n; s.progress = ((if (inicio) c.ini else c.fim) / passo).roundToInt()
                s.progressTintList = android.content.res.ColorStateList.valueOf(VERMELHO)
                s.thumbTintList = android.content.res.ColorStateList.valueOf(VERMELHO)
                s.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                    override fun onProgressChanged(b: SeekBar?, x: Int, user: Boolean) {
                        if (!user) return
                        if (inicio) { c.ini = min(x * passo, c.dur - 0.1f); if (c.fim <= c.ini + 0.05f) { c.fim = min(c.dur, c.ini + 0.3f); sFim.progress = (c.fim / passo).roundToInt() } }
                        else { c.fim = max(x * passo, c.ini + 0.1f); if (x * passo < c.ini + 0.1f) b?.progress = (c.fim / passo).roundToInt() }
                        legendas(); miniatura(inicio)
                    }
                    override fun onStartTrackingTouch(b: SeekBar?) {}
                    override fun onStopTrackingTouch(b: SeekBar?) {}
                })
                raiz.addView(texto(if (inicio) "Início do lance" else "Fim do lance", 14f, negrito = true), lp(topo = 10))
                raiz.addView(s, lp(h = dp(40)))
            }

            val sp = Spinner(this@MainActivity)
            val nomes = listOf("Estilo: igual ao geral") + Estilo.entries.map { "Estilo: ${it.nome}" }
            sp.adapter = ArrayAdapter(this@MainActivity, android.R.layout.simple_spinner_dropdown_item, nomes)
            sp.setSelection(c.estilo?.let { it.ordinal + 1 } ?: 0)
            sp.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
                override fun onItemSelected(p: AdapterView<*>?, v: View?, pos: Int, id: Long) { c.estilo = if (pos == 0) null else Estilo.entries[pos - 1] }
                override fun onNothingSelected(p: AdapterView<*>?) {}
            }
            raiz.addView(sp, lp(topo = 6))
            raiz.addView(status, lp(topo = 6)); raiz.addView(barra, lp(topo = 4))
            acoes.addView(botao("Ver").apply { setOnClickListener { abrir(Intent.ACTION_VIEW) } }, lp(0, peso = 1f))
            acoes.addView(View(this@MainActivity), lp(dp(10), 1))
            acoes.addView(botao("Mandar pro CapCut", true).apply { setOnClickListener { abrir(Intent.ACTION_SEND) } }, lp(0, peso = 1.6f))
            raiz.addView(acoes, lp(topo = 8))
            legendas(); miniatura(true, 0); miniatura(false, 0)
        }

        private fun coluna(img: ImageView, t: TextView, h: Int) = LinearLayout(this@MainActivity).apply {
            orientation = LinearLayout.VERTICAL; addView(img, lp(h = h)); addView(t, lp(topo = 4))
        }
        private fun legendas() {
            tIni.text = "Início: ${"%.2f s".format(c.ini).replace('.', ',')}"
            tFim.text = "Fim: ${"%.2f s".format(c.fim).replace('.', ',')}  (${"%.2f s".format(c.fim - c.ini).replace('.', ',')})"
        }
        fun miniatura(inicio: Boolean, atraso: Long = 180) {
            val lado = if (inicio) 0 else 1
            pendente[lado]?.let { ui.removeCallbacks(it) }
            val r = Runnable {
                val t = if (inicio) c.ini else c.fim; val img = if (inicio) imgIni else imgFim
                miniaturas.execute {
                    val b = runCatching { mmr.getFrameAtTime((t * 1e6).toLong(), MediaMetadataRetriever.OPTION_CLOSEST) }.getOrNull()
                    val s = b?.let { val k = 360f / max(it.width, it.height); Bitmap.createScaledBitmap(it, (it.width * k).toInt().coerceAtLeast(1), (it.height * k).toInt().coerceAtLeast(1), true) }
                    ui.post { if (s != null) img.setImageBitmap(s) }
                }
            }
            pendente[lado] = r; ui.postDelayed(r, atraso)
        }
        private fun remover() {
            if (Estado.naFila.contains(c.id)) { Toast.makeText(this@MainActivity, "Esse clipe está na fila", Toast.LENGTH_SHORT).show(); return }
            Sessao.clipes.remove(c); lista.removeView(raiz); cartoes.remove(c.id); runCatching { mmr.release() }; atualizar()
        }
        private fun abrir(acao: String) {
            val u = Estado.resultado[c.id] ?: return
            val i = if (acao == Intent.ACTION_SEND)
                Intent.createChooser(Intent(Intent.ACTION_SEND).setType("video/mp4").putExtra(Intent.EXTRA_STREAM, u)
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), "Mandar o vídeo para…")
            else Intent(Intent.ACTION_VIEW).setDataAndType(u, "video/mp4").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            runCatching { startActivity(i) }.onFailure { Toast.makeText(this@MainActivity, "Nenhum app para abrir", Toast.LENGTH_SHORT).show() }
        }
        fun atualizar() {
            val rodandoEste = Estado.atual == c.id
            val naFila = Estado.naFila.contains(c.id)
            val err = Estado.erro[c.id]; val ok = Estado.resultado[c.id]
            barra.visibility = if (rodandoEste) View.VISIBLE else View.GONE
            if (rodandoEste) barra.progress = (Estado.progresso * 1000).toInt()
            status.setTextColor(if (err != null && !naFila) VERMELHO else CINZA)
            status.text = when {
                rodandoEste -> if (Estado.progresso < 0.5f) "Lendo os quadros… ${(Estado.progresso * 100).toInt()}%" else "Montando o reverso… ${(Estado.progresso * 100).toInt()}%"
                naFila -> "Na fila…"
                err != null -> "Deu erro: $err"
                ok != null -> "Pronto! Salvo na galeria em Filmes/Reverso."
                else -> "Arrasta as barras pra marcar o lance."
            }
            acoes.visibility = if (ok != null && !rodandoEste) View.VISIBLE else View.GONE
            sIni.isEnabled = !naFila; sFim.isEnabled = !naFila
        }
    }

    private fun criarCartao(c: Clipe) {
        val k = Cartao(c); cartoes[c.id] = k
        lista.addView(k.raiz, lp(topo = 12))
    }

    private fun atualizar() {
        cartoes.values.forEach { it.atualizar() }
        val n = Sessao.clipes.size; val prontos = Sessao.clipes.count { Estado.resultado.containsKey(it.id) }
        resumo.text = if (n == 0) "Nenhum clipe ainda." else "$n clipe(s)" + (if (prontos > 0) " · $prontos pronto(s)" else "")
        botaoTodos.isEnabled = n > 0 && !Estado.rodando
        botaoTodos.alpha = if (botaoTodos.isEnabled) 1f else 0.45f
        botaoTodos.text = if (Estado.rodando) "Fazendo em segundo plano…" else "Fazer reverso de todos"
        botaoCancelar.visibility = if (Estado.rodando) View.VISIBLE else View.GONE
    }

    // ---------------------------------------------------------------- iniciar
    private fun comecar() {
        if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED &&
            android.os.Build.VERSION.SDK_INT >= 33) pedirNotif.launch(Manifest.permission.POST_NOTIFICATIONS)
        else iniciar()
    }

    private fun iniciar() {
        if (Estado.rodando || Sessao.clipes.isEmpty()) return
        val fila = JSONArray()
        Sessao.clipes.forEach { c ->
            Estado.resultado.remove(c.id); Estado.erro.remove(c.id)
            fila.put(Trabalho(c.id, c.uri, c.nome, c.ini, c.fim, c.estilo).json())
        }
        Sessao.clipes.forEach { Estado.naFila.add(it.id) }
        startForegroundService(Intent(this, ServicoReverso::class.java)
            .putExtra(ServicoReverso.EXTRA_FILA, fila.toString())
            .putExtra(ServicoReverso.EXTRA_AJUSTES, aj.json().toString()))
        Toast.makeText(this, "Pode sair do app: o reverso continua e avisa quando acabar.", Toast.LENGTH_LONG).show()
        atualizar()
    }
}
