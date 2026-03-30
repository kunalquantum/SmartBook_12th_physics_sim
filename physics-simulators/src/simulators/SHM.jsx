import React, { useState, useEffect, useRef, useCallback } from 'react'
import SimShell, { Slider, Formula, Readout, Toggle } from '../components/SimShell'

const W = 560, H = 340, CX = W / 2, CY = H / 2
const COLOR = '#b39ddb'

export default function SHM() {
  const canvasRef = useRef(null)
  const animRef   = useRef(null)
  const tRef      = useRef(0)
  const lastRef   = useRef(null)

  const [A, setA]       = useState(80)
  const [T, setT]       = useState(3)
  const [phi, setPhi]   = useState(0)
  const [running, setRunning] = useState(true)
  const [showKE, setShowKE]   = useState(true)
  const [showPE, setShowPE]   = useState(true)

  const draw = useCallback(() => {
    const cv = canvasRef.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    ctx.clearRect(0, 0, W, H)

    const t  = tRef.current
    const ω  = (2 * Math.PI) / T
    const x  = A * Math.sin(ω * t + phi)
    const v  = A * ω * Math.cos(ω * t + phi)
    const a  = -A * ω * ω * Math.sin(ω * t + phi)

    // ── track (horizontal) ──────────────────────────────
    const trackY = 80
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'
    ctx.lineWidth = 2
    ctx.beginPath(); ctx.moveTo(60, trackY); ctx.lineTo(W - 60, trackY); ctx.stroke()

    // equilibrium tick
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])
    ctx.beginPath(); ctx.moveTo(CX, trackY - 18); ctx.lineTo(CX, trackY + 18); ctx.stroke()
    ctx.setLineDash([])

    // spring
    const sx = CX + x
    const springSegs = 18
    ctx.strokeStyle = '#6f7bff'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(60, trackY)
    for (let i = 0; i <= springSegs; i++) {
      const fx = 60 + (sx - 60) * (i / springSegs)
      const fy = trackY + (i % 2 === 0 ? 0 : (x > 0 ? -8 : 8)) * Math.sin(i * Math.PI / 2)
      i === 0 ? ctx.moveTo(fx, fy) : ctx.lineTo(fx, fy)
    }
    ctx.stroke()

    // mass
    ctx.beginPath()
    ctx.arc(sx, trackY, 16, 0, 2 * Math.PI)
    ctx.fillStyle = COLOR
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'
    ctx.lineWidth = 1
    ctx.stroke()

    // velocity arrow
    if (Math.abs(v) > 1) {
      const vScale = 0.4
      ctx.strokeStyle = '#00c9a7'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(sx, trackY - 22)
      ctx.lineTo(sx + v * vScale, trackY - 22)
      ctx.stroke()
      // arrowhead
      const dir = v > 0 ? 1 : -1
      ctx.fillStyle = '#00c9a7'
      ctx.beginPath()
      ctx.moveTo(sx + v * vScale, trackY - 22)
      ctx.lineTo(sx + v * vScale - dir * 6, trackY - 26)
      ctx.lineTo(sx + v * vScale - dir * 6, trackY - 18)
      ctx.closePath(); ctx.fill()
    }

    // displacement label
    ctx.fillStyle = 'rgba(179,157,219,0.7)'
    ctx.font = '11px DM Mono'
    ctx.textAlign = 'center'
    ctx.fillText(`x = ${x.toFixed(1)} px`, sx, trackY + 36)

    // ── graphs ──────────────────────────────────────────
    const GY = 185, GH = 130, GX0 = 40, GXW = W - 80
    const historyLen = 400
    if (!draw._history) draw._history = []
    draw._history.push({ t, x, v: v / (A * ω || 1), a: a / (A * ω * ω || 1), ke: 0.5 * v * v, pe: 0.5 * ω * ω * x * x })
    if (draw._history.length > historyLen) draw._history.shift()

    // grid
    ctx.strokeStyle = 'rgba(255,255,255,0.05)'
    ctx.lineWidth = 1
    for (let gy of [GY, GY + GH / 2, GY + GH]) {
      ctx.beginPath(); ctx.moveTo(GX0, gy); ctx.lineTo(GX0 + GXW, gy); ctx.stroke()
    }

    // axis
    ctx.strokeStyle = 'rgba(255,255,255,0.15)'
    ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(GX0, GY + GH / 2); ctx.lineTo(GX0 + GXW, GY + GH / 2); ctx.stroke()

    const plotWave = (key, color, scale) => {
      ctx.strokeStyle = color
      ctx.lineWidth = 1.5
      ctx.beginPath()
      draw._history.forEach((pt, i) => {
        const px = GX0 + (i / historyLen) * GXW
        const py = GY + GH / 2 - pt[key] * scale * (GH / 2) * 0.88
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
      })
      ctx.stroke()
    }

    plotWave('x', COLOR,   1 / A)
    plotWave('v', '#00c9a7', 1)
    plotWave('a', '#ff7043', 1)

    // Energy bars
    const maxE = 0.5 * Math.pow(A * ω, 2)
    const ke = 0.5 * v * v
    const pe = 0.5 * ω * ω * x * x
    const barX = W - 55, barH = 110, barY0 = 160

    ctx.fillStyle = 'rgba(255,255,255,0.05)'
    ctx.fillRect(barX - 12, barY0, 24, barH)
    if (showKE) {
      ctx.fillStyle = '#00c9a7'
      const kh = maxE > 0 ? (ke / maxE) * barH : 0
      ctx.fillRect(barX - 12, barY0 + barH - kh, 24, kh)
    }
    if (showPE) {
      ctx.fillStyle = 'rgba(255,112,67,0.5)'
      const ph = maxE > 0 ? (pe / maxE) * barH : 0
      ctx.fillRect(barX - 8, barY0 + barH - ph, 16, ph)
    }
    ctx.font = '9px DM Mono'
    ctx.fillStyle = 'rgba(255,255,255,0.3)'
    ctx.textAlign = 'center'
    ctx.fillText('E', barX, barY0 + barH + 12)

    // legend
    ;[['x', COLOR], ['v', '#00c9a7'], ['a', '#ff7043']].forEach(([l, c], i) => {
      ctx.fillStyle = c; ctx.fillRect(GX0 + i * 55, H - 14, 14, 3)
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.font = '10px DM Mono'; ctx.textAlign = 'left'
      ctx.fillText(l, GX0 + 18 + i * 55, H - 10)
    })
  }, [A, T, phi, showKE, showPE])

  draw._history = draw._history || []

  useEffect(() => {
    const loop = (ts) => {
      if (lastRef.current !== null && running) {
        tRef.current += (ts - lastRef.current) / 1000
      }
      lastRef.current = ts
      draw()
      animRef.current = requestAnimationFrame(loop)
    }
    animRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(animRef.current)
  }, [draw, running])

  const ω  = (2 * Math.PI) / T
  const xNow = A * Math.sin(ω * tRef.current + phi)
  const vNow = A * ω * Math.cos(ω * tRef.current + phi)

  return (
    <SimShell
      title="SHM Visualizer"
      desc="Displacement, velocity, acceleration & energy in simple harmonic motion"
      color={COLOR}
      canvas={<canvas ref={canvasRef} width={W} height={H} style={{ maxWidth: '100%', borderRadius: 8 }} />}
      controls={<>
        <Slider label="Amplitude A" value={A} min={20} max={120} unit=" px" onChange={v => { setA(v); draw._history = [] }} color={COLOR} />
        <Slider label="Period T" value={T} min={1} max={8} step={0.1} unit=" s" onChange={v => { setT(v); draw._history = [] }} color={COLOR} />
        <Slider label="Phase φ" value={phi} min={0} max={6.28} step={0.05} unit=" rad" onChange={v => setPhi(v)} color={COLOR} />
        <Toggle label={running ? '⏸ Pause' : '▶ Play'} active={running} onClick={() => setRunning(r => !r)} color={COLOR} />
        <Toggle label="Show KE" active={showKE} onClick={() => setShowKE(s => !s)} color="#00c9a7" />
        <Toggle label="Show PE" active={showPE} onClick={() => setShowPE(s => !s)} color="#ff7043" />
        <div style={{ borderTop: '1px solid var(--bd-subtle)', paddingTop: 10 }}>
          <Readout label="x" value={xNow} unit="px" color={COLOR} />
          <Readout label="v" value={vNow} unit="px/s" color="#00c9a7" />
          <Readout label="ω" value={ω} unit="rad/s" />
        </div>
      </>}
      formulas={<>
        <Formula>x = A·sin(ωt + φ)</Formula>
        <Formula>v = Aω·cos(ωt + φ)</Formula>
        <Formula>a = −ω²x</Formula>
        <Formula>T = 2π/ω = 2π√(m/k)</Formula>
        <Formula>E = ½mω²A² = const</Formula>
      </>}
    />
  )
}
