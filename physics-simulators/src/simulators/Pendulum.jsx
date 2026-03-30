import React, { useRef, useEffect, useCallback, useState } from 'react'
import SimShell, { Slider, Formula, Readout, Toggle } from '../components/SimShell'

const W = 560, H = 340
const COLOR = '#b39ddb'

export default function Pendulum() {
  const cvRef   = useRef(null)
  const animRef = useRef(null)
  const stateRef = useRef({ theta: 0.4, omega: 0, t: 0 })
  const lastRef  = useRef(null)

  const [L, setL]         = useState(1.0)     // m
  const [g, setG]         = useState(9.81)    // m/s²
  const [damping, setDamping] = useState(0.02)
  const [running, setRunning] = useState(true)
  const [showEnergy, setShowEnergy] = useState(true)
  const [theta0, setTheta0] = useState(0.4)   // initial angle rad

  // Reset when params change
  useEffect(() => {
    stateRef.current = { theta: theta0, omega: 0, t: 0 }
    lastRef.current = null
  }, [L, g, damping, theta0])

  const T_approx = 2 * Math.PI * Math.sqrt(L / g)

  const draw = useCallback((dt) => {
    const cv = cvRef.current; if (!cv) return
    const ctx = cv.getContext('2d')
    ctx.clearRect(0, 0, W, H)

    const s = stateRef.current
    if (running && dt > 0) {
      // RK4 integration
      const steps = 8
      const dts = dt / steps
      for (let i = 0; i < steps; i++) {
        const k1_theta = s.omega
        const k1_omega = -(g / L) * Math.sin(s.theta) - damping * s.omega
        const k2_theta = s.omega + 0.5 * dts * k1_omega
        const k2_omega = -(g / L) * Math.sin(s.theta + 0.5 * dts * k1_theta) - damping * (s.omega + 0.5 * dts * k1_omega)
        const k3_theta = s.omega + 0.5 * dts * k2_omega
        const k3_omega = -(g / L) * Math.sin(s.theta + 0.5 * dts * k2_theta) - damping * (s.omega + 0.5 * dts * k2_omega)
        const k4_theta = s.omega + dts * k3_omega
        const k4_omega = -(g / L) * Math.sin(s.theta + dts * k3_theta) - damping * (s.omega + dts * k3_omega)
        s.theta += dts * (k1_theta + 2*k2_theta + 2*k3_theta + k4_theta) / 6
        s.omega += dts * (k1_omega + 2*k2_omega + 2*k3_omega + k4_omega) / 6
        s.t += dts
      }
    }

    const pivotX = W * 0.38, pivotY = 40
    const rodLen = Math.min(200, L * 130)
    const bobX = pivotX + rodLen * Math.sin(s.theta)
    const bobY = pivotY + rodLen * Math.cos(s.theta)

    // Ceiling bracket
    ctx.fillStyle = 'rgba(255,255,255,0.08)'
    ctx.fillRect(pivotX - 18, 18, 36, 22)
    ctx.fillStyle = 'rgba(255,255,255,0.15)'
    ctx.fillRect(pivotX - 6, 18, 12, 26)

    // Pivot
    ctx.beginPath(); ctx.arc(pivotX, pivotY, 5, 0, 2*Math.PI)
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill()

    // Angle arc
    ctx.strokeStyle = COLOR + '44'; ctx.lineWidth = 1
    ctx.setLineDash([3,3])
    ctx.beginPath()
    ctx.arc(pivotX, pivotY, 30, Math.PI/2 - Math.abs(theta0), Math.PI/2 + Math.abs(theta0))
    ctx.stroke()
    ctx.setLineDash([])

    // Equilibrium line
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1
    ctx.setLineDash([4,4])
    ctx.beginPath(); ctx.moveTo(pivotX, pivotY); ctx.lineTo(pivotX, pivotY + rodLen + 10); ctx.stroke()
    ctx.setLineDash([])

    // Rod
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2
    ctx.beginPath(); ctx.moveTo(pivotX, pivotY); ctx.lineTo(bobX, bobY); ctx.stroke()

    // Bob shadow
    ctx.beginPath(); ctx.arc(bobX + 3, bobY + 3, 16, 0, 2*Math.PI)
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fill()

    // Bob
    const bobGrad = ctx.createRadialGradient(bobX - 4, bobY - 4, 2, bobX, bobY, 16)
    bobGrad.addColorStop(0, '#d1c4f5')
    bobGrad.addColorStop(1, COLOR)
    ctx.beginPath(); ctx.arc(bobX, bobY, 16, 0, 2*Math.PI)
    ctx.fillStyle = bobGrad; ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1.5; ctx.stroke()

    // Velocity arrow
    const vx = s.omega * rodLen * Math.cos(s.theta) * 0.15
    const vy = -s.omega * rodLen * Math.sin(s.theta) * 0.15
    if (Math.abs(s.omega) > 0.02) {
      ctx.strokeStyle = '#00c9a7'; ctx.lineWidth = 2
      ctx.beginPath(); ctx.moveTo(bobX, bobY); ctx.lineTo(bobX + vx, bobY + vy); ctx.stroke()
      ctx.fillStyle = '#00c9a7'
      ctx.beginPath()
      const angle = Math.atan2(vy, vx)
      ctx.moveTo(bobX + vx, bobY + vy)
      ctx.lineTo(bobX + vx - 8 * Math.cos(angle - 0.4), bobY + vy - 8 * Math.sin(angle - 0.4))
      ctx.lineTo(bobX + vx - 8 * Math.cos(angle + 0.4), bobY + vy - 8 * Math.sin(angle + 0.4))
      ctx.closePath(); ctx.fill()
    }

    // Energy display
    if (showEnergy) {
      const h_bob = rodLen * (1 - Math.cos(s.theta))
      const KE = 0.5 * L * L * s.omega * s.omega
      const PE = g * L * (1 - Math.cos(s.theta))
      const E0 = g * L * (1 - Math.cos(theta0))
      const barX = W * 0.65, barY = 60, barH = 160, barW = 14

      ctx.fillStyle = 'rgba(0,0,0,0.3)'
      ctx.fillRect(barX, barY, barW * 3 + 20, barH)

      const drawBar = (bx, val, maxV, col, lbl) => {
        const h = maxV > 0 ? (val / maxV) * barH : 0
        ctx.fillStyle = col + '33'
        ctx.fillRect(bx, barY, barW, barH)
        ctx.fillStyle = col
        ctx.fillRect(bx, barY + barH - Math.min(h, barH), barW, Math.min(h, barH))
        ctx.fillStyle = col; ctx.font = '9px DM Mono'; ctx.textAlign = 'center'
        ctx.fillText(lbl, bx + barW/2, barY + barH + 12)
        ctx.fillText(val.toFixed(2), bx + barW/2, barY - 5)
      }
      drawBar(barX + 2, KE, E0 || 0.01, '#00c9a7', 'KE')
      drawBar(barX + barW + 12, PE, E0 || 0.01, '#ff7043', 'PE')
      drawBar(barX + barW * 2 + 20, KE + PE, E0 || 0.01, COLOR, 'E')

      ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.font = '9px DM Mono'; ctx.textAlign = 'center'
      ctx.fillText('J/kg', barX + barW * 1.5 + 11, barY + barH + 24)
    }

    // Theta vs t graph (scrolling)
    if (!draw._hist) draw._hist = []
    draw._hist.push({ t: s.t, theta: s.theta })
    if (draw._hist.length > 300) draw._hist.shift()

    const gx0 = 20, gy0 = H - 15, gw = W * 0.55, gh = 68
    ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(gx0, gy0 - gh/2); ctx.lineTo(gx0+gw, gy0 - gh/2); ctx.stroke()
    ctx.strokeStyle = COLOR; ctx.lineWidth = 1.5
    ctx.beginPath()
    draw._hist.forEach((pt, i) => {
      const px = gx0 + (i / 300) * gw
      const py = gy0 - gh/2 - (pt.theta / theta0) * gh * 0.48
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
    })
    ctx.stroke()
    ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.font = '9px DM Mono'; ctx.textAlign = 'left'
    ctx.fillText('θ(t)', gx0, gy0 - gh + 2)

    // Readouts
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.font = '11px DM Mono'; ctx.textAlign = 'left'
    ctx.fillText(`θ = ${(s.theta * 180/Math.PI).toFixed(1)}°`, pivotX + 60, 30)
    ctx.fillStyle = 'rgba(255,255,255,0.3)'
    ctx.fillText(`ω = ${s.omega.toFixed(3)} rad/s`, pivotX + 60, 46)
    ctx.fillText(`T ≈ ${T_approx.toFixed(3)} s`, pivotX + 60, 62)
  }, [L, g, damping, running, showEnergy, theta0, T_approx])

  useEffect(() => {
    const loop = (ts) => {
      const dt = lastRef.current !== null ? (ts - lastRef.current) / 1000 : 0
      lastRef.current = ts
      draw(Math.min(dt, 0.05))
      animRef.current = requestAnimationFrame(loop)
    }
    animRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(animRef.current)
  }, [draw])

  return (
    <SimShell
      title="Simple Pendulum"
      desc="Period vs length and gravity — RK4 numerical integration with energy display"
      color={COLOR}
      canvas={<canvas ref={cvRef} width={W} height={H} style={{ maxWidth: '100%', borderRadius: 8, background: '#0a0a0e' }} />}
      controls={<>
        <Slider label="Length L" value={L} min={0.2} max={3.0} step={0.05} unit=" m" onChange={setL} color={COLOR} />
        <Slider label="Gravity g" value={g} min={1.0} max={25.0} step={0.1} unit=" m/s²" onChange={setG} color="#ffd54f" />
        <Slider label="Initial angle θ₀" value={+(theta0 * 180/Math.PI).toFixed(0)} min={5} max={170} unit="°"
          onChange={v => setTheta0(v * Math.PI / 180)} color={COLOR} />
        <Slider label="Damping" value={damping} min={0} max={0.5} step={0.01} onChange={setDamping} color="#ff7043" />
        <Toggle label={running ? '⏸ Pause' : '▶ Play'} active={running} onClick={() => setRunning(r => !r)} color={COLOR} />
        <Toggle label="Energy bars" active={showEnergy} onClick={() => setShowEnergy(s => !s)} color="#00c9a7" />
        <div style={{ borderTop: '1px solid var(--bd-subtle)', paddingTop: 10 }}>
          <Readout label="Period T" value={T_approx.toFixed(4)} unit="s" color={COLOR} />
          <Readout label="Frequency f" value={(1/T_approx).toFixed(4)} unit="Hz" />
          <Readout label="θ (current)" value={(stateRef.current.theta * 180/Math.PI).toFixed(2)} unit="°" color={COLOR} />
        </div>
      </>}
      formulas={<>
        <Formula>T = 2π√(L/g)</Formula>
        <Formula>d²θ/dt² = −(g/L)sinθ</Formula>
        <Formula>Small angle: T ≈ 2π√(L/g)</Formula>
        <Formula>KE = ½mL²ω²</Formula>
        <Formula>PE = mgL(1−cosθ)</Formula>
      </>}
    />
  )
}
