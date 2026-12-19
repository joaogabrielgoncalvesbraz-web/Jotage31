package com.jgedits.reverso

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.net.Uri
import android.os.IBinder
import android.os.PowerManager
import android.os.SystemClock
import org.json.JSONArray
import org.json.JSONObject

/** Um clipe na fila. */
data class Trabalho(val id: Long, val uri: Uri, val nome: String, val ini: Float, val fim: Float, val estilo: Estilo?) {
    fun json(): JSONObject = JSONObject().put("id", id).put("uri", uri.toString()).put("nome", nome)
        .put("ini", ini.toDouble()).put("fim", fim.toDouble()).put("estilo", estilo?.name ?: "")
    companion object {
        fun de(j: JSONObject) = Trabalho(
            j.getLong("id"), Uri.parse(j.getString("uri")), j.getString("nome"),
            j.getDouble("ini").toFloat(), j.getDouble("fim").toFloat(),
            j.optString("estilo").takeIf { it.isNotEmpty() }?.let { Estilo.valueOf(it) }
        )
    }
}

/** Estado compartilhado entre o servico e a tela (mesmo processo). */
object Estado {
    @Volatile var rodando = false
    @Volatile var atual: Long = -1
    @Volatile var progresso = 0f
    @Volatile var cancelar = false
    val resultado = java.util.concurrent.ConcurrentHashMap<Long, Uri>()
    val erro = java.util.concurrent.ConcurrentHashMap<Long, String>()
    val naFila = java.util.concurrent.ConcurrentHashMap.newKeySet<Long>()
}

/**
 * Faz os reversos em segundo plano (servico em primeiro plano com notificacao),
 * entao o app pode ser minimizado ou a tela desligada.
 */
class ServicoReverso : Service() {

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACAO_CANCELAR) {
            Estado.cancelar = true
            if (!Estado.rodando) stopSelf()
            return START_NOT_STICKY
        }
        // startForegroundService exige startForeground logo, em todo pedido
        criarCanal(this)
        startForeground(NOTIF_PROGRESSO, notificacao("Preparando…", 0, 1, 0f),
            ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC)
        if (Estado.rodando) return START_NOT_STICKY
        val lista = intent?.getStringExtra(EXTRA_FILA)?.let { JSONArray(it) }
        val ajustes = Ajustes.de(JSONObject(intent?.getStringExtra(EXTRA_AJUSTES) ?: "{}"))
        val fila = lista?.let { l -> (0 until l.length()).map { Trabalho.de(l.getJSONObject(it)) } }.orEmpty()
        if (fila.isEmpty()) { stopForeground(STOP_FOREGROUND_REMOVE); stopSelf(); return START_NOT_STICKY }
        Estado.rodando = true; Estado.cancelar = false
        Estado.naFila.clear(); fila.forEach { Estado.naFila.add(it.id) }

        val trava = (getSystemService(Context.POWER_SERVICE) as PowerManager)
            .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "reverso:processando").apply { acquire(60 * 60 * 1000L) }

        Thread {
            var ok = 0
            val nm = getSystemService(NotificationManager::class.java)
            for ((k, t) in fila.withIndex()) {
                if (Estado.cancelar) break
                Estado.atual = t.id; Estado.progresso = 0f; Estado.erro.remove(t.id)
                var ultimo = 0L
                try {
                    val a = if (t.estilo != null) ajustes.copy(estilo = t.estilo) else ajustes
                    val uri = Motor.processar(this, t.uri, t.nome, t.ini, t.fim, a, { p ->
                        Estado.progresso = p
                        val agora = SystemClock.elapsedRealtime()
                        if (agora - ultimo > 700) {
                            ultimo = agora
                            nm.notify(NOTIF_PROGRESSO, notificacao(t.nome, k, fila.size, p))
                        }
                    }, { Estado.cancelar })
                    Estado.resultado[t.id] = uri; ok++
                } catch (e: Motor.Cancelado) {
                    break
                } catch (e: Throwable) {
                    Estado.erro[t.id] = e.message ?: e.javaClass.simpleName
                }
                Estado.naFila.remove(t.id)
            }
            Estado.naFila.clear(); Estado.atual = -1; Estado.rodando = false
            if (trava.isHeld) trava.release()
            stopForeground(STOP_FOREGROUND_REMOVE)
            val texto = when {
                Estado.cancelar -> "Cancelado. $ok vídeo(s) salvos."
                ok == fila.size -> if (ok == 1) "1 vídeo salvo na galeria (Filmes/Reverso)" else "$ok vídeos salvos na galeria (Filmes/Reverso)"
                else -> "$ok de ${fila.size} salvos. Abra o app para ver o erro."
            }
            nm.notify(NOTIF_PRONTO, Notification.Builder(this, CANAL_PRONTO)
                .setSmallIcon(R.drawable.ic_notif).setContentTitle("Reverso pronto")
                .setContentText(texto).setContentIntent(abrirApp()).setAutoCancel(true).build())
            stopSelf()
        }.start()
        return START_NOT_STICKY
    }

    private fun abrirApp(): PendingIntent = PendingIntent.getActivity(
        this, 0, Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

    private fun notificacao(nome: String, k: Int, total: Int, p: Float): Notification {
        val cancelar = PendingIntent.getService(this, 1,
            Intent(this, ServicoReverso::class.java).setAction(ACAO_CANCELAR), PendingIntent.FLAG_IMMUTABLE)
        return Notification.Builder(this, CANAL)
            .setSmallIcon(R.drawable.ic_notif)
            .setContentTitle("Fazendo reverso ${k + 1} de $total")
            .setContentText(nome)
            .setProgress(1000, (p * 1000).toInt(), false)
            .setOngoing(true).setOnlyAlertOnce(true)
            .setContentIntent(abrirApp())
            .addAction(Notification.Action.Builder(null, "Cancelar", cancelar).build())
            .build()
    }

    companion object {
        const val CANAL = "reverso"
        const val CANAL_PRONTO = "reverso_pronto"
        const val NOTIF_PROGRESSO = 1
        const val NOTIF_PRONTO = 2
        const val EXTRA_FILA = "fila"
        const val EXTRA_AJUSTES = "ajustes"
        const val ACAO_CANCELAR = "cancelar"

        fun criarCanal(ctx: Context) {
            ctx.getSystemService(NotificationManager::class.java).createNotificationChannel(
                NotificationChannel(CANAL, "Progresso do reverso", NotificationManager.IMPORTANCE_LOW))
            ctx.getSystemService(NotificationManager::class.java).createNotificationChannel(
                NotificationChannel(CANAL_PRONTO, "Reverso pronto", NotificationManager.IMPORTANCE_DEFAULT))
        }
    }
}
