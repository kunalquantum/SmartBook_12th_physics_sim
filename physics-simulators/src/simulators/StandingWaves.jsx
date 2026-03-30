import React, { useRef, useEffect, useCallback, useState } from 'react'
import SimShell, { Slider, Formula, Readout, Toggle } from '../components/SimShell'

const W = 560, H = 340
const COLOR = '#4db6ac'

export default function StandingWaves() {
  const cvRef   = useRef(null)
  const animRef = useRef(null)
  const tRef    = useRef(0)

  const [mode, setMode]     = useState('string')   // string | open | closed
  const [harmonic, setHarmonic] = useState(1)
  const [freq, setFreq]     = useState(440)
  const [amp, setAmp]       = useState(50)
  const [speed, setSpeed]   = useState(1)
  const [showComponents, setShowComponents] = useState(false)

  const L_px = 440   // length in pixels

  const nLoops = mode === 'closed' ? (harmonic * 2 - 1) / 2 : harmonic
  // For string: n half-wavelengths fit in L
  // For open pipe: n half-wavelengths
  // For closed pipe: (2n-1)/4 wavelengths = odd harmonics only

  const fn = mode === 'string' || mode === 'open'
    ? harmonic
    : harmonic * 2 - 1   // closed: 1st, 3rd, 5th…

  const waveNum = (fn * Math.PI) / (L_px / 2)   // k

  const draw = useCallback(() => {
    const cv = cvRef.current; if (!cv) return
    const ctx = cv.getContext('2d')
    ctx.clearRect(0, 0, W, H)
    tRef.current += 0.04 * speed

    const y0 = H * 0.42
    const x0 = (W - L_px) / 2
    const ω  = freq * 0.01

    // walls / boundaries
    const drawWall = (x, open) => {
      if (open) {
        ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 1; ctx.setLineDash([3,3])
        ctx.beginPath(); ctx.moveTo(x, y0 - amp - 20); ctx.lineTo(x, y0 + amp + 20); ctx.stroke()
        ctx.setLineDash([])
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.12)'
        ctx.fillRect(x - 5, y0 - amp - 20, 10, amp * 2 + 40)
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2
        ctx.beginPath(); ctx.moveTo(x, y0 - amp - 20); ctx.lineTo(x, y0 + amp + 20); ctx.stroke()
      }
    }

    // Left wall always fixed (node), right wall depends on type
    drawWall(x0, false)
    drawWall(x0 + L_px, mode === 'open')

    // Component waves (forward + backward)
    if (showComponents) {
      const drawTravelling = (dir, color) => {
        ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.globalAlpha = 0.4
        ctx.beginPath()
        for (let px = 0; px <= L_px; px += 2) {
          const x = x0 + px
          const phase = waveNum * px - dir * ω * tRef.current
          const y = y0 - amp * Math.sin(phase)
          px === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
        }
        ctx.stroke()
        ctx.globalAlpha = 1
      }
      drawTravelling(1, '#6f7bff')
      drawTravelling(-1, '#ff7043')
    }

    // Standing wave
    const envelope = []
    ctx.strokeStyle = COLOR; ctx.lineWidth = 2.5
    ctx.beginPath()
    for (let px = 0; px <= L_px; px += 1.5) {
      const x = x0 + px
      const spatial = mode === 'closed'
        ? Math.sin((fn * Math.PI * px) / L_px)
        : Math.sin((fn * Math.PI * px) / L_px)
      const temporal = Math.cos(ω * tRef.current)
      const y = y0 - amp * spatial * temporal
      envelope.push({ x, maxAmp: Math.abs(amp * spatial) })
      px <= 1.5 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    }
    ctx.stroke()

    // Envelope (max displacement)
    ctx.strokeStyle = COLOR + '33'; ctx.lineWidth = 1; ctx.setLineDash([2,2])
    ctx.beginPath()
    envelope.forEach((pt, i) => {
      i === 0 ? ctx.moveTo(pt.x, y0 - pt.maxAmp) : ctx.lineTo(pt.x, y0 - pt.maxAmp)
    })
    ctx.stroke()
    ctx.beginPath()
    envelope.forEach((pt, i) => {
      i === 0 ? ctx.moveTo(pt.x, y0 + pt.maxAmp) : ctx.lineTo(pt.x, y0 + pt.maxAmp)
    })
    ctx.stroke()
    ctx.setLineDash([])

    // Nodes & antinodes
    const numNodes = mode === 'closed' ? fn : fn + 1
    const numAntinodes = fn
    for (let i = 0; i < numNodes; i++) {
      const px = (i / fn) * L_px
      const x = x0 + px
      ctx.beginPath(); ctx.arc(x, y0, 5, 0, 2*Math.PI)
      ctx.fillStyle = '#ef5350'; ctx.fill()
    }
    for (let i = 0; i < numAntinodes; i++) {
      const px = ((i + 0.5) / fn) * L_px
      const x = x0 + px
      ctx.beginPath(); ctx.arc(x, y0, 5, 0, 2*Math.PI)
      ctx.fillStyle = '#66bb6a'; ctx.fill()
    }

    // Labels
    ctx.font = '9px DM Mono'; ctx.textAlign = 'center'
    ctx.fillStyle = '#ef535099'
    for (let i = 0; i < numNodes; i++) {
      const px = (i / fn) * L_px
      ctx.fillText('N', x0 + px, y0 + amp + 28)
    }
    ctx.fillStyle = '#66bb6a99'
    for (let i = 0; i < numAntinodes; i++) {
      const px = ((i + 0.5) / fn) * L_px
      ctx.fillText('A', x0 + px, y0 - amp - 14)
    }

    // Length label
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(x0, y0 + amp + 42); ctx.lineTo(x0 + L_px, y0 + amp + 42); ctx.stroke()
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.font = '10px DM Mono'; ctx.textAlign = 'center'
    ctx.fillText('L', x0 + L_px/2, y0 + amp + 54)

    // Mode label
    ctx.font = '11px DM Mono'; ctx.textAlign = 'left'
    ctx.fillStyle = COLOR
    const modeLabel = mode === 'string' ? `String — n = ${harmonic}` :
                      mode === 'open'   ? `Open pipe — n = ${harmonic}` :
                      `Closed pipe — n = ${fn} (odd only)`
    ctx.fillText(modeLabel, 16, 20)
    ctx.fillStyle = 'rgba(255,255,255,0.3)'
    ctx.fillText(`λ = 2L/${fn}    nodes: ${numNodes}    antinodes: ${numAntinodes}`, 16, 36)

  }, [mode, harmonic, freq, amp, speed, showComponents, fn, waveNum])

  useEffect(() => {
    const loop = () => { draw(); animRef.current = requestAnimationFrame(loop) }
    animRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(animRef.current)
  }, [draw])

  const lambda = (2 * L_px) / fn
  const f_n = mode === 'closed' ? `f${harmonic} = ${fn}v/4L` : `f${harmonic} = ${fn}v/2L`

  return (
    <SimShell
      title="Standing Waves"
      desc="String and pipe harmonics — nodes, antinodes, mode shapes"
      color={COLOR}
      canvas={<canvas ref={cvRef} width={W} height={H} style={{ maxWidth: '100%', borderRadius: 8, background: '#0a0a0e' }} />}
      controls={<>
        <div>
          <div style={{ fontSize: 11, color: 'var(--tx-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 6 }}>System</div>
          {[['string', 'String (fixed–fixed)'], ['open', 'Open pipe (open–open)'], ['closed', 'Closed pipe (closed–open)']].map(([id, label]) => (
            <button key={id} onClick={() => { setMode(id); setHarmonic(1) }}
              style={{ display: 'block', width: '100%', padding: '5px 8px', marginBottom: 3, fontSize: 11,
                borderRadius: 4, cursor: 'pointer', textAlign: 'left',
                background: mode === id ? COLOR + '22' : 'var(--bg-glass)',
                border: `1px solid ${mode === id ? COLOR : 'var(--bd-subtle)'}`,
                color: mode === id ? COLOR : 'var(--tx-secondary)', fontFamily: 'var(--font-mono)' }}>
              {label}
            </button>
          ))}
        </div>
        <div>
          <div style={{ fontSize: 11, color: 'var(--tx-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 6 }}>
            Harmonic n {mode === 'closed' ? '(→ odd overtones)' : ''}
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            {[1,2,3,4,5].map(n => (
              <button key={n} onClick={() => setHarmonic(n)}
                style={{ flex: 1, padding: '6px 2px', fontSize: 12, borderRadius: 4, cursor: 'pointer',
                  background: harmonic === n ? COLOR + '33' : 'var(--bg-glass)',
                  border: `1px solid ${harmonic === n ? COLOR : 'var(--bd-subtle)'}`,
                  color: harmonic === n ? COLOR : 'var(--tx-secondary)', fontFamily: 'var(--font-mono)' }}>
                {n}
              </button>
            ))}
          </div>
        </div>
        <Slider label="Amplitude" value={amp} min={10} max={80} onChange={setAmp} color={COLOR} />
        <Slider label="Speed" value={speed} min={0.1} max={3} step={0.1} onChange={setSpeed} color={COLOR} />
        <Toggle label="Show components" active={showComponents} onClick={() => setShowComponents(s => !s)} color="#6f7bff" />
        <div style={{ borderTop: '1px solid var(--bd-subtle)', paddingTop: 10 }}>
          <Readout label="Harmonic #" value={fn} color={COLOR} />
          <Readout label="Nodes" value={mode === 'closed' ? fn : fn + 1} color="#ef5350" />
          <Readout label="Antinodes" value={fn} color="#66bb6a" />
          <Readout label="λ (rel.)" value={(2 / fn).toFixed(3)} unit="× 2L" />
        </div>
      </>}
      formulas={<>
        <Formula>String/Open: fₙ = nv/2L</Formula>
        <Formula>Closed: fₙ = (2n-1)v/4L</Formula>
        <Formula>λₙ = 2L/n  (string)</Formula>
        <Formula>n = nodes − 1</Formula>
        <Formula>n = antinodes</Formula>
      </>}
    />
  )
}
