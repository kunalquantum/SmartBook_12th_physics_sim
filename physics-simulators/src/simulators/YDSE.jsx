import React, { useRef, useEffect, useCallback, useState } from 'react'
import SimShell, { Slider, Formula, Readout } from '../components/SimShell'

const W = 560, H = 340
const COLOR = '#29b6f6'

const WAVELENGTH_COLORS = {
  380: '#8b00ff', 430: '#4400ff', 470: '#0066ff',
  510: '#00cc44', 560: '#aaee00', 590: '#ffcc00',
  620: '#ff6600', 680: '#cc0000', 750: '#880000'
}
function wlToColor(wl) {
  const keys = Object.keys(WAVELENGTH_COLORS).map(Number).sort((a,b)=>a-b)
  for (let i = 0; i < keys.length - 1; i++) {
    if (wl >= keys[i] && wl <= keys[i+1]) {
      return WAVELENGTH_COLORS[keys[i]]
    }
  }
  return '#ffffff'
}

export default function YDSE() {
  const cvRef = useRef(null)
  const [lambda, setLambda] = useState(550) // nm
  const [D, setD]           = useState(1.0) // m
  const [d, setD2]          = useState(0.5) // mm
  const [showLabels, setShowLabels] = useState(true)

  const beta = (lambda * 1e-9 * D) / (d * 1e-3) * 1000 // mm → px scale

  const draw = useCallback(() => {
    const cv = cvRef.current; if (!cv) return
    const ctx = cv.getContext('2d')
    ctx.clearRect(0, 0, W, H)

    const fringeColor = wlToColor(lambda)
    const screenX  = W - 60
    const sourceX  = 60
    const slitX    = sourceX + 120
    const S1Y = H/2 - 30, S2Y = H/2 + 30

    // Source beam
    ctx.strokeStyle = fringeColor + '44'
    ctx.lineWidth = 18
    ctx.beginPath(); ctx.moveTo(sourceX, H/2); ctx.lineTo(slitX - 5, H/2); ctx.stroke()

    // Barrier
    ctx.fillStyle = 'rgba(255,255,255,0.12)'
    ctx.fillRect(slitX - 4, 0, 8, S1Y - 12)
    ctx.fillRect(slitX - 4, S1Y + 12, 8, S2Y - S1Y - 24)
    ctx.fillRect(slitX - 4, S2Y + 12, 8, H - S2Y - 12)
    ctx.fillStyle = fringeColor
    ctx.beginPath(); ctx.arc(slitX, S1Y, 5, 0, 2*Math.PI); ctx.fill()
    ctx.beginPath(); ctx.arc(slitX, S2Y, 5, 0, 2*Math.PI); ctx.fill()

    // Fringe pattern on screen
    const screenH = H - 40
    const yScale  = 50 // px per mm fringe

    for (let py = 20; py < H - 20; py++) {
      const yn = (py - H/2)        // pixels from centre
      const ymm = yn / yScale       // mm
      const r1 = Math.sqrt((ymm - (-30/yScale*yScale)) ** 2 + ((screenX - slitX) * 0.5) ** 2)
      const r2 = Math.sqrt((ymm - (30/yScale*yScale)) ** 2 + ((screenX - slitX) * 0.5) ** 2)
      const path_diff = (d * 1e-3 * Math.abs(yn) / yScale * 1e-3) / D
      const phase = (2 * Math.PI * path_diff) / (lambda * 1e-9)
      const intensity = Math.pow(Math.cos(phase / 2), 2)
      ctx.fillStyle = fringeColor + Math.round(intensity * 220).toString(16).padStart(2,'0')
      ctx.fillRect(screenX, py, 12, 1)
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'
    ctx.lineWidth = 1
    ctx.strokeRect(screenX, 20, 12, H - 40)

    // Rays from slits to bright fringes
    const betaPx = (lambda * 1e-9 * D / (d * 1e-3)) / (D / (screenX - slitX)) * yScale
    for (let n = -3; n <= 3; n++) {
      const sy = H/2 + n * betaPx
      if (sy < 20 || sy > H - 20) continue
      const alpha = Math.abs(n) === 0 ? 0.5 : 0.2
      ctx.strokeStyle = fringeColor + Math.round(alpha * 255).toString(16).padStart(2,'0')
      ctx.lineWidth = 0.7
      ctx.setLineDash([3, 3])
      ctx.beginPath(); ctx.moveTo(slitX, S1Y); ctx.lineTo(screenX, sy); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(slitX, S2Y); ctx.lineTo(screenX, sy); ctx.stroke()
      if (showLabels && n >= 0) {
        ctx.setLineDash([])
        ctx.fillStyle = fringeColor + 'aa'
        ctx.font = '9px DM Mono'
        ctx.textAlign = 'left'
        ctx.fillText(n === 0 ? 'n=0' : `n=${n}`, screenX + 16, sy + 3)
      }
    }
    ctx.setLineDash([])

    // Labels
    ctx.font = '11px DM Mono'
    ctx.fillStyle = 'rgba(255,255,255,0.3)'
    ctx.textAlign = 'center'
    if (showLabels) {
      ctx.fillText('S₁', slitX - 16, S1Y + 4)
      ctx.fillText('S₂', slitX - 16, S2Y + 4)
      ctx.fillText(`d = ${d} mm`, slitX, H - 6)
      ctx.fillText(`D = ${D} m`, (slitX + screenX) / 2, H - 6)
    }

    // β readout
    const betaMM = (lambda * 1e-9 * D / (d * 1e-3)) * 1000
    ctx.font = '12px DM Mono'
    ctx.fillStyle = fringeColor
    ctx.textAlign = 'left'
    ctx.fillText(`β = ${betaMM.toFixed(2)} mm`, 20, 22)
    ctx.fillStyle = 'rgba(255,255,255,0.3)'
    ctx.fillText(`λ = ${lambda} nm`, 20, 38)
  }, [lambda, D, d, showLabels])

  useEffect(() => { draw() }, [draw])

  const betaMM = (lambda * 1e-9 * D / (d * 1e-3)) * 1000

  return (
    <SimShell
      title="Young's Double Slit"
      desc="Interference fringe pattern — adjust wavelength, slit separation, screen distance"
      color={COLOR}
      canvas={<canvas ref={cvRef} width={W} height={H} style={{ maxWidth: '100%', borderRadius: 8, background: '#0d0d10' }} />}
      controls={<>
        <Slider label="Wavelength λ" value={lambda} min={380} max={750} unit=" nm" onChange={setLambda} color={wlToColor(lambda)} />
        <Slider label="Slit separation d" value={d} min={0.1} max={2.0} step={0.05} unit=" mm" onChange={setD2} color={COLOR} />
        <Slider label="Screen distance D" value={D} min={0.5} max={3.0} step={0.1} unit=" m" onChange={setD} color={COLOR} />
        <div style={{ borderTop: '1px solid var(--bd-subtle)', paddingTop: 10 }}>
          <Readout label="Fringe width β" value={betaMM} unit="mm" color={COLOR} />
          <Readout label="ω = λ/d" value={(lambda * 1e-9) / (d * 1e-3) * 1000} unit="mrad" />
        </div>
      </>}
      formulas={<>
        <Formula>β = λD/d</Formula>
        <Formula>Bright: Δx = nλ</Formula>
        <Formula>Dark: Δx = (2n+1)λ/2</Formula>
        <Formula>I = I₀ cos²(δ/2)</Formula>
      </>}
    />
  )
}
