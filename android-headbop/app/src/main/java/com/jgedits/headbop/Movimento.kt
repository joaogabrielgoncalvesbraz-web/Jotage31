package com.jgedits.headbop

import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.floor
import kotlin.math.sin

enum class Estilo(val nome: String) { BALANCO("Balanço"), ACENO("Aceno"), PULO("Pulo"), DOIDAO("Doidão") }
enum class Formato(val nome: String) { VERTICAL("Vertical 9:16"), ORIGINAL("Original") }

data class Ajustes(
    val estilo: Estilo = Estilo.BALANCO,
    val bpm: Float = 100f,
    val forca: Float = 1f,        // 0.5 a 2
    val dur: Float = 8f,          // segundos de video
    val formato: Formato = Formato.VERTICAL,
    val zoomBatida: Boolean = true,
    val fps: Int = 30,
)

/** Pose da cabeca num instante: angulo (graus), descida (em alturas de rosto), escala, e zoom do quadro todo. */
data class Pose(val ang: Float, val dy: Float, val esc: Float, val zoom: Float)

object Movimento {
    /** Pancada rapida que volta devagar: 0 no inicio da batida, pico logo depois, some antes da proxima. */
    fun pancada(p: Float): Float {
        val v = exp(-p * 5f) * (1f - exp(-p * 40f))
        return v / 0.68f
    }

    fun pose(t: Float, a: Ajustes): Pose {
        val b = t * a.bpm / 60f
        val n = floor(b).toInt()
        val p = b - n
        val h = pancada(p)
        val f = a.forca
        val lado = if (n % 2 == 0) -1f else 1f
        val zoom = if (a.zoomBatida) 1f + 0.035f * h else 1f
        return when (a.estilo) {
            Estilo.BALANCO -> Pose(9f * f * sin(PI.toFloat() * b), 0.02f * f * h, 1f, zoom)
            Estilo.ACENO -> Pose(3f * f * lado * h, 0.12f * f * h, 1f - 0.03f * h, zoom)
            Estilo.PULO -> Pose(2f * f * lado * h, -0.25f * f * h, 1f + 0.04f * f * h, zoom)
            Estilo.DOIDAO -> Pose(13f * f * sin(PI.toFloat() * b), 0.09f * f * h, 1f + 0.05f * f * h, if (a.zoomBatida) 1f + 0.06f * h else 1f)
        }
    }
}
