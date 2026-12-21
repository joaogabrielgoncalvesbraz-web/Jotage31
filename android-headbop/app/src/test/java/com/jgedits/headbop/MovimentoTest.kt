package com.jgedits.headbop

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.math.abs

class MovimentoTest {
    @Test fun pancadaComecaZeroEPicaPerto() {
        assertEquals(0f, Movimento.pancada(0f), 1e-4f)
        val pico = (1..100).map { Movimento.pancada(it / 100f) }.max()
        assertEquals(1f, pico, 0.03f)
        assertTrue(Movimento.pancada(0.95f) < 0.05f)
    }

    @Test fun balancoTrocaDeLadoACadaBatida() {
        val a = Ajustes(estilo = Estilo.BALANCO, bpm = 120f)   // batida a cada 0,5 s
        assertTrue(Movimento.pose(0.25f, a).ang > 8f)          // meio da 1a batida: inclinado pra um lado
        assertTrue(Movimento.pose(0.75f, a).ang < -8f)         // meio da 2a: pro outro
        assertEquals(0f, Movimento.pose(0.5f, a).ang, 0.5f)    // na batida: passa pelo meio
    }

    @Test fun acenoDesceNaBatida() {
        val a = Ajustes(estilo = Estilo.ACENO, bpm = 100f)
        val t = 60f / 100f
        assertTrue(Movimento.pose(t + 0.04f, a).dy > 0.08f)    // logo depois da batida desce
        assertTrue(abs(Movimento.pose(t + 0.55f, a).dy) < 0.01f) // antes da proxima ja voltou
    }

    @Test fun puloSobe() {
        val a = Ajustes(estilo = Estilo.PULO, bpm = 100f)
        assertTrue(Movimento.pose(0.04f, a).dy < -0.15f)
    }
}
