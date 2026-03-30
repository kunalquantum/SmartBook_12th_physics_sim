import React, { useRef, useEffect, useCallback, useState } from 'react'
import SimShell, { Slider, Formula, Readout } from '../components/SimShell'

const W = 560, H = 340
const COLOR = '#80cbc4'

export default function LCR() {
  const cvRef = useRef(null)
  const [L, setL]   = useState(0.1)   // H
  const [C, setC]   = useState(100)   // µF
  const [R, setR]   = useState(50)    // Ω
  const [Vs, setVs] = useState(100)   // V rms
  const [showPhase, setShowPhase] = useState(false)

  const f0  = 1 / (2 * Math.PI * Math.sqrt(L * C * 1e-6))
  const Q   = (1 / R) * Math.sqrt(L / (C * 1e-6))
  const BW  = f0 / Q
  const XL0 = 2 * Math.PI * f0 * L
  const Im  = Vs / R  // at resonance

  const draw = useCallback(() => {
    const cv = cvRef.current; if (!cv) return
    const ctx = cv.getContext('2d')
    ctx.clearRect(0, 0, W, H)

    const gx0 = 50, gy0 = H - 40, gw = W - 80, gh = H - 80
    const fMin = Math.max(10, f0 * 0.2)
    const fMax = f0 * 3.5

    // grid
    ctx.strokeStyle = 'rgba(255,255,255,0.05)'
    ctx.lineWidth = 1
    for (let i = 1; i <= 4; i++) {
      const y = gy0 - (i / 4) * gh
      ctx.beginPath(); ctx.moveTo(gx0, y); ctx.lineTo(gx0 + gw, y); ctx.stroke()
    }

    // Axes
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0 + gw, gy0); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gy0 - gh); ctx.stroke()

    ctx.font = '10px DM Mono'; ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.textAlign = 'left'
    ctx.fillText('I', gx0 + 4, gy0 - gh + 14)
    ctx.textAlign = 'center'
    ctx.fillText('f →', gx0 + gw - 10, gy0 + 14)

    // Resonance curves
    const drawCurve = (Rv, colr) => {
      ctx.strokeStyle = colr; ctx.lineWidth = 1.8
      ctx.beginPath()
      let first = true
      for (let px = 0; px <= gw; px += 1.5) {
        const f = fMin + (px / gw) * (fMax - fMin)
        const ω = 2 * Math.PI * f
        const XL = ω * L
        const XC = 1 / (ω * C * 1e-6)
        const Z  = Math.sqrt(Rv * Rv + (XL - XC) ** 2)
        const I  = Vs / Z
        const Imax = Vs / Rv
        const py  = gy0 - (I / Imax) * gh * 0.88
        const x   = gx0 + px
        first ? ctx.moveTo(x, py) : ctx.lineTo(x, py)
        first = false
      }
      ctx.stroke()
    }

    if (!showPhase) {
      drawCurve(R * 3, 'rgba(128,203,196,0.25)')
      drawCurve(R * 2, 'rgba(128,203,196,0.45)')
      drawCurve(R,     COLOR)
    } else {
      // Phase curve
      ctx.strokeStyle = '#ffb74d'; ctx.lineWidth = 1.8
      ctx.beginPath()
      let first = true
      for (let px = 0; px <= gw; px += 1.5) {
        const f = fMin + (px / gw) * (fMax - fMin)
        const ω = 2 * Math.PI * f
        const XL = ω * L
        const XC = 1 / (ω * C * 1e-6)
        const phase = Math.atan2(XL - XC, R)
        const py = gy0 - (gh / 2) - (phase / (Math.PI / 2)) * (gh / 2) * 0.88
        const x = gx0 + px
        first ? ctx.moveTo(x, py) : ctx.lineTo(x, py)
        first = false
      }
      ctx.stroke()
      ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 1; ctx.setLineDash([3,3])
      ctx.beginPath(); ctx.moveTo(gx0, gy0 - gh/2); ctx.lineTo(gx0+gw, gy0-gh/2); ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.font = '9px DM Mono'; ctx.textAlign = 'left'
      ctx.fillText('φ=0', gx0 + 4, gy0 - gh/2 - 3)
    }

    // f0 marker
    const f0px = gx0 + ((f0 - fMin) / (fMax - fMin)) * gw
    ctx.strokeStyle = COLOR + '88'; ctx.lineWidth = 1; ctx.setLineDash([4, 4])
    ctx.beginPath(); ctx.moveTo(f0px, gy0 - gh); ctx.lineTo(f0px, gy0); ctx.stroke()
    ctx.setLineDash([])

    // bandwidth markers
    const fL = f0 - BW / 2, fR = f0 + BW / 2
    const fLpx = gx0 + ((fL - fMin) / (fMax - fMin)) * gw
    const fRpx = gx0 + ((fR - fMin) / (fMax - fMin)) * gw
    const yHalf = gy0 - 0.707 * gh * 0.88
    ctx.strokeStyle = 'rgba(245,166,35,0.4)'; ctx.lineWidth = 1; ctx.setLineDash([2,3])
    ctx.beginPath(); ctx.moveTo(gx0, yHalf); ctx.lineTo(gx0+gw, yHalf); ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = 'rgba(245,166,35,0.8)'; ctx.font = '9px DM Mono'; ctx.textAlign = 'left'
    ctx.fillText('I/√2', gx0 + 4, yHalf - 3)

    // BW arrows
    ctx.strokeStyle = '#f5a62388'; ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(fLpx, yHalf - 8); ctx.lineTo(fRpx, yHalf - 8); ctx.stroke()

    // axis labels
    ctx.font = '9px DM Mono'; ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.textAlign = 'center'
    ;[0.5, 1, 1.5, 2, 2.5, 3].forEach(m => {
      const f = f0 * m
      if (f < fMin || f > fMax) return
      const px = gx0 + ((f - fMin) / (fMax - fMin)) * gw
      ctx.fillText(`${(f).toFixed(0)}`, px, gy0 + 14)
    })

    // f0 label
    ctx.fillStyle = COLOR; ctx.font = '10px DM Mono'; ctx.textAlign = 'center'
    ctx.fillText(`f₀=${f0.toFixed(1)} Hz`, f0px, gy0 + 26)

    // BW label
    ctx.fillStyle = '#f5a623aa'; ctx.textAlign = 'center'
    ctx.fillText(`BW=${BW.toFixed(1)} Hz`, (fLpx + fRpx)/2, yHalf - 14)

    // Readouts box
    const boxX = gx0 + gw - 140, boxY = gy0 - gh + 10
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(boxX, boxY, 136, 64)
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1; ctx.strokeRect(boxX, boxY, 136, 64)
    ctx.font = '10px DM Mono'; ctx.textAlign = 'left'
    ;[
      [`Q = ${Q.toFixed(2)}`, COLOR],
      [`Z_min = ${R} Ω`, 'rgba(255,255,255,0.5)'],
      [`I_max = ${Im.toFixed(2)} A`, '#66bb6a'],
      [`XL=XC = ${XL0.toFixed(1)} Ω`, 'rgba(255,255,255,0.4)']
    ].forEach(([txt, clr], i) => {
      ctx.fillStyle = clr; ctx.fillText(txt, boxX + 8, boxY + 14 + i * 14)
    })
  }, [L, C, R, Vs, showPhase, f0, Q, BW, XL0, Im])

  useEffect(() => { draw() }, [draw])

  return (
    <SimShell
      title="LCR Series Resonance"
      desc="Impedance, resonant frequency, Q-factor, and bandwidth"
      color={COLOR}
      canvas={<canvas ref={cvRef} width={W} height={H} style={{ maxWidth: '100%', borderRadius: 8, background: '#0d0d10' }} />}
      controls={<>
        <Slider label="Inductance L" value={L} min={0.01} max={0.5} step={0.01} unit=" H" onChange={setL} color={COLOR} />
        <Slider label="Capacitance C" value={C} min={10} max={500} unit=" µF" onChange={setC} color={COLOR} />
        <Slider label="Resistance R" value={R} min={5} max={300} unit=" Ω" onChange={setR} color="#ff7043" />
        <Slider label="Source V_rms" value={Vs} min={10} max={200} unit=" V" onChange={setVs} color="#ffd54f" />
        <button onClick={() => setShowPhase(s => !s)}
          style={{ width:'100%', padding:'7px', background: showPhase ? '#80cbc422' : 'var(--bg-glass)',
            border:`1px solid ${showPhase ? COLOR : 'var(--bd-mild)'}`, borderRadius: 6,
            color: showPhase ? COLOR : 'var(--tx-secondary)', fontSize: 12, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>
          {showPhase ? 'Show Current' : 'Show Phase'}
        </button>
        <div style={{ borderTop: '1px solid var(--bd-subtle)', paddingTop: 10 }}>
          <Readout label="f₀" value={f0.toFixed(2)} unit="Hz" color={COLOR} />
          <Readout label="Q-factor" value={Q.toFixed(3)} color={COLOR} />
          <Readout label="Bandwidth" value={BW.toFixed(2)} unit="Hz" />
          <Readout label="Z at f₀" value={R} unit="Ω" />
          <Readout label="XL = XC" value={XL0.toFixed(2)} unit="Ω" />
        </div>
      </>}
      formulas={<>
        <Formula>f₀ = 1/(2π√LC)</Formula>
        <Formula>Z = √(R²+(XL−XC)²)</Formula>
        <Formula>Q = f₀/BW = (1/R)√(L/C)</Formula>
        <Formula>At resonance: Z = R</Formula>
        <Formula>tan φ = (XL−XC)/R</Formula>
      </>}
    />
  )
}
