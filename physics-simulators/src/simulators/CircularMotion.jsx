import React, { useRef, useEffect, useCallback, useState } from 'react'
import SimShell, { Slider, Formula, Readout, Toggle } from '../components/SimShell'

const W = 560, H = 340
const COLOR = '#6f7bff'

export default function CircularMotion() {
  const cvRef   = useRef(null)
  const animRef = useRef(null)
  const tRef    = useRef(0)

  const [r, setR]       = useState(100)   // px radius
  const [mass, setMass] = useState(1.0)   // kg
  const [omega, setOmega] = useState(2.0) // rad/s
  const [showVectors, setShowVectors] = useState(true)
  const [mode, setMode] = useState('horizontal') // horizontal | vertical | banking

  const bankAngle = Math.atan(omega * omega * r * 0.01 / 9.81) * 180 / Math.PI
  const Fc = mass * omega * omega * r * 0.01  // N (r in m: r_m = r/100)
  const v  = omega * r * 0.01  // m/s

  const draw = useCallback(() => {
    const cv = cvRef.current; if (!cv) return
    const ctx = cv.getContext('2d')
    ctx.clearRect(0, 0, W, H)
    tRef.current += 0.02 * omega

    const CX = W * 0.42, CY = H / 2

    if (mode === 'horizontal') {
      // Circle track
      ctx.beginPath(); ctx.arc(CX, CY, r, 0, 2 * Math.PI)
      ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 2; ctx.stroke()

      // Centre
      ctx.beginPath(); ctx.arc(CX, CY, 5, 0, 2 * Math.PI)
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fill()

      // Radius line
      const bx = CX + r * Math.cos(tRef.current)
      const by = CY + r * Math.sin(tRef.current)
      ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 1.5
      ctx.setLineDash([4, 4])
      ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(bx, by); ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.font = '10px DM Mono'; ctx.textAlign = 'center'
      ctx.fillText('r', (CX + bx)/2, (CY + by)/2 - 8)

      // String / rod (from pivot)
      ctx.strokeStyle = COLOR + '66'; ctx.lineWidth = 2
      ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(bx, by); ctx.stroke()

      // Mass
      const grad = ctx.createRadialGradient(bx-3, by-3, 2, bx, by, 15)
      grad.addColorStop(0, '#a79ff5'); grad.addColorStop(1, COLOR)
      ctx.beginPath(); ctx.arc(bx, by, 15, 0, 2*Math.PI)
      ctx.fillStyle = grad; ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1; ctx.stroke()

      if (showVectors) {
        // Velocity (tangential)
        const vx = -r * Math.sin(tRef.current) * 0.6
        const vy =  r * Math.cos(tRef.current) * 0.6
        drawArrow(ctx, bx, by, bx + vx, by + vy, '#00c9a7', 'v')

        // Centripetal (inward)
        const fcx = (CX - bx) * 0.4
        const fcy = (CY - by) * 0.4
        drawArrow(ctx, bx, by, bx + fcx, by + fcy, '#ff7043', 'Fc')
      }
    }

    if (mode === 'vertical') {
      // Draw vertical circle
      ctx.beginPath(); ctx.arc(CX, CY, r, 0, 2*Math.PI)
      ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 2; ctx.stroke()

      // Ground line
      ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(CX - r - 20, CY + r); ctx.lineTo(CX + r + 20, CY + r); ctx.stroke()

      const bx = CX + r * Math.cos(tRef.current - Math.PI/2)
      const by = CY + r * Math.sin(tRef.current - Math.PI/2)

      // String
      ctx.strokeStyle = COLOR + '66'; ctx.lineWidth = 2
      ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(bx, by); ctx.stroke()

      // Compute tension at current angle
      const theta = tRef.current % (2*Math.PI)
      const g_val = 9.81
      const cosTheta = (CY - by) / r   // cos of angle from top
      const T = mass * (omega * omega * r * 0.01 + g_val * cosTheta)
      const Tcolor = T > 0 ? '#66bb6a' : '#ef5350'

      // Mass
      ctx.beginPath(); ctx.arc(bx, by, 15, 0, 2*Math.PI)
      ctx.fillStyle = COLOR + 'cc'; ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1; ctx.stroke()

      if (showVectors) {
        // Weight
        drawArrow(ctx, bx, by, bx, by + 35, '#ffd54f', 'mg')
        // Tension (toward centre)
        const tLen = Math.min(40, Math.max(5, T * 4))
        const tx2 = bx + (CX - bx) / r * tLen
        const ty2 = by + (CY - by) / r * tLen
        drawArrow(ctx, bx, by, tx2, ty2, Tcolor, 'T')
      }

      // Tension readout
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.font = '10px DM Mono'; ctx.textAlign = 'left'
      ctx.fillText(`T = ${Math.max(0, T * mass).toFixed(2)} N`, CX + r + 10, CY)
      ctx.fillText(by < CY - r + 20 ? 'TOP (min T)' : by > CY + r - 20 ? 'BOT (max T)' : '', CX + r + 10, CY + 16)
    }

    if (mode === 'banking') {
      // Road cross-section
      const roadW = 140, roadY = CY
      const theta = bankAngle * Math.PI / 180
      const dx = roadW * Math.cos(theta), dy = roadW * Math.sin(theta)

      ctx.strokeStyle = '#666'; ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(CX - dx/2, roadY + dy/2)
      ctx.lineTo(CX + dx/2, roadY - dy/2)
      ctx.stroke()

      // Vehicle
      const carX = CX + 10, carY = roadY - 8 + 4 * Math.sin(theta)
      ctx.save()
      ctx.translate(carX, carY)
      ctx.rotate(-theta)
      ctx.fillStyle = COLOR + 'cc'
      ctx.fillRect(-18, -14, 36, 20); ctx.restore()

      if (showVectors) {
        // Normal (perpendicular to road)
        const nx = -Math.sin(theta) * 55, ny = -Math.cos(theta) * 55
        drawArrow(ctx, carX, carY, carX + nx, carY + ny, '#66bb6a', 'N')
        // Weight
        drawArrow(ctx, carX, carY, carX, carY + 45, '#ffd54f', 'mg')
        // Centripetal (horizontal inward)
        drawArrow(ctx, carX, carY, carX - 50, carY, '#ff7043', 'Fc')
      }

      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.font = '11px DM Mono'; ctx.textAlign = 'center'
      ctx.fillText(`Bank angle θ = ${bankAngle.toFixed(1)}°`, CX, roadY + 80)
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.font = '10px DM Mono'
      ctx.fillText(`tan θ = v²/rg = ${(v*v / (r * 0.01 * 9.81)).toFixed(3)}`, CX, roadY + 96)
    }

    // Side panel readings
    const px2 = W * 0.76
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(px2, 10, 150, 90)
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1; ctx.strokeRect(px2, 10, 150, 90)
    ;[
      [`v = ${v.toFixed(3)} m/s`, '#00c9a7'],
      [`Fc = ${Fc.toFixed(3)} N`, '#ff7043'],
      [`ω = ${omega.toFixed(2)} rad/s`, COLOR],
      [`T = ${(2*Math.PI/omega).toFixed(3)} s`, 'rgba(255,255,255,0.4)'],
    ].forEach(([txt, clr], i) => {
      ctx.fillStyle = clr; ctx.font = '10px DM Mono'; ctx.textAlign = 'left'
      ctx.fillText(txt, px2 + 8, 28 + i * 18)
    })

  }, [r, mass, omega, showVectors, mode, bankAngle, Fc, v])

  useEffect(() => {
    const loop = () => { draw(); animRef.current = requestAnimationFrame(loop) }
    animRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(animRef.current)
  }, [draw])

  return (
    <SimShell
      title="Circular Motion"
      desc="Centripetal force, vertical circle, banking — force vectors and readouts"
      color={COLOR}
      canvas={<canvas ref={cvRef} width={W} height={H} style={{ maxWidth: '100%', borderRadius: 8, background: '#0a0a0e' }} />}
      controls={<>
        <div>
          <div style={{ fontSize: 11, color: 'var(--tx-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 6 }}>Mode</div>
          {[['horizontal','Horizontal Circle'],['vertical','Vertical Circle'],['banking','Banking of Roads']].map(([id, lbl]) => (
            <button key={id} onClick={() => setMode(id)}
              style={{ display:'block', width:'100%', padding:'5px 8px', marginBottom:3, fontSize:11,
                borderRadius:4, cursor:'pointer', textAlign:'left',
                background: mode===id ? COLOR+'22' : 'var(--bg-glass)',
                border: `1px solid ${mode===id ? COLOR : 'var(--bd-subtle)'}`,
                color: mode===id ? COLOR : 'var(--tx-secondary)', fontFamily:'var(--font-mono)' }}>
              {lbl}
            </button>
          ))}
        </div>
        <Slider label="Radius r" value={r} min={40} max={140} unit=" px" onChange={setR} color={COLOR} />
        <Slider label="Mass m" value={mass} min={0.1} max={5} step={0.1} unit=" kg" onChange={setMass} color={COLOR} />
        <Slider label="Angular speed ω" value={omega} min={0.5} max={6} step={0.1} unit=" rad/s" onChange={setOmega} color="#ffd54f" />
        <Toggle label="Force vectors" active={showVectors} onClick={() => setShowVectors(s => !s)} color={COLOR} />
        <div style={{ borderTop: '1px solid var(--bd-subtle)', paddingTop: 10 }}>
          <Readout label="v (tangential)" value={v.toFixed(3)} unit="m/s" color="#00c9a7" />
          <Readout label="Fc" value={Fc.toFixed(3)} unit="N" color="#ff7043" />
          <Readout label="Period T" value={(2*Math.PI/omega).toFixed(3)} unit="s" />
          {mode === 'banking' && <Readout label="Bank angle θ" value={bankAngle.toFixed(2)} unit="°" color={COLOR} />}
        </div>
      </>}
      formulas={<>
        <Formula>Fc = mv²/r = mω²r</Formula>
        <Formula>v = ωr</Formula>
        <Formula>T = 2π/ω</Formula>
        <Formula>Banking: tan θ = v²/rg</Formula>
        <Formula>Vtop_min = √(rg)</Formula>
      </>}
    />
  )
}

function drawArrow(ctx, x1, y1, x2, y2, color, label) {
  ctx.strokeStyle = color; ctx.lineWidth = 2
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke()
  const angle = Math.atan2(y2 - y1, x2 - x1)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(x2, y2)
  ctx.lineTo(x2 - 8 * Math.cos(angle - 0.4), y2 - 8 * Math.sin(angle - 0.4))
  ctx.lineTo(x2 - 8 * Math.cos(angle + 0.4), y2 - 8 * Math.sin(angle + 0.4))
  ctx.closePath(); ctx.fill()
  if (label) {
    ctx.font = '10px DM Mono'; ctx.textAlign = 'center'
    ctx.fillText(label, (x1+x2)/2 + 8, (y1+y2)/2 - 5)
  }
}
