import React, { useRef, useEffect, useCallback, useState } from 'react'
import SimShell, { Formula, Readout } from '../components/SimShell'

const W = 560, H = 340
const COLOR = '#4fc3f7'
const h_eV = 13.6  // eV

const SERIES = {
  Lyman:  { n1: 1, color: '#c800ff', label: 'UV' },
  Balmer: { n1: 2, color: '#29b6f6', label: 'Visible' },
  Paschen:{ n1: 3, color: '#ff7043', label: 'IR' },
}

function En(n) { return -h_eV / (n * n) }
function wavelength(n1, n2) {
  const R = 1.097e7
  return 1 / (R * (1/n1**2 - 1/n2**2)) * 1e9  // nm
}
function wlColor(nm) {
  if (nm < 380) return '#c800ff'
  if (nm < 440) return '#6600ff'
  if (nm < 490) return '#0044ff'
  if (nm < 560) return '#00cc44'
  if (nm < 590) return '#eeee00'
  if (nm < 625) return '#ff8800'
  if (nm < 700) return '#dd0000'
  return '#660000'
}

export default function BohrModel() {
  const cvRef   = useRef(null)
  const animRef = useRef(null)
  const tRef    = useRef(0)
  const [n, setN]             = useState(3)
  const [target, setTarget]   = useState(1)
  const [emitting, setEmitting] = useState(false)

  const draw = useCallback(() => {
    const cv = cvRef.current; if (!cv) return
    const ctx = cv.getContext('2d')
    ctx.clearRect(0, 0, W, H)
    tRef.current += 0.015

    const CX = 150, CY = H / 2
    const radii = [22, 44, 66, 88, 108]  // orbit radii px

    // Nucleus glow
    const ng = ctx.createRadialGradient(CX, CY, 0, CX, CY, 18)
    ng.addColorStop(0, '#ffcc4488')
    ng.addColorStop(1, 'transparent')
    ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(CX, CY, 18, 0, 2*Math.PI); ctx.fill()
    ctx.beginPath(); ctx.arc(CX, CY, 9, 0, 2*Math.PI)
    ctx.fillStyle = '#ffd54f'; ctx.fill()
    ctx.font = '9px DM Mono'; ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.textAlign = 'center'
    ctx.fillText('H', CX, CY + 3)

    // Orbits
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(CX, CY, radii[i], 0, 2*Math.PI)
      ctx.strokeStyle = i === n - 1 ? COLOR + '55' : 'rgba(255,255,255,0.08)'
      ctx.lineWidth = i === n - 1 ? 1.5 : 0.8
      ctx.stroke()
      // n label
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.font = '9px DM Mono'; ctx.textAlign = 'left'
      ctx.fillText(`n=${i+1}`, CX + radii[i] + 4, CY + 3)
    }

    // Electron
    const angle = tRef.current * (3 / n) * (n === 1 ? 2.5 : 1)
    const er = radii[n - 1]
    const ex = CX + er * Math.cos(angle)
    const ey = CY + er * Math.sin(angle)
    ctx.beginPath(); ctx.arc(ex, ey, 5, 0, 2*Math.PI)
    ctx.fillStyle = COLOR; ctx.fill()
    // trail
    for (let j = 1; j <= 8; j++) {
      const ta = angle - j * 0.12
      const tx2 = CX + er * Math.cos(ta)
      const ty2 = CY + er * Math.sin(ta)
      ctx.beginPath(); ctx.arc(tx2, ty2, 5 * (1 - j/9), 0, 2*Math.PI)
      ctx.fillStyle = COLOR + Math.round((1 - j/9) * 80).toString(16).padStart(2,'0')
      ctx.fill()
    }

    // Photon emission animation
    if (emitting && n > target) {
      const ph = (tRef.current * 0.6) % 1
      const startR = radii[n - 1], endR = radii[target - 1]
      const pr = startR + (endR - startR) * ph
      const pa = tRef.current * 1.5
      const px2 = CX + pr * Math.cos(pa)
      const py2 = CY + pr * Math.sin(pa)
      const wl = wavelength(target, n)
      const pc = wlColor(wl)
      ctx.beginPath(); ctx.arc(px2, py2, 3 + Math.sin(ph * Math.PI) * 2, 0, 2*Math.PI)
      ctx.fillStyle = pc; ctx.fill()
      const grd = ctx.createRadialGradient(px2, py2, 0, px2, py2, 10)
      grd.addColorStop(0, pc + '88'); grd.addColorStop(1, 'transparent')
      ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(px2, py2, 10, 0, 2*Math.PI); ctx.fill()
    }

    // ── Energy level diagram ────────────────────────────
    const EX0 = 290, EY0 = 30, EW = 240, EH = H - 60
    const eMin = -14, eMax = 0

    // Levels
    for (let i = 1; i <= 5; i++) {
      const e = En(i)
      const y = EY0 + EH * (1 - (e - eMin) / (eMax - eMin))
      ctx.strokeStyle = i === n ? COLOR : (i === target ? '#f5a623' : 'rgba(255,255,255,0.2)')
      ctx.lineWidth = i === n || i === target ? 1.5 : 0.8
      ctx.beginPath(); ctx.moveTo(EX0, y); ctx.lineTo(EX0 + EW * 0.6, y); ctx.stroke()
      ctx.font = '9px DM Mono'; ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.textAlign = 'left'
      ctx.fillText(`n=${i}  ${e.toFixed(2)} eV`, EX0 + EW * 0.62, y + 3)
    }

    // Transition arrow
    if (n !== target) {
      const y1 = EY0 + EH * (1 - (En(n) - eMin) / (eMax - eMin))
      const y2 = EY0 + EH * (1 - (En(target) - eMin) / (eMax - eMin))
      const ax = EX0 + EW * 0.3
      const wl = wavelength(Math.min(n, target), Math.max(n, target))
      const tc = wlColor(wl)
      ctx.strokeStyle = tc; ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(ax, y1)
      ctx.lineTo(ax, y2)
      ctx.stroke()
      // arrowhead
      const dir = n > target ? -1 : 1
      ctx.fillStyle = tc
      ctx.beginPath()
      ctx.moveTo(ax, y2)
      ctx.lineTo(ax - 5, y2 + dir * 10)
      ctx.lineTo(ax + 5, y2 + dir * 10)
      ctx.closePath(); ctx.fill()

      // wavelength label
      ctx.fillStyle = tc; ctx.font = '10px DM Mono'; ctx.textAlign = 'center'
      ctx.fillText(`${wl.toFixed(1)} nm`, ax, (y1 + y2)/2 + (n > target ? -5 : 5))
      // series label
      let serLabel = ''
      const nt = Math.min(n, target)
      if (nt === 1) serLabel = 'Lyman (UV)'
      else if (nt === 2) serLabel = 'Balmer'
      else if (nt === 3) serLabel = 'Paschen'
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.font = '8px DM Mono'
      ctx.fillText(serLabel, ax, (y1 + y2)/2 + (n > target ? 8 : -8))
    }

    // Infinity / ionization
    const yInf = EY0
    ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 0.5; ctx.setLineDash([3,3])
    ctx.beginPath(); ctx.moveTo(EX0, yInf); ctx.lineTo(EX0 + EW*0.6, yInf); ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.font = '9px DM Mono'; ctx.textAlign = 'left'
    ctx.fillText('n=∞  0 eV', EX0 + EW*0.62, yInf + 3)

  }, [n, target, emitting])

  useEffect(() => {
    const loop = () => { draw(); animRef.current = requestAnimationFrame(loop) }
    animRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(animRef.current)
  }, [draw])

  const deltaE = Math.abs(En(n) - En(Math.min(n,target)))
  const wl = n !== target ? wavelength(Math.min(n,target), Math.max(n,target)) : 0

  return (
    <SimShell
      title="Bohr Model"
      desc="Hydrogen energy levels, electron transitions, spectral series"
      color={COLOR}
      canvas={<canvas ref={cvRef} width={W} height={H} style={{ maxWidth:'100%', borderRadius:8, background:'#0a0a0e' }} />}
      controls={<>
        <div style={{ fontSize:11, color:'var(--tx-muted)', textTransform:'uppercase', letterSpacing:'1px' }}>Electron orbit n</div>
        <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
          {[1,2,3,4,5].map(i => (
            <button key={i} onClick={() => setN(i)}
              style={{ flex:1, padding:'6px 4px', fontSize:13, borderRadius:5, cursor:'pointer',
                background: n===i ? COLOR+'33' : 'var(--bg-glass)',
                border:`1px solid ${n===i ? COLOR : 'var(--bd-subtle)'}`,
                color: n===i ? COLOR : 'var(--tx-secondary)', fontFamily:'var(--font-mono)' }}>
              {i}
            </button>
          ))}
        </div>
        <div style={{ fontSize:11, color:'var(--tx-muted)', textTransform:'uppercase', letterSpacing:'1px' }}>Transition target n</div>
        <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
          {[1,2,3,4,5].map(i => (
            <button key={i} onClick={() => setTarget(i)}
              style={{ flex:1, padding:'6px 4px', fontSize:13, borderRadius:5, cursor:'pointer',
                background: target===i ? '#f5a62333' : 'var(--bg-glass)',
                border:`1px solid ${target===i ? '#f5a623' : 'var(--bd-subtle)'}`,
                color: target===i ? '#f5a623' : 'var(--tx-secondary)', fontFamily:'var(--font-mono)' }}>
              {i}
            </button>
          ))}
        </div>
        <button onClick={() => setEmitting(e => !e)}
          style={{ width:'100%', padding:'7px', background: emitting ? COLOR+'22' : 'var(--bg-glass)',
            border:`1px solid ${emitting ? COLOR : 'var(--bd-mild)'}`, borderRadius:6,
            color: emitting ? COLOR : 'var(--tx-secondary)', fontSize:12, cursor:'pointer', fontFamily:'var(--font-body)' }}>
          {emitting ? '● Emitting photon' : '○ Show emission'}
        </button>
        <div style={{ borderTop:'1px solid var(--bd-subtle)', paddingTop:10 }}>
          <Readout label={`E(n=${n})`} value={En(n).toFixed(3)} unit="eV" color={COLOR} />
          <Readout label={`r(n=${n})`} value={(0.529 * n * n).toFixed(3)} unit="Å" />
          {n !== target && <>
            <Readout label="ΔE" value={deltaE.toFixed(3)} unit="eV" color="#ffd54f" />
            <Readout label="λ emitted" value={wl.toFixed(1)} unit="nm" color={wlColor(wl)} />
          </>}
        </div>
      </>}
      formulas={<>
        <Formula>Eₙ = −13.6/n² eV</Formula>
        <Formula>rₙ = n²×0.529 Å</Formula>
        <Formula>1/λ = R(1/n₁²−1/n₂²)</Formula>
        <Formula>R = 1.097×10⁷ m⁻¹</Formula>
        <Formula>ΔE = hc/λ = E_photon</Formula>
      </>}
    />
  )
}
