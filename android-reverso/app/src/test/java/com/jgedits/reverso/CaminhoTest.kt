package com.jgedits.reverso

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class CaminhoTest {
    private val a = Ajustes(dur = 1f, viradas = 3, vel = 1f, zoom = 7, fps = 30)

    @Test fun pingpong() {
        val c = Motor.caminho(Estilo.PINGPONG, 0.8f, a)
        assertEquals(30, c.pos.size)
        assertEquals(3, c.viradas.size)
        assertEquals(0f, c.pos.first(), 1e-4f)
        assertTrue(c.pos.max() <= 0.8f + 1e-4f)
        assertTrue(c.zoom.max() > 1.05f)
    }

    @Test fun soVolta() {
        val c = Motor.caminho(Estilo.VOLTA, 1.5f, a)
        assertEquals(45, c.pos.size)
        assertEquals(1.5f, c.pos.first(), 1e-4f); assertEquals(0f, c.pos.last(), 1e-4f)
        for (i in 1 until c.pos.size) assertTrue(c.pos[i] < c.pos[i - 1])
        assertEquals(0, c.viradas.size)
    }

    @Test fun vaiEVolta() {
        val c = Motor.caminho(Estilo.VAIEVOLTA, 1.5f, a)
        assertEquals(89, c.pos.size)
        assertEquals(1, c.viradas.size)
        assertEquals(1.5f, c.pos[c.viradas[0]], 1e-4f)
    }

    @Test fun bumerangue() {
        val c = Motor.caminho(Estilo.BUMERANGUE, 1f, a)
        assertEquals(3, c.viradas.size)
        assertEquals(0f, c.pos.last(), 1e-4f)
    }
}
