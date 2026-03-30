// ═══════════════════════════════════════════════
//   Simulator Registry — all 16 chapters
// ═══════════════════════════════════════════════

export const CHAPTERS = [
  {
    id: 'ch01', num: '01', name: 'Rotational Dynamics',
    color: '#6f7bff', icon: '⚙',
    simulators: [
      { id: 'circular-motion',    name: 'Circular Motion',         desc: 'Centripetal force, banking, conical pendulum' },
      { id: 'moment-of-inertia',  name: 'Moment of Inertia',       desc: 'MI of ring, disc, sphere — parallel & perpendicular axes' },
      { id: 'angular-momentum',   name: 'Angular Momentum',        desc: 'Torque, conservation, spinning objects' },
      { id: 'rolling-motion',     name: 'Rolling on Incline',      desc: 'KE comparison for different rolling bodies' },
    ]
  },
  {
    id: 'ch02', num: '02', name: 'Mechanical Properties of Fluids',
    color: '#00c9a7', icon: '💧',
    simulators: [
      { id: 'bernoulli',         name: "Bernoulli's Theorem",      desc: 'Venturimeter, flow speed vs pressure' },
      { id: 'terminal-velocity', name: 'Terminal Velocity',        desc: 'Stokes\' law, drag vs weight' },
      { id: 'surface-tension',   name: 'Surface Tension & Capillary', desc: 'Capillary rise vs radius' },
    ]
  },
  {
    id: 'ch03', num: '03', name: 'Kinetic Theory & Radiation',
    color: '#ff7043', icon: '⚗',
    simulators: [
      { id: 'maxwell-speed',   name: 'Maxwell Speed Distribution', desc: 'RMS, mean, most probable speeds vs temperature' },
      { id: 'blackbody',       name: 'Blackbody Radiation',        desc: 'Stefan-Boltzmann, Wien — emission vs temperature' },
    ]
  },
  {
    id: 'ch04', num: '04', name: 'Thermodynamics',
    color: '#ff8a65', icon: '🔥',
    simulators: [
      { id: 'pv-diagram',    name: 'P-V Diagram Explorer',    desc: 'Isothermal, adiabatic, isobaric, isochoric' },
      { id: 'carnot-engine', name: 'Carnot Engine',           desc: 'Efficiency, hot/cold reservoir temperatures' },
    ]
  },
  {
    id: 'ch05', num: '05', name: 'Oscillations',
    color: '#b39ddb', icon: '〰',
    simulators: [
      { id: 'shm',           name: 'SHM Visualizer',          desc: 'Displacement, velocity, acceleration, energy graphs' },
      { id: 'pendulum',      name: 'Simple Pendulum',         desc: 'Period vs length, gravity, damping' },
      { id: 'resonance',     name: 'Forced Oscillations',     desc: 'Resonance, Q-factor, damping ratio' },
    ]
  },
  {
    id: 'ch06', num: '06', name: 'Superposition of Waves',
    color: '#4db6ac', icon: '🎵',
    simulators: [
      { id: 'standing-waves', name: 'Standing Waves',          desc: 'String & pipe harmonics, nodes, antinodes' },
      { id: 'beats',          name: 'Beats',                   desc: 'Beat frequency, superposition of two frequencies' },
      { id: 'doppler',        name: 'Doppler Effect',          desc: 'Source/observer motion, apparent frequency' },
    ]
  },
  {
    id: 'ch07', num: '07', name: 'Wave Optics',
    color: '#29b6f6', icon: '🌈',
    simulators: [
      { id: 'ydse',          name: "Young's Double Slit",      desc: 'Fringe width, λ, D, d sliders' },
      { id: 'diffraction',   name: 'Single Slit Diffraction',  desc: 'Intensity pattern vs slit width and wavelength' },
      { id: 'polarization',  name: 'Malus\'s Law',             desc: "Brewster's angle, transmitted intensity vs angle" },
    ]
  },
  {
    id: 'ch08', num: '08', name: 'Electrostatics',
    color: '#ffd54f', icon: '⚡',
    simulators: [
      { id: 'electric-field',  name: 'Gauss\' Law Fields',     desc: 'E-field for plane, cylinder, sphere charges' },
      { id: 'capacitor',       name: 'Capacitor Explorer',     desc: 'Capacitance, energy, effect of dielectric' },
    ]
  },
  {
    id: 'ch09', num: '09', name: 'Current Electricity',
    color: '#a5d6a7', icon: '🔌',
    simulators: [
      { id: 'wheatstone',    name: 'Wheatstone Bridge',        desc: 'Balance condition, galvanometer deflection' },
      { id: 'potentiometer', name: 'Potentiometer',            desc: 'EMF comparison, internal resistance measurement' },
    ]
  },
  {
    id: 'ch10', num: '10', name: 'Magnetic Fields',
    color: '#ef5350', icon: '🧲',
    simulators: [
      { id: 'biot-savart',   name: 'Biot-Savart Law',         desc: 'B-field from wire, loop, solenoid' },
      { id: 'cyclotron',     name: 'Cyclotron',               desc: 'Particle path, cyclotron frequency, radius' },
    ]
  },
  {
    id: 'ch12', num: '12', name: 'Electromagnetic Induction',
    color: '#ce93d8', icon: '🔁',
    simulators: [
      { id: 'faraday',       name: 'Faraday\'s Law',          desc: 'EMF vs rate of flux change, Lenz\'s law' },
      { id: 'transformer',   name: 'Transformer',             desc: 'Turn ratio, step-up/step-down, efficiency' },
    ]
  },
  {
    id: 'ch13', num: '13', name: 'AC Circuits',
    color: '#80cbc4', icon: '〜',
    simulators: [
      { id: 'lcr',           name: 'LCR Series Resonance',    desc: 'Impedance, resonant frequency, Q-factor' },
      { id: 'phasor',        name: 'Phasor Diagram',          desc: 'VR, VL, VC, phase angle, power factor' },
    ]
  },
  {
    id: 'ch14', num: '14', name: 'Dual Nature',
    color: '#66bb6a', icon: '⚛',
    simulators: [
      { id: 'photoelectric', name: 'Photoelectric Effect',    desc: 'Einstein equation, stopping potential, work function' },
      { id: 'de-broglie',    name: 'de Broglie Wavelength',   desc: 'Wavelength vs mass, velocity, voltage' },
    ]
  },
  {
    id: 'ch15', num: '15', name: 'Atoms & Nuclei',
    color: '#4fc3f7', icon: '☢',
    simulators: [
      { id: 'bohr-model',    name: 'Bohr Model',              desc: 'Energy levels, spectral lines, photon emission' },
      { id: 'radioactive-decay', name: 'Radioactive Decay',   desc: 'N vs t, half-life, decay constant' },
    ]
  },
  {
    id: 'ch16', num: '16', name: 'Semiconductor Devices',
    color: '#ec407a', icon: '💻',
    simulators: [
      { id: 'pn-junction',   name: 'P-N Junction',            desc: 'Depletion region, forward/reverse IV curve' },
      { id: 'transistor',    name: 'Transistor CE Mode',      desc: 'Input/output characteristics, current gain β' },
      { id: 'logic-gates',   name: 'Logic Gate Builder',      desc: 'AND, OR, NOT, NAND, NOR — truth tables' },
    ]
  },
]
