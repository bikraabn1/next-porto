'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import { SiFastapi, SiNextdotjs, SiNodedotjs, SiPostgresql, SiPython, SiReact, SiSocketdotio, SiTailwindcss, SiTypescript } from 'react-icons/si'
import styles from './billiards.module.css'

const balls = [
  { number: 1, name: 'React', Icon: SiReact, color: '#e6ad16', rack: [0, 1.77], start: [-.65, .55], end: [-.32, -.23], href: 'https://react.dev' },
  { number: 2, name: 'Next.js', Icon: SiNextdotjs, color: '#214caa', rack: [-.51, .885], start: [.7, -.5], end: [-.03, -.29], href: 'https://nextjs.org' },
  { number: 3, name: 'TypeScript', Icon: SiTypescript, color: '#c83e3b', rack: [.51, .885], start: [-.65, -.6], end: [.3, -.22], href: 'https://www.typescriptlang.org' },
  { number: 4, name: 'Tailwind', Icon: SiTailwindcss, color: '#7149a5', rack: [-1.02, 0], start: [.7, .4], end: [-.22, .01], href: 'https://tailwindcss.com' },
  { number: 9, name: 'Node.js', Icon: SiNodedotjs, color: '#e6ad16', rack: [0, 0], start: [0, -.85], end: [.12, -.01], href: 'https://nodejs.org' },
  { number: 5, name: 'Python', Icon: SiPython, color: '#e17629', rack: [1.02, 0], start: [-.75, .1], end: [.35, .18], href: 'https://www.python.org' },
  { number: 6, name: 'FastAPI', Icon: SiFastapi, color: '#247250', rack: [-.51, -.885], start: [.5, -.75], end: [-.34, .28], href: 'https://fastapi.tiangolo.com' },
  { number: 7, name: 'PostgreSQL', Icon: SiPostgresql, color: '#7a283b', rack: [.51, -.885], start: [.65, .65], end: [-.03, .32], href: 'https://www.postgresql.org' },
  { number: 8, name: 'Socket.IO', Icon: SiSocketdotio, color: '#20272a', rack: [0, -1.77], start: [-.25, -.8], end: [.24, .36], href: 'https://socket.io' },
] as const
type Phase = 'assembling' | 'ready' | 'shooting' | 'broken'

export default function Billiards() {
  const section = useRef<HTMLElement>(null)
  const table = useRef<HTMLDivElement>(null)
  const phaseRef = useRef<Phase>('assembling')
  const shotTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dragStart = useRef<number | null>(null)
  const dragDistance = useRef(0)
  const [phase, setPhase] = useState<Phase>('assembling')
  const changePhase = useCallback((next: Phase) => {
    phaseRef.current = next
    setPhase(next)
  }, [])

  useEffect(() => {
    const element = section.current
    const surface = table.current
    if (!element || !surface) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    const update = () => {
      frame = 0
      if (phaseRef.current !== 'assembling') return
      const progress = reduced.matches ? 1 : Math.min(1, Math.max(0, (window.innerHeight * .95 - element.getBoundingClientRect().top) / (window.innerHeight * .7)))
      surface.style.setProperty('--rack-progress', String(1 - (1 - progress) ** 3))
      if (progress >= 1) changePhase('ready')
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    const resize = new ResizeObserver(entries => {
      const bounds = entries[0].contentRect
      surface.style.setProperty('--table-width', `${bounds.width}px`)
      surface.style.setProperty('--table-height', `${bounds.height}px`)
      schedule()
    })
    resize.observe(surface)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    reduced.addEventListener('change', schedule)
    schedule()
    return () => {
      resize.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      reduced.removeEventListener('change', schedule)
      cancelAnimationFrame(frame)
      if (shotTimer.current) clearTimeout(shotTimer.current)
    }
  }, [changePhase])

  function breakRack() {
    if (phaseRef.current !== 'ready') return
    dragStart.current = null
    dragDistance.current = 0
    table.current?.style.setProperty('--drag', '0')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      changePhase('broken')
      return
    }
    changePhase('shooting')
    shotTimer.current = setTimeout(() => changePhase('broken'), 380)
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    if (dragStart.current === null) return
    const distance = dragStart.current - event.clientY
    dragStart.current = null
    table.current?.style.setProperty('--drag', '0')
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    if (distance >= 24) breakRack()
  }

  function reset() {
    if (shotTimer.current) clearTimeout(shotTimer.current)
    table.current?.style.setProperty('--rack-progress', '1')
    table.current?.style.setProperty('--drag', '0')
    changePhase('ready')
  }

  return <section ref={section} className={styles.scrollScene} aria-labelledby="billiards-title" data-phase={phase}>
    <div className={styles.sticky}>
      <div className={styles.heading}><div><p>A different kind of stack</p><h2 id="billiards-title">Let’s break it down.</h2></div><p>Nine balls. Nine tools.<br />One way to see what I work with.</p></div>
      <div ref={table} className={`${styles.table} ${styles[phase]}`}>
        <div className={styles.rails} aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
        <span className={styles.tableCaption} aria-hidden="true">Bikra’s nine-ball stack</span>
        <svg className={styles.rack} viewBox="0 0 180 240" fill="none" aria-hidden="true"><path d="M90 7 174 120 90 233 6 120Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><path d="M90 19 165 120 90 221 15 120Z" stroke="currentColor" strokeOpacity=".3" /></svg>
        {balls.map(ball => <a key={ball.number} className={`${styles.ball} ${ball.number === 9 ? styles.striped : ''}`} href={ball.href} target="_blank" rel="noopener noreferrer" aria-label={`${ball.name} documentation`} aria-hidden={phase !== 'broken'} tabIndex={phase === 'broken' ? 0 : -1} style={{ '--ball-color': ball.color, '--rack-x': `calc(var(--ball-size) * ${ball.rack[0]})`, '--rack-y': `calc(var(--ball-size) * ${ball.rack[1]})`, '--start-x': `calc(var(--table-width, 800px) * ${ball.start[0]})`, '--start-y': `calc(var(--table-height, 500px) * ${ball.start[1]})`, '--scatter-x': `calc(var(--table-width, 800px) * ${ball.end[0]})`, '--scatter-y': `calc(var(--table-height, 500px) * ${ball.end[1]})`, '--spin': `${360 + ball.number * 360}deg` } as CSSProperties}><span className={styles.numberFace}>{ball.number}</span><span className={styles.techFace}><ball.Icon aria-hidden="true" /></span><span className={styles.ballName}>{ball.name}</span></a>)}
        <div className={styles.cueStick} aria-hidden="true" />
        <button className={styles.cueBall} type="button" aria-label="Break the rack: swipe up or press Enter" disabled={phase !== 'ready'} onClick={breakRack} onPointerDown={event => { if (phaseRef.current !== 'ready') return; dragStart.current = event.clientY; event.currentTarget.setPointerCapture(event.pointerId) }} onPointerMove={event => { if (dragStart.current === null) return; dragDistance.current = Math.min(140, Math.max(0, dragStart.current - event.clientY)); table.current?.style.setProperty('--drag', String(dragDistance.current)) }} onPointerUp={release} onPointerCancel={() => { dragStart.current = null; table.current?.style.setProperty('--drag', '0') }} />
        <span className={styles.swipeHint} aria-hidden="true">↑<span>Swipe up</span></span>
      </div>
      <div className={styles.controls}><p role="status">{phase === 'assembling' ? 'Scroll a little further to rack the balls.' : phase === 'ready' ? 'Swipe up on the white ball, or take the shot below.' : phase === 'shooting' ? 'Here comes the break…' : 'That’s my stack. Select a tool to open its docs.'}</p><button type="button" disabled={phase === 'assembling' || phase === 'shooting'} onClick={phase === 'broken' ? reset : breakRack}>{phase === 'broken' ? 'Rack again' : 'Break the rack'}<span aria-hidden="true">{phase === 'broken' ? '↺' : '↗'}</span></button></div>
    </div>
  </section>
}
