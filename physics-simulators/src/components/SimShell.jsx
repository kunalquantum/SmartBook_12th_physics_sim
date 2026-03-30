import React from 'react'
import styles from './SimShell.module.css'

export default function SimShell({ title, desc, color, controls, canvas, formulas }) {
  return (
    <div className={styles.shell}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.dot} style={{ background: color }} />
          <div>
            <h2 className={styles.title}>{title}</h2>
            <p className={styles.desc}>{desc}</p>
          </div>
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.canvas}>{canvas}</div>
        <div className={styles.sidebar}>
          <div className={styles.controls}>
            <div className={styles.controlsTitle}>Controls</div>
            {controls}
          </div>
          {formulas && (
            <div className={styles.formulas}>
              <div className={styles.formulasTitle}>Key Relations</div>
              {formulas}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Slider sub-component
export function Slider({ label, value, min, max, step=1, unit='', onChange, color='#f5a623' }) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div className={styles.sliderWrap}>
      <div className={styles.sliderLabel}>
        <span>{label}</span>
        <span className={styles.sliderVal} style={{ color }}>{typeof value === 'number' ? (Number.isInteger(value) ? value : value.toFixed(2)) : value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step}
        value={value} onChange={e => onChange(+e.target.value)}
        style={{ '--pct': pct + '%', '--acc': color }}
      />
      <div className={styles.sliderRange}><span>{min}{unit}</span><span>{max}{unit}</span></div>
    </div>
  )
}

// Formula display
export function Formula({ children }) {
  return <div className={styles.formula}>{children}</div>
}

// Readout display  
export function Readout({ label, value, unit='', color }) {
  return (
    <div className={styles.readout}>
      <span className={styles.readoutLabel}>{label}</span>
      <span className={styles.readoutVal} style={color ? { color } : {}}>
        {typeof value === 'number' ? (Math.abs(value) < 0.001 && value !== 0 ? value.toExponential(2) : value.toFixed(3)) : value}
        {unit && <span className={styles.readoutUnit}> {unit}</span>}
      </span>
    </div>
  )
}

// Toggle button
export function Toggle({ label, active, onClick, color='#f5a623' }) {
  return (
    <button
      onClick={onClick}
      className={styles.toggle}
      style={active ? { background: color + '22', borderColor: color, color } : {}}
    >{label}</button>
  )
}
