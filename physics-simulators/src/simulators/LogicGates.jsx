import React, { useState } from 'react'
import SimShell, { Formula } from '../components/SimShell'

const COLOR = '#ec407a'

const GATES = [
  { id:'AND',  fn:(a,b)=>a&&b,  sym:'A·B',   desc:'Output HIGH only if BOTH inputs are HIGH' },
  { id:'OR',   fn:(a,b)=>a||b,  sym:'A+B',   desc:'Output HIGH if ANY input is HIGH' },
  { id:'NOT',  fn:(a,_)=>!a,    sym:"Ā",     desc:'Inverts the input (single input)' },
  { id:'NAND', fn:(a,b)=>!(a&&b),sym:"(A·B)'", desc:'NOT AND — universal gate' },
  { id:'NOR',  fn:(a,b)=>!(a||b),sym:"(A+B)'", desc:'NOT OR — universal gate' },
  { id:'XOR',  fn:(a,b)=>a!==b, sym:'A⊕B',   desc:'Output HIGH only if inputs DIFFER' },
  { id:'XNOR', fn:(a,b)=>a===b, sym:"(A⊕B)'", desc:'Output HIGH only if inputs are SAME' },
]

const GateSymbol = ({ type, A, B, out, color }) => {
  const h = 80, w = 100
  const inA = [0, 25], inB = [0, 55], outP = [w, 40]
  const body = type === 'NOT'
    ? `M20 15 L20 65 L70 40 Z`
    : type === 'AND' || type === 'NAND'
    ? `M20 15 L50 15 Q80 15 80 40 Q80 65 50 65 L20 65 Z`
    : `M20 15 Q50 15 75 40 Q50 65 20 65 Q35 40 20 15 Z`
  const bubble = type === 'NOT' || type === 'NAND' || type === 'NOR' || type === 'XNOR'

  const inColor = (v) => v ? '#66bb6a' : '#ef5350'

  return (
    <svg width={w + 40} height={h + 20} viewBox={`-20 0 ${w+40} ${h+20}`}>
      {/* Input wires */}
      <line x1={-20} y1={inA[1]} x2={20} y2={inA[1]} stroke={inColor(A)} strokeWidth={2} />
      {type !== 'NOT' && <line x1={-20} y1={inB[1]} x2={20} y2={inB[1]} stroke={inColor(B)} strokeWidth={2} />}
      {/* Body */}
      <path d={body} fill={color + '22'} stroke={color} strokeWidth={1.5} />
      {/* XOR extra arc */}
      {(type==='XOR'||type==='XNOR') && <path d="M15 15 Q30 40 15 65" fill="none" stroke={color} strokeWidth={1.5}/>}
      {/* Bubble */}
      {bubble && <circle cx={outP[0] + 5} cy={outP[1]} r={5} fill={color + '33'} stroke={color} strokeWidth={1.5} />}
      {/* Output wire */}
      <line x1={outP[0] + (bubble ? 10 : 0)} y1={outP[1]} x2={outP[0] + 30} y2={outP[1]} stroke={inColor(out)} strokeWidth={2} />
      {/* Dots */}
      <circle cx={-20} cy={inA[1]} r={5} fill={inColor(A)} />
      {type !== 'NOT' && <circle cx={-20} cy={inB[1]} r={5} fill={inColor(B)} />}
      <circle cx={outP[0] + 30} cy={outP[1]} r={5} fill={inColor(out)} />
      {/* Labels */}
      <text x={-16} y={inA[1] - 6} fontSize={9} fill="rgba(255,255,255,0.5)" fontFamily="DM Mono">A</text>
      {type !== 'NOT' && <text x={-16} y={inB[1] - 6} fontSize={9} fill="rgba(255,255,255,0.5)" fontFamily="DM Mono">B</text>}
      <text x={outP[0] + 33} y={outP[1] + 4} fontSize={9} fill={inColor(out)} fontFamily="DM Mono">Y={out?'1':'0'}</text>
    </svg>
  )
}

const TruthTable = ({ gate, inputs }) => {
  const rows = gate.id === 'NOT'
    ? [[false],[true]]
    : [[false,false],[false,true],[true,false],[true,true]]
  const [iA, iB] = inputs
  return (
    <table style={{ width:'100%', borderCollapse:'collapse', fontFamily:'var(--font-mono)', fontSize:12 }}>
      <thead>
        <tr>
          <th style={{ padding:'4px 8px', color:'var(--tx-muted)', borderBottom:'1px solid var(--bd-subtle)', textAlign:'center' }}>A</th>
          {gate.id !== 'NOT' && <th style={{ padding:'4px 8px', color:'var(--tx-muted)', borderBottom:'1px solid var(--bd-subtle)', textAlign:'center' }}>B</th>}
          <th style={{ padding:'4px 8px', color:'var(--tx-muted)', borderBottom:'1px solid var(--bd-subtle)', textAlign:'center' }}>Y</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => {
          const [a, b=false] = row
          const out = gate.fn(a, b)
          const isCurrent = a === iA && (gate.id === 'NOT' || b === iB)
          return (
            <tr key={i} style={{ background: isCurrent ? gate.id === 'NOT' ? '#ec407a15' : '#ec407a15' : 'transparent' }}>
              <td style={{ padding:'5px 8px', textAlign:'center', color: a ? '#66bb6a' : '#ef5350', fontWeight: isCurrent ? 600 : 400 }}>{a?'1':'0'}</td>
              {gate.id !== 'NOT' && <td style={{ padding:'5px 8px', textAlign:'center', color: b ? '#66bb6a' : '#ef5350', fontWeight: isCurrent ? 600 : 400 }}>{b?'1':'0'}</td>}
              <td style={{ padding:'5px 8px', textAlign:'center', color: out ? '#66bb6a' : '#ef5350', fontWeight: 600 }}>{out?'1':'0'}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

export default function LogicGates() {
  const [gateId, setGateId] = useState('AND')
  const [A, setA] = useState(false)
  const [B, setB] = useState(false)

  const gate = GATES.find(g => g.id === gateId)
  const out  = gate.fn(A, B)

  return (
    <SimShell
      title="Logic Gate Builder"
      desc="AND, OR, NOT, NAND, NOR, XOR — truth tables and live output"
      color={COLOR}
      canvas={
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:28, width:'100%', padding:10 }}>
          {/* Gate selector */}
          <div style={{ display:'flex', gap:8, flexWrap:'wrap', justifyContent:'center' }}>
            {GATES.map(g => (
              <button key={g.id} onClick={() => setGateId(g.id)}
                style={{ padding:'6px 14px', borderRadius:6, cursor:'pointer', fontSize:12, fontFamily:'var(--font-mono)',
                  background: gateId===g.id ? COLOR+'33' : 'var(--bg-glass)',
                  border:`1px solid ${gateId===g.id ? COLOR : 'var(--bd-subtle)'}`,
                  color: gateId===g.id ? COLOR : 'var(--tx-secondary)' }}>
                {g.id}
              </button>
            ))}
          </div>

          {/* Main area */}
          <div style={{ display:'flex', gap:32, alignItems:'center', flexWrap:'wrap', justifyContent:'center' }}>
            {/* Input toggles */}
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              {['A','B'].map((lbl, i) => {
                if (lbl === 'B' && gate.id === 'NOT') return null
                const val = lbl === 'A' ? A : B
                const toggle = lbl === 'A' ? setA : setB
                return (
                  <button key={lbl} onClick={() => toggle(v => !v)}
                    style={{ width:80, height:56, borderRadius:10, cursor:'pointer', fontSize:22, fontFamily:'var(--font-mono)',
                      background: val ? '#66bb6a33' : '#ef535033',
                      border:`2px solid ${val ? '#66bb6a' : '#ef5350'}`,
                      color: val ? '#66bb6a' : '#ef5350',
                      display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:2 }}>
                    <span style={{ fontSize:10, opacity:0.6 }}>{lbl}</span>
                    <span>{val ? '1' : '0'}</span>
                  </button>
                )
              })}
            </div>

            {/* Gate SVG */}
            <div style={{ background:'var(--bg-glass)', borderRadius:12, padding:'12px 16px', border:'1px solid var(--bd-subtle)' }}>
              <GateSymbol type={gateId} A={A} B={B} out={out} color={COLOR} />
              <div style={{ textAlign:'center', marginTop:4 }}>
                <span style={{ fontSize:11, color:'var(--tx-muted)', fontFamily:'var(--font-mono)' }}>{gate.id}  Y = {gate.sym}</span>
              </div>
            </div>

            {/* Output */}
            <div style={{ width:80, height:56, borderRadius:10, background: out ? '#66bb6a33' : '#ef535033',
              border:`2px solid ${out ? '#66bb6a' : '#ef5350'}`, display:'flex', flexDirection:'column',
              alignItems:'center', justifyContent:'center', gap:2 }}>
              <span style={{ fontSize:10, opacity:0.6, color: out ? '#66bb6a' : '#ef5350', fontFamily:'var(--font-mono)' }}>Y</span>
              <span style={{ fontSize:22, color: out ? '#66bb6a' : '#ef5350', fontFamily:'var(--font-mono)', fontWeight:600 }}>{out?'1':'0'}</span>
            </div>
          </div>

          {/* Gate desc */}
          <p style={{ fontSize:12, color:'var(--tx-secondary)', textAlign:'center', maxWidth:400 }}>{gate.desc}</p>

          {/* Truth table */}
          <div style={{ background:'var(--bg-glass)', border:'1px solid var(--bd-subtle)', borderRadius:8, overflow:'hidden', width:'100%', maxWidth:280 }}>
            <div style={{ padding:'8px 12px', borderBottom:'1px solid var(--bd-subtle)', fontSize:10, color:'var(--tx-muted)', textTransform:'uppercase', letterSpacing:'1px' }}>Truth Table</div>
            <TruthTable gate={gate} inputs={[A, B]} />
          </div>
        </div>
      }
      controls={<>
        <div style={{ fontSize:11,color:'var(--tx-muted)',marginBottom:6 }}>Click A/B buttons in the canvas to toggle inputs</div>
        <div style={{ background:'var(--bg-glass)',border:'1px solid var(--bd-subtle)',borderRadius:8,padding:10 }}>
          <div style={{ fontSize:11,color:'var(--tx-muted)',marginBottom:6 }}>Current state</div>
          {[['A', A, '#66bb6a','#ef5350'],['B', gate.id!=='NOT'?B:null,'#66bb6a','#ef5350'],['Y', out,'#66bb6a','#ef5350']].map(([l,v,c1,c2])=>
            v===null?null:(
              <div key={l} style={{ display:'flex',justifyContent:'space-between',padding:'4px 0',borderBottom:'1px solid var(--bd-subtle)' }}>
                <span style={{ fontSize:12,color:'var(--tx-muted)',fontFamily:'var(--font-mono)' }}>{l}</span>
                <span style={{ fontSize:13,fontFamily:'var(--font-mono)',color:v?c1:c2,fontWeight:600 }}>{v?'HIGH (1)':'LOW (0)'}</span>
              </div>
            )
          )}
        </div>
        <div style={{ fontSize:11,color:'var(--tx-muted)',marginTop:4 }}>
          <strong style={{ color:'var(--tx-secondary)' }}>Universal gates:</strong><br/>
          NAND and NOR can implement any other gate
        </div>
      </>}
      formulas={<>
        <Formula>AND:  Y = A · B</Formula>
        <Formula>OR:   Y = A + B</Formula>
        <Formula>NOT:  Y = A'</Formula>
        <Formula>NAND: Y = (A·B)'</Formula>
        <Formula>XOR:  Y = A ⊕ B</Formula>
      </>}
    />
  )
}
