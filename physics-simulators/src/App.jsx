import React, { useState, useCallback } from 'react'
import { CHAPTERS } from './data/chapters'
import SimulatorView from './simulators/index'
import styles from './App.module.css'

export default function App() {
  const [activeSimId, setActiveSimId]       = useState(null)
  const [activeChapterId, setActiveChapterId] = useState(null)
  const [expandedChapters, setExpandedChapters] = useState(new Set(['ch05', 'ch07']))
  const [search, setSearch] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const toggleChapter = useCallback((id) => {
    setExpandedChapters(prev => {
      const n = new Set(prev)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }, [])

  const selectSim = (chId, simId) => {
    setActiveChapterId(chId)
    setActiveSimId(simId)
    setSidebarOpen(false)
  }

  const activeSim = CHAPTERS.flatMap(ch => ch.simulators).find(s => s.id === activeSimId)

  const filtered = search.trim()
    ? CHAPTERS.map(ch => ({
        ...ch,
        simulators: ch.simulators.filter(s =>
          s.name.toLowerCase().includes(search.toLowerCase()) ||
          s.desc.toLowerCase().includes(search.toLowerCase()) ||
          ch.name.toLowerCase().includes(search.toLowerCase())
        )
      })).filter(ch => ch.simulators.length > 0)
    : CHAPTERS

  return (
    <div className={styles.app}>
      {/* ── Mobile overlay ── */}
      {sidebarOpen && <div className={styles.overlay} onClick={() => setSidebarOpen(false)} />}

      {/* ── Sidebar ── */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sidebarTop}>
          <div className={styles.brand}>
            <div className={styles.brandMark}>⚛</div>
            <div>
              <div className={styles.brandTitle}>Physics Lab</div>
              <div className={styles.brandSub}>HSC Class 12 · Maharashtra</div>
            </div>
          </div>
          <div className={styles.searchWrap}>
            <span className={styles.searchIcon}>⌕</span>
            <input
              className={styles.searchInput}
              type="text"
              placeholder="Search simulators…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && <button className={styles.searchClear} onClick={() => setSearch('')}>✕</button>}
          </div>
          <div className={styles.simCount}>
            {CHAPTERS.reduce((a, c) => a + c.simulators.length, 0)} simulators · 15 chapters
          </div>
        </div>

        <nav className={styles.nav}>
          {filtered.map(ch => {
            const expanded = expandedChapters.has(ch.id) || !!search
            return (
              <div key={ch.id} className={styles.chapterBlock}>
                <button
                  className={`${styles.chapterBtn} ${activeChapterId === ch.id ? styles.chapterBtnActive : ''}`}
                  onClick={() => toggleChapter(ch.id)}
                  style={{ '--ch': ch.color }}
                >
                  <span className={styles.chNum} style={{ background: ch.color }}>{ch.num}</span>
                  <span className={styles.chName}>{ch.name}</span>
                  <span className={`${styles.chArr} ${expanded ? styles.chArrOpen : ''}`}>›</span>
                </button>

                {expanded && (
                  <div className={styles.simList}>
                    {ch.simulators.map(sim => (
                      <button
                        key={sim.id}
                        className={`${styles.simBtn} ${activeSimId === sim.id ? styles.simBtnActive : ''}`}
                        style={{ '--ch': ch.color }}
                        onClick={() => selectSim(ch.id, sim.id)}
                      >
                        <div className={styles.simBtnDot} style={{ background: activeSimId === sim.id ? ch.color : 'transparent', borderColor: ch.color }} />
                        <div>
                          <div className={styles.simBtnName}>{sim.name}</div>
                          <div className={styles.simBtnDesc}>{sim.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </nav>
      </aside>

      {/* ── Main ── */}
      <div className={styles.main}>
        {/* Topbar */}
        <div className={styles.topbar}>
          <button className={styles.menuBtn} onClick={() => setSidebarOpen(s => !s)}>
            <span />
            <span />
            <span />
          </button>
          <div className={styles.topbarTitle}>
            {activeSim
              ? <><span className={styles.topbarChapter}>{CHAPTERS.find(c => c.id === activeChapterId)?.name}</span><span className={styles.topbarSep}>›</span><span>{activeSim.name}</span></>
              : <span style={{ color: 'var(--tx-muted)' }}>HSC Physics Simulators</span>
            }
          </div>
        </div>

        {/* Simulator area */}
        <div className={styles.simArea}>
          <SimulatorView id={activeSimId} />
        </div>
      </div>
    </div>
  )
}
