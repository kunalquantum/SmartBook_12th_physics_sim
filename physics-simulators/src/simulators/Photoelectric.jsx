import React, { useRef, useEffect, useCallback, useState } from 'react'
import SimShell, { Slider, Formula, Readout, Toggle } from '../components/SimShell'

const W = 560, H = 340
const COLOR = '#66bb6a'

const METALS = {
  Sodium:    { phi: 2.3,  color: '#ffd54f' },
  Potassium: { phi: 2.2,  color: '#ffb74d' },
  Calcium:   { phi: 2.9,  color: '#a5d6a7' },
  Zinc:      { phi: 4.3,  color: '#90caf9' },
  Copper:    { phi: 4.7,  color: '#ff8a65' },
  Platinum:  { phi: 5.65, color: '#b0bec5' },
}
const h = 6.626e-34, c = 3e8, eV = 1.6e-19

function freqToColor(freq) {
  const nm = (c / freq) * 1e9
  if (nm < 380) return '#c800ff'
  if (nm < 440) return '#6600ff'
  if (nm < 490) return '#0044ff'
  if (nm < 560) return '#00cc44'
  if (nm < 590) return '#eeee00'
  if (nm < 625) return '#ff8800'
  return '#dd0000'
}

export default function Photoelectric() {
  const cvRef = useRef(null)
  const animRef = useRef(null)
  const tRef = useRef(0)

  const [freq, setFreq] = useState(8.0)   // × 10¹⁴ Hz
  const [intensity, setIntensity] = useState(5)
  const [metal, setMetal] = useState('Sodium')
  const [showGraph, setShowGraph] = useState('kev0')

  const phi = METALS[metal].phi
  const freqHz = freq * 1e14
  const E_photon = (h * freqHz) / eV           // eV
  const nu0 = (phi * eV) / h                   // threshold freq
  const emitting = freqHz > nu0
  const KE_max = emitting ? E_photon - phi : 0
  const V0 = KE_max                             // stopping potential (volts)

  const draw = useCallback(() => {
    const cv = cvRef.current; if (!cv) return
    const ctx = cv.getContext('2d')
    ctx.clearRect(0, 0, W, H)
    tRef.current += 0.03

    const pColor = freqToColor(freqHz)
    const mColor = METALS[metal].color

    // ── Apparatus ──────────────────────────────────────
    const plateX = 200, plateH = 140, plateY = (H - plateH) / 2

    // Light source
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = pColor + '33'
      ctx.lineWidth = 4 - i
      ctx.beginPath()
      ctx.moveTo(40, H/2)
      ctx.lineTo(plateX - 10, H/2)
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.arc(32, H/2, 12, 0, 2*Math.PI)
    ctx.fillStyle = pColor + '44'
    ctx.fill()
    ctx.strokeStyle = pColor
    ctx.lineWidth = 1.5
    ctx.stroke()
    ctx.fillStyle = pColor
    ctx.font = '10px DM Mono'
    ctx.textAlign = 'center'
    ctx.fillText('hν', 32, H/2 + 4)

    // Cathode
    ctx.fillStyle = mColor + '33'
    ctx.fillRect(plateX, plateY, 14, plateH)
    ctx.strokeStyle = mColor
    ctx.lineWidth = 2
    ctx.strokeRect(plateX, plateY, 14, plateH)
    ctx.fillStyle = mColor
    ctx.font = '10px DM Mono'
    ctx.textAlign = 'center'
    ctx.fillText(metal, plateX + 7, plateY - 8)
    ctx.fillText('cathode', plateX + 7, plateY + plateH + 14)

    // Anode
    ctx.fillStyle = 'rgba(144,202,249,0.15)'
    ctx.fillRect(380, plateY, 14, plateH)
    ctx.strokeStyle = '#90caf9'
    ctx.lineWidth = 1.5
    ctx.strokeRect(380, plateY, 14, plateH)
    ctx.fillStyle = '#90caf9aa'
    ctx.font = '10px DM Mono'
    ctx.fillText('anode', 387, plateY + plateH + 14)

    // Galvanometer/wire
    ctx.strokeStyle = 'rgba(255,255,255,0.15)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(plateX + 7, plateY)
    ctx.lineTo(plateX + 7, 30)
    ctx.lineTo(387, 30)
    ctx.lineTo(387, plateY)
    ctx.stroke()
    // galvo circle
    ctx.beginPath(); ctx.arc((plateX + 387) / 2, 30, 14, 0, 2*Math.PI)
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.stroke()
    ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fill()
    const gAngle = emitting ? -Math.PI/2 + (intensity / 10) * Math.PI * 0.6 : -Math.PI/2
    ctx.strokeStyle = emitting ? COLOR : 'rgba(255,255,255,0.3)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo((plateX + 387)/2, 30)
    ctx.lineTo((plateX + 387)/2 + 10 * Math.cos(gAngle), 30 + 10 * Math.sin(gAngle))
    ctx.stroke()

    // Electrons
    if (emitting) {
      const numE = Math.round(intensity * 0.8)
      for (let i = 0; i < numE; i++) {
        const phase = (tRef.current + i / numE * 2) % 1
        const ex = plateX + 16 + phase * (380 - plateX - 16)
        const ey = plateY + 20 + (i % 5) * 24
        if (ey > plateY + plateH - 10) continue
        ctx.beginPath(); ctx.arc(ex, ey, 3, 0, 2*Math.PI)
        ctx.fillStyle = COLOR + 'cc'; ctx.fill()
        // trail
        ctx.strokeStyle = COLOR + '33'
        ctx.lineWidth = 1
        ctx.beginPath(); ctx.moveTo(ex - 12, ey); ctx.lineTo(ex, ey); ctx.stroke()
      }
    } else {
      // stopped photons flash
      const px2 = plateX - 10 + Math.sin(tRef.current * 3) * 4
      ctx.beginPath(); ctx.arc(px2, H/2, 6, 0, 2*Math.PI)
      ctx.fillStyle = pColor + '44'; ctx.fill()
    }

    // Status
    ctx.font = '12px DM Mono'
    ctx.textAlign = 'right'
    ctx.fillStyle = emitting ? COLOR : '#ef5350'
    ctx.fillText(emitting ? '⚡ Emission occurring' : '✗ Below threshold', W - 20, 20)

    // ── Graph ──────────────────────────────────────────
    if (showGraph === 'kev0') {
      // KE vs frequency
      const gx0 = 210, gy0 = H - 30, gw = 130, gh = 90
      ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 1
      ctx.strokeRect(gx0, gy0 - gh, gw, gh)
      ctx.font = '9px DM Mono'; ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.textAlign = 'left'
      ctx.fillText('KE', gx0 + 2, gy0 - gh + 10)
      ctx.fillText('freq →', gx0 + gw - 36, gy0 - 2)

      // threshold line
      const nu0_scale = (nu0 / 1e14 - 4) / 8  // 4–12e14 range
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1; ctx.setLineDash([3,3])
      const tx = gx0 + nu0_scale * gw
      ctx.beginPath(); ctx.moveTo(tx, gy0 - gh); ctx.lineTo(tx, gy0); ctx.stroke()
      ctx.setLineDash([])

      // KE line
      ctx.strokeStyle = COLOR; ctx.lineWidth = 1.5
      ctx.beginPath()
      for (let f = 4; f <= 12; f += 0.1) {
        const gf = (f - 4) / 8
        const fHz = f * 1e14
        const ke = fHz > nu0 ? ((h * fHz) / eV - phi) : 0
        const kScale = ke / 5
        const gkx = gx0 + gf * gw
        const gky = gy0 - kScale * gh
        f <= 4.01 ? ctx.moveTo(gkx, gky) : ctx.lineTo(gkx, gky)
      }
      ctx.stroke()

      // current dot
      const curX = gx0 + ((freq - 4) / 8) * gw
      const curY = gy0 - Math.max(0, (E_photon - phi) / 5) * gh
      ctx.beginPath(); ctx.arc(curX, Math.max(gy0 - gh, curY), 4, 0, 2*Math.PI)
      ctx.fillStyle = COLOR; ctx.fill()
    }
  }, [freq, intensity, metal, showGraph, freqHz, phi, E_photon, nu0, emitting])

  useEffect(() => {
    const loop = () => { draw(); animRef.current = requestAnimationFrame(loop) }
    animRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(animRef.current)
  }, [draw])

  return (
    <SimShell
      title="Photoelectric Effect"
      desc="Einstein's photoelectric equation — vary frequency, intensity, and metal"
      color={COLOR}
      canvas={<canvas ref={cvRef} width={W} height={H} style={{ maxWidth: '100%', borderRadius: 8, background: '#0d0d10' }} />}
      controls={<>
        <div>
          <div style={{ fontSize: 11, color: 'var(--tx-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '1px' }}>Metal</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
            {Object.entries(METALS).map(([name, { phi: p, color }]) => (
              <button key={name} onClick={() => setMetal(name)}
                style={{
                  padding: '4px 6px', fontSize: 10, borderRadius: 4, cursor: 'pointer',
                  background: metal === name ? color + '33' : 'var(--bg-glass)',
                  border: `1px solid ${metal === name ? color : 'var(--bd-subtle)'}`,
                  color: metal === name ? color : 'var(--tx-secondary)',
                  fontFamily: 'var(--font-mono)'
                }}
              >{name}<br /><span style={{ opacity: 0.6 }}>{p} eV</span></button>
            ))}
          </div>
        </div>
        <Slider label="Frequency ν" value={freq} min={4} max={12} step={0.1} unit="×10¹⁴ Hz" onChange={setFreq} color={freqToColor(freqHz)} />
        <Slider label="Intensity" value={intensity} min={1} max={10} onChange={setIntensity} color={COLOR} />
        <div style={{ borderTop: '1px solid var(--bd-subtle)', paddingTop: 10 }}>
          <Readout label="E_photon" value={E_photon.toFixed(3)} unit="eV" color="#ffd54f" />
          <Readout label="φ (work fn)" value={phi} unit="eV" />
          <Readout label="KE_max" value={KE_max.toFixed(3)} unit="eV" color={emitting ? COLOR : '#ef5350'} />
          <Readout label="V₀ (stop)" value={V0.toFixed(3)} unit="V" color={COLOR} />
          <Readout label="ν₀ threshold" value={(nu0/1e14).toFixed(2)} unit="×10¹⁴ Hz" />
        </div>
      </>}
      formulas={<>
        <Formula>hν = φ + KE_max</Formula>
        <Formula>eV₀ = KE_max</Formula>
        <Formula>φ = hν₀</Formula>
        <Formula>h = 6.626 × 10⁻³⁴ J·s</Formula>
        <Formula>KE independent of I</Formula>
      </>}
    />
  )
}
