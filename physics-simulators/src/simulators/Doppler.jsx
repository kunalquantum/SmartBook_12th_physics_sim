import React, { useRef, useEffect, useCallback, useState } from 'react'
import SimShell, { Slider, Formula, Readout } from '../components/SimShell'

const W = 560, H = 300
const COLOR = '#4db6ac'

export default function Doppler() {
  const cvRef    = useRef(null)
  const animRef  = useRef(null)
  const tRef     = useRef(0)
  const wavesRef = useRef([])

  const [vs, setVs]       = useState(30)   // source speed m/s
  const [vo, setVo]       = useState(0)    // observer speed m/s
  const [f0, setF0]       = useState(440)  // source freq Hz
  const [v_sound] = useState(340)          // speed of sound
  const [sourceDir, setSourceDir] = useState(1)    // +1 toward observer, -1 away
  const [obsDir, setObsDir]       = useState(-1)   // -1 toward source, +1 away

  const EMIT_INTERVAL = 18  // frames between wave emissions
  const frameRef = useRef(0)

  const f_obs = f0 * (v_sound + vo * (-obsDir)) / (v_sound - vs * sourceDir)

  const draw = useCallback(() => {
    const cv = cvRef.current; if (!cv) return
    const ctx = cv.getContext('2d')
    ctx.clearRect(0, 0, W, H)
    tRef.current++
    frameRef.current++

    const srcX0 = 80
    const srcX = srcX0 + (tRef.current * vs * sourceDir * 0.3) % (W - 160)
    const obsX = W - 80

    // Emit wave ring each interval
    if (frameRef.current % EMIT_INTERVAL === 0) {
      wavesRef.current.push({ x: srcX, r: 2, age: 0 })
    }

    // Ground
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(0, H * 0.72); ctx.lineTo(W, H * 0.72); ctx.stroke()

    // Wave circles
    wavesRef.current = wavesRef.current.filter(w => w.r < 300)
    wavesRef.current.forEach(w => {
      w.r += v_sound * 0.1
      w.age++
      const alpha = Math.max(0, 1 - w.r / 200)
      ctx.beginPath(); ctx.arc(w.x, H * 0.55, w.r, 0, 2 * Math.PI)
      ctx.strokeStyle = `rgba(77,182,172,${alpha * 0.6})`
      ctx.lineWidth = 1.2; ctx.stroke()
    })

    // Source (speaker/car)
    const sy = H * 0.55
    ctx.fillStyle = COLOR + 'dd'
    ctx.fillRect(srcX - 14, sy - 12, 28, 24)
    ctx.strokeStyle = COLOR; ctx.lineWidth = 1.5
    ctx.strokeRect(srcX - 14, sy - 12, 28, 24)
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = '9px DM Mono'; ctx.textAlign = 'center'
    ctx.fillText('src', srcX, sy + 4)
    // Direction arrow
    if (vs > 0) {
      const dx = sourceDir * 25
      ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 1.5
      ctx.beginPath(); ctx.moveTo(srcX + (sourceDir > 0 ? 14 : -14), sy); ctx.lineTo(srcX + dx + (sourceDir>0?14:-14), sy); ctx.stroke()
      ctx.fillStyle = '#ffd54f'
      ctx.beginPath()
      ctx.moveTo(srcX + dx + (sourceDir>0?14:-14), sy)
      ctx.lineTo(srcX + dx - sourceDir*7 + (sourceDir>0?14:-14), sy - 5)
      ctx.lineTo(srcX + dx - sourceDir*7 + (sourceDir>0?14:-14), sy + 5)
      ctx.closePath(); ctx.fill()
    }

    // Observer (ear)
    ctx.beginPath(); ctx.arc(obsX, sy, 14, 0, 2 * Math.PI)
    ctx.fillStyle = '#ef5350cc'; ctx.fill()
    ctx.strokeStyle = '#ef5350'; ctx.lineWidth = 1.5; ctx.stroke()
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = '9px DM Mono'; ctx.textAlign = 'center'
    ctx.fillText('obs', obsX, sy + 4)

    // Frequency labels
    ctx.font = '13px DM Mono'; ctx.textAlign = 'center'
    ctx.fillStyle = COLOR
    ctx.fillText(`f₀ = ${f0} Hz`, W/2, 22)
    ctx.fillStyle = f_obs > f0 ? '#66bb6a' : f_obs < f0 ? '#ef5350' : 'rgba(255,255,255,0.5)'
    ctx.fillText(`f_obs = ${f_obs.toFixed(1)} Hz`, W/2, 42)

    // Pitch shift indicator
    const shift = ((f_obs - f0) / f0 * 100).toFixed(1)
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.font = '10px DM Mono'
    ctx.fillText(`Δf = ${shift}%  ${f_obs > f0 ? '▲ Higher' : f_obs < f0 ? '▼ Lower' : '— Same'}`, W/2, 60)

    // Formula display
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.font = '10px DM Mono'; ctx.textAlign = 'center'
    ctx.fillText(`f = f₀ × (v ± v_o) / (v ∓ v_s) = ${f0} × ${(v_sound - vo * obsDir).toFixed(0)} / ${(v_sound - vs * sourceDir).toFixed(0)}`, W/2, H - 12)

    // Wavelength visualization
    const lambda0 = v_sound / f0
    const lambda_obs = v_sound / f_obs
    const barY = H * 0.82
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(50, barY - 8, W - 100, 16)
    // λ₀ ticks
    for (let x = 50; x < W - 50; x += lambda0 * 2) {
      ctx.strokeStyle = COLOR + '55'; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(x, barY - 8); ctx.lineTo(x, barY + 8); ctx.stroke()
    }
    // λ_obs ticks (compressed or expanded)
    for (let x = 50; x < W - 50; x += lambda_obs * 2) {
      ctx.strokeStyle = f_obs > f0 ? '#66bb6a88' : '#ef535088'; ctx.lineWidth = 1.5
      ctx.beginPath(); ctx.moveTo(x, barY - 4); ctx.lineTo(x, barY + 4); ctx.stroke()
    }
    ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.font = '9px DM Mono'; ctx.textAlign = 'left'
    ctx.fillText(`λ₀ = ${lambda0.toFixed(2)} m`, 52, barY + 18)
    ctx.fillStyle = f_obs > f0 ? '#66bb6a88' : '#ef535088'
    ctx.fillText(`λ_obs = ${lambda_obs.toFixed(2)} m`, 160, barY + 18)

  }, [vs, vo, f0, v_sound, sourceDir, obsDir, f_obs])

  useEffect(() => {
    wavesRef.current = []
    tRef.current = 0
    frameRef.current = 0
  }, [vs, vo, f0, sourceDir, obsDir])

  useEffect(() => {
    const loop = () => { draw(); animRef.current = requestAnimationFrame(loop) }
    animRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(animRef.current)
  }, [draw])

  return (
    <SimShell
      title="Doppler Effect"
      desc="Apparent frequency change due to source and observer motion"
      color={COLOR}
      canvas={<canvas ref={cvRef} width={W} height={H} style={{ maxWidth: '100%', borderRadius: 8, background: '#0a0a0e' }} />}
      controls={<>
        <Slider label="Source speed vₛ" value={vs} min={0} max={300} unit=" m/s" onChange={setVs} color={COLOR} />
        <Slider label="Observer speed v₀" value={vo} min={0} max={200} unit=" m/s" onChange={setVo} color="#ef5350" />
        <Slider label="Source frequency f₀" value={f0} min={100} max={2000} unit=" Hz" onChange={setF0} color="#ffd54f" />
        <div>
          <div style={{ fontSize:11, color:'var(--tx-muted)', marginBottom:4 }}>Source direction</div>
          <div style={{ display:'flex', gap:4 }}>
            {[[1,'→ toward obs'],[-1,'← away']].map(([d,l]) => (
              <button key={d} onClick={() => setSourceDir(d)}
                style={{ flex:1, padding:'4px 6px', fontSize:10, borderRadius:4, cursor:'pointer',
                  background: sourceDir===d ? COLOR+'33' : 'var(--bg-glass)',
                  border:`1px solid ${sourceDir===d ? COLOR : 'var(--bd-subtle)'}`,
                  color: sourceDir===d ? COLOR : 'var(--tx-secondary)', fontFamily:'var(--font-mono)' }}>{l}</button>
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontSize:11, color:'var(--tx-muted)', marginBottom:4 }}>Observer direction</div>
          <div style={{ display:'flex', gap:4 }}>
            {[[-1,'← toward src'],[1,'→ away']].map(([d,l]) => (
              <button key={d} onClick={() => setObsDir(d)}
                style={{ flex:1, padding:'4px 6px', fontSize:10, borderRadius:4, cursor:'pointer',
                  background: obsDir===d ? '#ef535033' : 'var(--bg-glass)',
                  border:`1px solid ${obsDir===d ? '#ef5350' : 'var(--bd-subtle)'}`,
                  color: obsDir===d ? '#ef5350' : 'var(--tx-secondary)', fontFamily:'var(--font-mono)' }}>{l}</button>
            ))}
          </div>
        </div>
        <div style={{ borderTop:'1px solid var(--bd-subtle)', paddingTop:10 }}>
          <Readout label="f_obs" value={f_obs.toFixed(2)} unit="Hz" color={f_obs > f0 ? '#66bb6a' : '#ef5350'} />
          <Readout label="Δf" value={(f_obs - f0).toFixed(2)} unit="Hz" />
          <Readout label="v_sound" value={v_sound} unit="m/s" />
        </div>
      </>}
      formulas={<>
        <Formula>f = f₀(v±v₀)/(v∓vₛ)</Formula>
        <Formula>+ observer toward source</Formula>
        <Formula>− source toward observer</Formula>
        <Formula>λ_obs = v/f_obs</Formula>
      </>}
    />
  )
}
