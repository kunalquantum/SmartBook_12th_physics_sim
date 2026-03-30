import React, { useRef, useEffect, useCallback, useState } from 'react'
import SimShell, { Slider, Formula, Readout, Toggle } from '../components/SimShell'

const W = 560, H = 340
const COLOR = '#4fc3f7'

const ISOTOPES = {
  'Carbon-14':   { halfLife: 5730, unit: 'yr', scale: 1 },
  'Iodine-131':  { halfLife: 8.02, unit: 'days', scale: 1 },
  'Uranium-238': { halfLife: 4.47e9, unit: 'yr', scale: 1 },
  'Radon-222':   { halfLife: 3.82, unit: 'days', scale: 1 },
  'Polonium-210':{ halfLife: 138.4, unit: 'days', scale: 1 },
}

export default function RadioactiveDecay() {
  const cvRef   = useRef(null)
  const animRef = useRef(null)
  const tAnimRef = useRef(0)

  const [isotope, setIsotope] = useState('Carbon-14')
  const [N0, setN0]     = useState(1000)
  const [tMax, setTMax] = useState(5)       // number of half-lives shown
  const [animating, setAnimating] = useState(false)
  const [showActivity, setShowActivity] = useState(false)

  const T_half = 1  // normalized (shown as half-lives on x-axis)
  const lambda = Math.LN2 / T_half

  const draw = useCallback((tCurrent) => {
    const cv = cvRef.current; if (!cv) return
    const ctx = cv.getContext('2d')
    ctx.clearRect(0, 0, W, H)

    const gx0=55, gy0=H-45, gw=W-80, gh=H-80

    // Grid
    ctx.strokeStyle='rgba(255,255,255,0.04)'; ctx.lineWidth=1
    for(let i=1;i<=4;i++){
      const y=gy0-i/4*gh
      ctx.beginPath();ctx.moveTo(gx0,y);ctx.lineTo(gx0+gw,y);ctx.stroke()
    }
    for(let i=1;i<=tMax;i++){
      const x=gx0+i/tMax*gw
      ctx.beginPath();ctx.moveTo(x,gy0);ctx.lineTo(x,gy0-gh);ctx.stroke()
    }

    // Axes
    ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1
    ctx.beginPath();ctx.moveTo(gx0,gy0);ctx.lineTo(gx0+gw,gy0);ctx.stroke()
    ctx.beginPath();ctx.moveTo(gx0,gy0);ctx.lineTo(gx0,gy0-gh);ctx.stroke()

    ctx.font='10px DM Mono'; ctx.fillStyle='rgba(255,255,255,0.3)'; ctx.textAlign='center'
    for(let i=0;i<=tMax;i++){
      const x=gx0+i/tMax*gw
      ctx.fillText(`${i}T½`, x, gy0+14)
    }
    ctx.fillStyle='rgba(255,255,255,0.3)'; ctx.textAlign='right'
    ;[1,0.5,0.25,0.125].forEach((frac,i)=>{
      const y=gy0-frac*gh*0.88
      ctx.fillText(`${(frac*100).toFixed(0)}%`, gx0-6, y+3)
    })

    // Axis labels
    ctx.fillStyle='rgba(255,255,255,0.3)'; ctx.textAlign='center'; ctx.font='10px DM Mono'
    ctx.fillText('Time (half-lives)', gx0+gw/2, gy0+30)
    ctx.save(); ctx.translate(14, gy0-gh/2); ctx.rotate(-Math.PI/2)
    ctx.fillText(showActivity ? 'Activity' : 'N / N₀', 0, 0); ctx.restore()

    // Decay curve
    ctx.strokeStyle = COLOR; ctx.lineWidth=2
    ctx.beginPath()
    for(let px=0;px<=gw;px+=1.5){
      const t=px/gw*tMax
      const frac=Math.exp(-lambda*t)
      const A=lambda*frac  // activity
      const val=showActivity?A/lambda:frac
      const y=gy0-val*gh*0.88
      px===0?ctx.moveTo(gx0+px,y):ctx.lineTo(gx0+px,y)
    }
    ctx.stroke()

    // Fill under curve
    ctx.fillStyle=COLOR+'18'
    ctx.beginPath()
    ctx.moveTo(gx0,gy0)
    for(let px=0;px<=gw;px+=1.5){
      const t=px/gw*tMax
      const frac=Math.exp(-lambda*t)
      const A=lambda*frac
      const val=showActivity?A/lambda:frac
      const y=gy0-val*gh*0.88
      ctx.lineTo(gx0+px,y)
    }
    ctx.lineTo(gx0+gw,gy0); ctx.closePath(); ctx.fill()

    // Half-life markers
    ctx.strokeStyle='rgba(245,166,35,0.4)'; ctx.lineWidth=1; ctx.setLineDash([3,3])
    for(let i=1;i<=Math.min(tMax,4);i++){
      const x=gx0+i/tMax*gw
      const frac=Math.pow(0.5,i)
      const y=gy0-frac*gh*0.88
      ctx.beginPath();ctx.moveTo(gx0,y);ctx.lineTo(x,y);ctx.stroke()
      ctx.beginPath();ctx.moveTo(x,gy0);ctx.lineTo(x,y);ctx.stroke()
      ctx.fillStyle='#f5a623aa';ctx.font='9px DM Mono';ctx.textAlign='center';ctx.setLineDash([])
      ctx.fillText(`${(frac*100).toFixed(1)}%`,x,y-6)
    }
    ctx.setLineDash([])

    // Animated current time marker
    if(tCurrent > 0 && tCurrent <= tMax){
      const cx2=gx0+tCurrent/tMax*gw
      const frac=Math.exp(-lambda*tCurrent)
      const cy=gy0-frac*gh*0.88
      ctx.strokeStyle=COLOR+'aa'; ctx.lineWidth=1.5; ctx.setLineDash([])
      ctx.beginPath();ctx.moveTo(cx2,gy0);ctx.lineTo(cx2,cy);ctx.stroke()
      ctx.beginPath();ctx.arc(cx2,cy,5,0,2*Math.PI)
      ctx.fillStyle=COLOR; ctx.fill()
      const Ncurr=Math.round(N0*frac)
      ctx.fillStyle=COLOR; ctx.font='11px DM Mono'; ctx.textAlign='left'
      ctx.fillText(`N = ${Ncurr}`, cx2+8, cy-4)
    }

    // Title
    ctx.fillStyle='rgba(255,255,255,0.5)'; ctx.font='11px DM Mono'; ctx.textAlign='left'
    ctx.fillText(isotope, gx0, 18)
    const iso=ISOTOPES[isotope]
    ctx.fillText(`T½ = ${iso.halfLife} ${iso.unit}`, gx0, 32)

    // Atom grid (right side mini visual)
    const gridX=gx0+gw+12, gridY=40, cols=8, rows=8
    const total=cols*rows
    const survived=animating&&tCurrent>0 ? Math.round(total*Math.exp(-lambda*tCurrent)) : total
    for(let i=0;i<total;i++){
      const r=Math.floor(i/cols), cc=i%cols
      const alive=i<survived
      ctx.beginPath(); ctx.arc(gridX+cc*10+5, gridY+r*14+5, 3.5, 0, 2*Math.PI)
      ctx.fillStyle=alive?COLOR+'cc':'rgba(255,255,255,0.08)'
      ctx.fill()
    }
    ctx.fillStyle='rgba(255,255,255,0.2)'; ctx.font='9px DM Mono'; ctx.textAlign='center'
    ctx.fillText(`${survived}/${total}`, gridX+40, gridY+rows*14+14)

  }, [isotope, N0, tMax, showActivity, animating, lambda])

  useEffect(()=>{
    if(!animating){ draw(0); return }
    tAnimRef.current=0
    const loop=()=>{
      tAnimRef.current+=0.02
      draw(tAnimRef.current)
      if(tAnimRef.current<tMax) animRef.current=requestAnimationFrame(loop)
      else { setAnimating(false); tAnimRef.current=0 }
    }
    animRef.current=requestAnimationFrame(loop)
    return ()=>cancelAnimationFrame(animRef.current)
  },[draw, animating, tMax])

  useEffect(()=>{ if(!animating) draw(0) },[draw])

  const Nfinal=Math.round(N0*Math.pow(0.5,tMax))

  return (
    <SimShell
      title="Radioactive Decay"
      desc="N = N₀ e^(−λt) — number of undecayed nuclei vs time in half-lives"
      color={COLOR}
      canvas={<canvas ref={cvRef} width={W} height={H} style={{ maxWidth:'100%', borderRadius:8, background:'#0a0a0e' }} />}
      controls={<>
        <div>
          <div style={{ fontSize:11,color:'var(--tx-muted)',textTransform:'uppercase',letterSpacing:'1px',marginBottom:6 }}>Isotope</div>
          {Object.keys(ISOTOPES).map(name=>(
            <button key={name} onClick={()=>setIsotope(name)}
              style={{ display:'block',width:'100%',padding:'4px 8px',marginBottom:3,fontSize:11,borderRadius:4,cursor:'pointer',textAlign:'left',
                background:isotope===name?COLOR+'22':'var(--bg-glass)',
                border:`1px solid ${isotope===name?COLOR:'var(--bd-subtle)'}`,
                color:isotope===name?COLOR:'var(--tx-secondary)',fontFamily:'var(--font-mono)' }}>
              {name}  <span style={{opacity:.5,fontSize:10}}>{ISOTOPES[name].halfLife} {ISOTOPES[name].unit}</span>
            </button>
          ))}
        </div>
        <Slider label="Initial N₀" value={N0} min={100} max={5000} step={100} onChange={setN0} color={COLOR} />
        <Slider label="Range (half-lives)" value={tMax} min={1} max={8} onChange={setTMax} color={COLOR} />
        <Toggle label={showActivity ? 'Show Activity' : 'Show N(t)'} active={showActivity} onClick={()=>setShowActivity(s=>!s)} color={COLOR} />
        <button onClick={()=>setAnimating(true)} style={{ width:'100%',padding:'8px',background:COLOR+'22',border:`1px solid ${COLOR}`,borderRadius:6,color:COLOR,fontSize:12,cursor:'pointer',fontFamily:'var(--font-body)',fontWeight:500 }}>
          ▶ Animate Decay
        </button>
        <div style={{ borderTop:'1px solid var(--bd-subtle)',paddingTop:10 }}>
          <Readout label="λ (decay const)" value={(0.693).toFixed(3)} unit="/ T½" color={COLOR} />
          <Readout label={`N after ${tMax}T½`} value={Nfinal} color="#ff7043" />
          <Readout label="% remaining" value={(Nfinal/N0*100).toFixed(2)} unit="%" />
        </div>
      </>}
      formulas={<>
        <Formula>N = N₀ e^(−λt)</Formula>
        <Formula>T½ = 0.693/λ</Formula>
        <Formula>A = λN = A₀ e^(−λt)</Formula>
        <Formula>N after n half-lives</Formula>
        <Formula>  = N₀ × (1/2)ⁿ</Formula>
      </>}
    />
  )
}
