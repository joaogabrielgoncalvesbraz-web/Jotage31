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

class ImpactoTest {
    @Test fun semImpactoQuandoDesligado() {
        assertTrue(!Movimento.impacto(0.05f, Ajustes(impacto = 0f)).ativo)
    }

    @Test fun impactoForteLogoDepoisDaBatida() {
        val i = Movimento.impacto(0.04f, Ajustes(bpm = 100f, impacto = 1f))
        assertTrue(i.zoom > 1.09f); assertTrue(i.rgb > 0.01f); assertTrue(i.brilho > 0.15f)
        val fim = Movimento.impacto(0.58f, Ajustes(bpm = 100f, impacto = 1f))   // perto da proxima batida
        assertTrue(fim.zoom < 1.01f)
    }

    @Test fun aCadaDuasBatidas() {
        val a = Ajustes(bpm = 60f, impacto = 1f, cadaImpacto = 2)   // batida a cada 1 s
        assertTrue(Movimento.impacto(0.05f, a).ativo)     // batida 0: tem
        assertTrue(!Movimento.impacto(1.05f, a).ativo)    // batida 1: nao tem
        assertTrue(Movimento.impacto(2.05f, a).ativo)     // batida 2: tem
    }
}
