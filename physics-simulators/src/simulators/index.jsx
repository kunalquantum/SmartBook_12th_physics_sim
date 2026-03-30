import React, { lazy, Suspense } from 'react'

const SHM             = lazy(() => import('./SHM'))
const YDSE            = lazy(() => import('./YDSE'))
const Photoelectric   = lazy(() => import('./Photoelectric'))
const LCR             = lazy(() => import('./LCR'))
const BohrModel       = lazy(() => import('./BohrModel'))
const RadioactiveDecay= lazy(() => import('./RadioactiveDecay'))
const LogicGates      = lazy(() => import('./LogicGates'))
const Pendulum        = lazy(() => import('./Pendulum'))
const StandingWaves   = lazy(() => import('./StandingWaves'))
const CircularMotion  = lazy(() => import('./CircularMotion'))
const Doppler         = lazy(() => import('./Doppler'))
const Bernoulli       = lazy(() => import('./Bernoulli'))

const Placeholder = ({ title, color }) => (
  <div style={{ display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
    height:'100%',gap:16,padding:40 }}>
    <div style={{ width:60,height:60,borderRadius:'50%',background:color+'22',
      border:`2px solid ${color}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:24 }}>⚗</div>
    <div style={{ fontFamily:'var(--font-display)',fontSize:22,color:'var(--tx-bright)',textAlign:'center' }}>{title}</div>
    <div style={{ fontSize:13,color:'var(--tx-muted)',textAlign:'center',maxWidth:360,lineHeight:1.6 }}>
      Select another simulator from the sidebar to explore. More simulators coming soon.
    </div>
  </div>
)

const MAP = {
  'shm':               <SHM />,
  'ydse':              <YDSE />,
  'photoelectric':     <Photoelectric />,
  'lcr':               <LCR />,
  'bohr-model':        <BohrModel />,
  'radioactive-decay': <RadioactiveDecay />,
  'logic-gates':       <LogicGates />,
  'pendulum':          <Pendulum />,
  'standing-waves':    <StandingWaves />,
  'circular-motion':   <CircularMotion />,
  'doppler':           <Doppler />,
  'bernoulli':         <Bernoulli />,

  'moment-of-inertia': <Placeholder title="Moment of Inertia" color="#6f7bff" />,
  'angular-momentum':  <Placeholder title="Angular Momentum" color="#6f7bff" />,
  'rolling-motion':    <Placeholder title="Rolling Motion" color="#6f7bff" />,
  'terminal-velocity': <Placeholder title="Terminal Velocity" color="#00c9a7" />,
  'surface-tension':   <Placeholder title="Surface Tension & Capillary" color="#00c9a7" />,
  'maxwell-speed':     <Placeholder title="Maxwell Speed Distribution" color="#ff7043" />,
  'blackbody':         <Placeholder title="Blackbody Radiation" color="#ff7043" />,
  'pv-diagram':        <Placeholder title="P-V Diagram Explorer" color="#ff8a65" />,
  'carnot-engine':     <Placeholder title="Carnot Engine" color="#ff8a65" />,
  'resonance':         <Placeholder title="Forced Oscillations & Resonance" color="#b39ddb" />,
  'beats':             <Placeholder title="Beats" color="#4db6ac" />,
  'diffraction':       <Placeholder title="Single Slit Diffraction" color="#29b6f6" />,
  'polarization':      <Placeholder title="Malus's Law / Polarization" color="#29b6f6" />,
  'electric-field':    <Placeholder title="Gauss' Law Fields" color="#ffd54f" />,
  'capacitor':         <Placeholder title="Capacitor Explorer" color="#ffd54f" />,
  'wheatstone':        <Placeholder title="Wheatstone Bridge" color="#a5d6a7" />,
  'potentiometer':     <Placeholder title="Potentiometer" color="#a5d6a7" />,
  'biot-savart':       <Placeholder title="Biot-Savart Law" color="#ef5350" />,
  'cyclotron':         <Placeholder title="Cyclotron" color="#ef5350" />,
  'faraday':           <Placeholder title="Faraday's Law" color="#ce93d8" />,
  'transformer':       <Placeholder title="Transformer" color="#ce93d8" />,
  'phasor':            <Placeholder title="Phasor Diagram" color="#80cbc4" />,
  'de-broglie':        <Placeholder title="de Broglie Wavelength" color="#66bb6a" />,
  'pn-junction':       <Placeholder title="P-N Junction" color="#ec407a" />,
  'transistor':        <Placeholder title="Transistor CE Mode" color="#ec407a" />,
}

const Loading = () => (
  <div style={{ display:'flex',alignItems:'center',justifyContent:'center',height:'100%',
    color:'var(--tx-muted)',fontFamily:'var(--font-mono)',fontSize:13 }}>
    loading simulator…
  </div>
)

export default function SimulatorView({ id }) {
  if (!id) return (
    <div style={{ display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
      height:'100%',gap:12,color:'var(--tx-muted)' }}>
      <div style={{ fontSize:56,opacity:0.1 }}>⚛</div>
      <div style={{ fontFamily:'var(--font-display)',fontSize:22,color:'var(--tx-secondary)' }}>
        Select a simulator
      </div>
      <div style={{ fontSize:13,maxWidth:300,textAlign:'center',lineHeight:1.6 }}>
        Choose any chapter from the sidebar, then pick a topic to launch its dedicated simulator
      </div>
      <div style={{ display:'flex',gap:8,flexWrap:'wrap',justifyContent:'center',maxWidth:400,marginTop:8 }}>
        {['shm','ydse','photoelectric','lcr','bohr-model','radioactive-decay','logic-gates',
          'pendulum','standing-waves','circular-motion','doppler','bernoulli'].map(id2 => (
          <span key={id2} style={{ fontSize:10,padding:'3px 8px',borderRadius:4,
            background:'rgba(255,255,255,0.05)',color:'var(--tx-muted)',fontFamily:'var(--font-mono)' }}>
            {id2}
          </span>
        ))}
      </div>
    </div>
  )
  const el = MAP[id]
  if (!el) return <Placeholder title={id} color="#555" />
  return <Suspense fallback={<Loading />}>{el}</Suspense>
}
