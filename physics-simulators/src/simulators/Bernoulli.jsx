import React, { useRef, useEffect, useCallback, useState } from 'react'
import SimShell, { Slider, Formula, Readout } from '../components/SimShell'

const W = 560, H = 320
const COLOR = '#00c9a7'

export default function Bernoulli() {
  const cvRef   = useRef(null)
  const animRef = useRef(null)
  const tRef    = useRef(0)

  const [A1, setA1] = useState(60)    // pipe cross-section height px (wide end)
  const [A2, setA2] = useState(25)    // narrow end
  const [P1, setP1] = useState(150)   // input pressure (kPa)
  const [rho] = useState(1000)        // water density kg/m³

  // Physics (scaled)
  const v1 = 2.0  // m/s (reference)
  const v2 = v1 * (A1 / A2)
  const P2 = P1 - 0.5 * rho * (v2*v2 - v1*v1) / 1000  // kPa

  const draw = useCallback(() => {
    const cv = cvRef.current; if (!cv) return
    const ctx = cv.getContext('2d')
    ctx.clearRect(0, 0, W, H)
    tRef.current += 0.04

    const CY = H / 2
    const pipeY1_top = CY - A1/2, pipeY1_bot = CY + A1/2
    const pipeY2_top = CY - A2/2, pipeY2_bot = CY + A2/2

    const transStart = 170, transEnd = 290
    const pipeEnd = W - 40

    // Draw pipe walls
    const wallPath = (top) => {
      const sign = top ? -1 : 1
      const y1 = top ? pipeY1_top : pipeY1_bot
      const y2 = top ? pipeY2_top : pipeY2_bot
      ctx.beginPath()
      ctx.moveTo(30, y1)
      ctx.lineTo(transStart, y1)
      ctx.lineTo(transEnd, y2)
      ctx.lineTo(pipeEnd, y2)
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2; ctx.stroke()
    }
    wallPath(true); wallPath(false)

    // End caps
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.5
    ctx.beginPath(); ctx.moveTo(30, pipeY1_top); ctx.lineTo(30, pipeY1_bot); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(pipeEnd, pipeY2_top); ctx.lineTo(pipeEnd, pipeY2_bot); ctx.stroke()

    // Fluid fill
    const fillPath = () => {
      ctx.beginPath()
      ctx.moveTo(30, pipeY1_top)
      ctx.lineTo(transStart, pipeY1_top)
      ctx.lineTo(transEnd, pipeY2_top)
      ctx.lineTo(pipeEnd, pipeY2_top)
      ctx.lineTo(pipeEnd, pipeY2_bot)
      ctx.lineTo(transEnd, pipeY2_bot)
      ctx.lineTo(transStart, pipeY1_bot)
      ctx.lineTo(30, pipeY1_bot)
      ctx.closePath()
    }
    fillPath()
    ctx.fillStyle = COLOR + '18'; ctx.fill()

    // Flow particles
    const numParticles = 12
    for (let i = 0; i < numParticles; i++) {
      const phase = (tRef.current * 0.6 + i / numParticles) % 1
      let px, py, size
      if (phase < 0.35) {
        px = 30 + phase / 0.35 * (transStart - 30)
        const t = phase / 0.35
        py = CY + (Math.sin(i * 2.1) * (A1/2 - 8)) * (1 - t * 0.1)
        size = 4
      } else if (phase < 0.55) {
        const t = (phase - 0.35) / 0.2
        px = transStart + t * (transEnd - transStart)
        const w = A1/2 + (A2/2 - A1/2) * t
        py = CY + (Math.sin(i * 2.1) * 0.7) * (w - 6)
        size = 4 - t * 1.5
      } else {
        px = transEnd + (phase - 0.55) / 0.45 * (pipeEnd - transEnd)
        py = CY + (Math.sin(i * 2.1) * (A2/2 - 5))
        size = 2.5
      }
      const speed_factor = phase > 0.55 ? 1 : 0.4
      ctx.beginPath(); ctx.arc(px, py, Math.max(1.5, size), 0, 2*Math.PI)
      ctx.fillStyle = COLOR + (phase > 0.55 ? 'ee' : '88'); ctx.fill()
    }

    // Pressure columns (manometers)
    const drawManometer = (x, pipeTopY, pressure, maxP, label) => {
      const colH = 80
      const filled = Math.max(4, (pressure / maxP) * colH)
      const colX = x - 6, colY = pipeTopY - colH - 16, colW = 12
      ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 1
      ctx.strokeRect(colX, colY, colW, colH)
      ctx.fillStyle = '#29b6f6' + '44'; ctx.fillRect(colX, colY, colW, colH)
      ctx.fillStyle = '#29b6f6cc'; ctx.fillRect(colX, colY + colH - filled, colW, filled)
      ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(x, pipeTopY); ctx.lineTo(x, colY + colH); ctx.stroke()
      ctx.fillStyle = '#29b6f6'; ctx.font = '10px DM Mono'; ctx.textAlign = 'center'
      ctx.fillText(`${pressure.toFixed(0)} kPa`, x, colY - 6)
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.font = '9px DM Mono'
      ctx.fillText(label, x, colY - 18)
    }

    drawManometer(100, pipeY1_top, P1, 250, 'P₁')
    drawManometer(380, pipeY2_top, Math.max(0, P2), 250, 'P₂')

    // Velocity arrows
    const arrowLen1 = v1 * 10, arrowLen2 = v2 * 10
    ;[[-15, 5, 15]].forEach(offsets => {
      offsets.forEach(dy => {
        ctx.strokeStyle = '#ffd54f88'; ctx.lineWidth = 1.2
        ctx.beginPath(); ctx.moveTo(50, CY + dy); ctx.lineTo(50 + arrowLen1, CY + dy); ctx.stroke()
      })
    })
    ;[[-8, 0, 8]].forEach(offsets => {
      offsets.forEach(dy => {
        ctx.strokeStyle = '#ffd54fee'; ctx.lineWidth = 1.5
        ctx.beginPath(); ctx.moveTo(320, CY + dy); ctx.lineTo(320 + arrowLen2, CY + dy); ctx.stroke()
      })
    })

    ctx.fillStyle = '#ffd54f'; ctx.font = '10px DM Mono'; ctx.textAlign = 'center'
    ctx.fillText(`v₁=${v1.toFixed(1)} m/s`, 90, CY + A1/2 + 18)
    ctx.fillText(`v₂=${v2.toFixed(1)} m/s`, 380, CY + A2/2 + 18)

    // Bernoulli constant label
    const BE1 = P1 * 1000 + 0.5 * rho * v1 * v1
    const BE2 = Math.max(0, P2) * 1000 + 0.5 * rho * v2 * v2
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.font = '10px DM Mono'; ctx.textAlign = 'center'
    ctx.fillText(`P + ½ρv² = ${(BE1/1000).toFixed(1)} kPa  ≈  ${(BE2/1000).toFixed(1)} kPa`, W/2, H - 12)

  }, [A1, A2, P1, rho, v1, v2, P2])

  useEffect(() => {
    const loop = () => { draw(); animRef.current = requestAnimationFrame(loop) }
    animRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(animRef.current)
  }, [draw])

  return (
    <SimShell
      title="Bernoulli's Theorem"
      desc="Pressure–velocity trade-off in flowing fluid — venturimeter principle"
      color={COLOR}
      canvas={<canvas ref={cvRef} width={W} height={H} style={{ maxWidth: '100%', borderRadius: 8, background: '#0a0a0e' }} />}
      controls={<>
        <Slider label="Wide pipe area A₁" value={A1} min={30} max={90} unit=" px" onChange={setA1} color={COLOR} />
        <Slider label="Narrow pipe area A₂" value={A2} min={10} max={50} unit=" px" onChange={setA2} color={COLOR} />
        <Slider label="Inlet pressure P₁" value={P1} min={50} max={250} unit=" kPa" onChange={setP1} color="#29b6f6" />
        <div style={{ borderTop: '1px solid var(--bd-subtle)', paddingTop: 10 }}>
          <Readout label="v₁" value={v1.toFixed(2)} unit="m/s" color={COLOR} />
          <Readout label="v₂ = v₁A₁/A₂" value={v2.toFixed(2)} unit="m/s" color="#ffd54f" />
          <Readout label="P₂" value={Math.max(0, P2).toFixed(1)} unit="kPa" color="#29b6f6" />
          <Readout label="ΔP" value={(P1 - Math.max(0, P2)).toFixed(1)} unit="kPa" />
          <Readout label="A₁/A₂ ratio" value={(A1/A2).toFixed(2)} />
        </div>
      </>}
      formulas={<>
        <Formula>P + ½ρv² + ρgh = const</Formula>
        <Formula>A₁v₁ = A₂v₂  (continuity)</Formula>
        <Formula>P₁−P₂ = ½ρ(v₂²−v₁²)</Formula>
        <Formula>Venturimeter: v₁=A₂√(2ΔP/ρ(A₁²−A₂²))</Formula>
      </>}
    />
  )
}
