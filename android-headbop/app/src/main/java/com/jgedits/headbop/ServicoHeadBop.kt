package com.jgedits.headbop

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.Paint
import android.net.Uri
import android.os.IBinder
import android.os.PowerManager
import android.os.SystemClock
import java.io.File

/** Estado compartilhado entre a tela e o servico (mesmo processo). */
object Estado {
    @Volatile var cena: Cena? = null
    @Volatile var nomeFoto: String = "foto"
    @Volatile var rodando = false
    @Volatile var progresso = 0f
    @Volatile var cancelar = false
    @Volatile var resultado: Uri? = null
    @Volatile var erro: String? = null
}

/** Gera o video em segundo plano, com notificacao de progresso. */
class ServicoHeadBop : Service() {
    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACAO_CANCELAR) {
            Estado.cancelar = true
            if (!Estado.rodando) stopSelf()
            return START_NOT_STICKY
        }
        criarCanais(this)
        startForeground(NOTIF_PROGRESSO, notificacao(0f), ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC)
        val cena = Estado.cena
        if (Estado.rodando) return START_NOT_STICKY
        if (cena == null) { stopForeground(STOP_FOREGROUND_REMOVE); stopSelf(); return START_NOT_STICKY }
        val a = ajustesDe(org.json.JSONObject(intent?.getStringExtra(EXTRA_AJUSTES) ?: "{}"))

        Estado.rodando = true; Estado.cancelar = false; Estado.progresso = 0f; Estado.erro = null; Estado.resultado = null
        val trava = (getSystemService(Context.POWER_SERVICE) as PowerManager)
            .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "headbop:gerando").apply { acquire(30 * 60 * 1000L) }
        Thread {
            val nm = getSystemService(NotificationManager::class.java)
            var texto: String
            try {
                val (W, H) = Render.tamanhoSaida(cena, a)
                val n = (a.dur * a.fps).toInt().coerceAtLeast(1)
                val arq = File(cacheDir, "headbop_${System.nanoTime()}.mp4")
                val pintura = Paint(Paint.FILTER_BITMAP_FLAG or Paint.ANTI_ALIAS_FLAG)
                var ultimo = 0L
                Codificador.gravar(arq, W, H, a.fps, n, { c, i, w, h -> Render.desenhar(c, cena, i.toFloat() / a.fps, a, w, h, pintura) }, { p ->
                    Estado.progresso = p
                    val agora = SystemClock.elapsedRealtime()
                    if (agora - ultimo > 700) { ultimo = agora; nm.notify(NOTIF_PROGRESSO, notificacao(p)) }
                }, { Estado.cancelar })
                val base = Estado.nomeFoto.substringBeforeLast('.').ifBlank { "foto" }
                Estado.resultado = Codificador.salvarNaGaleria(this, arq,
                    "${base}_headbop_${a.estilo.name.lowercase()}_${a.bpm.toInt()}bpm.mp4", "HeadBop")
                arq.delete()
                texto = "Vídeo salvo na galeria (Filmes/HeadBop)"
            } catch (e: Cancelado) {
                texto = "Cancelado."
            } catch (e: Throwable) {
                Estado.erro = e.message ?: e.javaClass.simpleName
                texto = "Deu erro. Abra o app para ver."
            }
            Estado.rodando = false
            if (trava.isHeld) trava.release()
            stopForeground(STOP_FOREGROUND_REMOVE)
            nm.notify(NOTIF_PRONTO, Notification.Builder(this, CANAL_PRONTO)
                .setSmallIcon(R.drawable.ic_notif).setContentTitle("HeadBop")
                .setContentText(texto).setContentIntent(abrirApp()).setAutoCancel(true).build())
            stopSelf()
        }.start()
        return START_NOT_STICKY
    }

    private fun abrirApp(): PendingIntent = PendingIntent.getActivity(
        this, 0, Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

    private fun notificacao(p: Float): Notification {
        val cancelar = PendingIntent.getService(this, 1,
            Intent(this, ServicoHeadBop::class.java).setAction(ACAO_CANCELAR), PendingIntent.FLAG_IMMUTABLE)
        return Notification.Builder(this, CANAL)
            .setSmallIcon(R.drawable.ic_notif).setContentTitle("Gerando o headbop…")
            .setProgress(1000, (p * 1000).toInt(), false)
            .setOngoing(true).setOnlyAlertOnce(true).setContentIntent(abrirApp())
            .addAction(Notification.Action.Builder(null, "Cancelar", cancelar).build())
            .build()
    }

    companion object {
        const val CANAL = "headbop"
        const val CANAL_PRONTO = "headbop_pronto"
        const val NOTIF_PROGRESSO = 1
        const val NOTIF_PRONTO = 2
        const val EXTRA_AJUSTES = "ajustes"
        const val ACAO_CANCELAR = "cancelar"

        fun criarCanais(ctx: Context) {
            val nm = ctx.getSystemService(NotificationManager::class.java)
            nm.createNotificationChannel(NotificationChannel(CANAL, "Progresso", NotificationManager.IMPORTANCE_LOW))
            nm.createNotificationChannel(NotificationChannel(CANAL_PRONTO, "Vídeo pronto", NotificationManager.IMPORTANCE_DEFAULT))
        }
    }
}
