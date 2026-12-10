'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent, KeyboardEvent } from 'react'
import { SiFastapi, SiNextdotjs, SiNodedotjs, SiPostgresql, SiPython, SiReact, SiSocketdotio, SiTailwindcss, SiTypescript } from 'react-icons/si'
import styles from './billiards.module.css'

const balls = [
  { number: 1, name: 'React', Icon: SiReact, rack: [-1.77, 0], start: [-.65, .55], end: [-0.58, -0.25], href: 'https://react.dev' },
  { number: 2, name: 'Next.js', Icon: SiNextdotjs, rack: [-0.885, -0.51], start: [.7, -.5], end: [-0.34, -0.32], href: 'https://nextjs.org' },
  { number: 3, name: 'TypeScript', Icon: SiTypescript, rack: [-0.885, 0.51], start: [-.65, -.6], end: [-0.1, -0.25], href: 'https://www.typescriptlang.org' },
  { number: 4, name: 'Tailwind', Icon: SiTailwindcss, rack: [0, -1.02], start: [.7, .4], end: [0.14, -0.29], href: 'https://tailwindcss.com' },
  { number: 9, name: 'Node.js', Icon: SiNodedotjs, rack: [0, 0], start: [0, -.85], end: [-0.5, 0.12], href: 'https://nodejs.org' },
  { number: 5, name: 'Python', Icon: SiPython, rack: [0, 1.02], start: [-.75, .1], end: [-0.25, 0.15], href: 'https://www.python.org' },
  { number: 6, name: 'FastAPI', Icon: SiFastapi, rack: [0.885, -0.51], start: [.5, -.75], end: [0.06, 0.12], href: 'https://fastapi.tiangolo.com' },
  { number: 7, name: 'PostgreSQL', Icon: SiPostgresql, rack: [0.885, 0.51], start: [.65, .65], end: [-0.6, 0.34], href: 'https://www.postgresql.org' },
  { number: 8, name: 'Socket.IO', Icon: SiSocketdotio, rack: [1.77, 0], start: [-.25, -.8], end: [-0.04, 0.35], href: 'https://socket.io' },
] as const
type Phase = 'assembling' | 'ready' | 'shooting' | 'broken'

export default function Billiards() {
  const section = useRef<HTMLElement>(null)
  const field = useRef<HTMLDivElement>(null)
  const cue = useRef<HTMLDivElement>(null)
  const phaseRef = useRef<Phase>('assembling')
  const shotTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dragStart = useRef<{ id: number; x: number; pull: number } | null>(null)
  const pull = useRef(0)
  const maxPull = useRef(100)
  const [power, setPower] = useState(0)
  const [pulling, setPulling] = useState(false)
  const setPull = useCallback((value: number) => {
    pull.current = Math.min(maxPull.current, Math.max(0, value))
    field.current?.style.setProperty('--pull', `${pull.current}px`)
    setPower(Math.round(pull.current / maxPull.current * 100))
  }, [])
  const [phase, setPhase] = useState<Phase>('assembling')
  const changePhase = useCallback((next: Phase) => {
    phaseRef.current = next
    setPhase(next)
  }, [])

  useEffect(() => {
    const element = section.current
    const surface = field.current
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
      maxPull.current = Math.max(24, Math.min(120, bounds.width * .14))
      setPull(pull.current)
      surface.style.setProperty('--field-width', `${bounds.width}px`)
      surface.style.setProperty('--field-height', `${bounds.height}px`)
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
  }, [changePhase, setPull])

  function breakRack() {
    if (phaseRef.current !== 'ready' || pull.current / maxPull.current < .35) return
    const duration = Math.round(420 - 120 * pull.current / maxPull.current)
    field.current?.style.setProperty('--shot-duration', `${duration}ms`)
    dragStart.current = null
    setPull(0)
    setPulling(false)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      changePhase('broken')
      return
    }
    changePhase('shooting')
    shotTimer.current = setTimeout(() => changePhase('broken'), duration)
  }

  function cancelPull() {
    dragStart.current = null
    setPull(0)
    setPulling(false)
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    if (dragStart.current?.id !== event.pointerId) return
    setPull(dragStart.current.pull + dragStart.current.x - event.clientX)
    dragStart.current = null
    setPulling(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    if (pull.current / maxPull.current >= .35) breakRack()
    else setPull(0)
  }

  function keyboardPull(event: KeyboardEvent<HTMLDivElement>) {
    if (phaseRef.current !== 'ready') return
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'Enter', ' ', 'Escape'].includes(event.key)) return
    event.preventDefault()
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') setPull(pull.current + maxPull.current / 10)
    else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') setPull(pull.current - maxPull.current / 10)
    else if (event.key === 'Home' || event.key === 'Escape') cancelPull()
    else if (event.key === 'End') setPull(maxPull.current)
    else breakRack()
  }

  function reset() {
    if (shotTimer.current) clearTimeout(shotTimer.current)
    field.current?.style.setProperty('--rack-progress', '1')
    cancelPull()
    changePhase('ready')
    requestAnimationFrame(() => cue.current?.focus({ preventScroll: true }))
  }

  return <section ref={section} className={styles.scrollScene} aria-labelledby="billiards-title" data-phase={phase}>
    <div className={styles.sticky}>
      <div className={styles.heading}><div><p>A different kind of stack</p><h2 id="billiards-title">Let’s break it down.</h2></div><p>Nine balls. Nine tools.<br />One way to see what I work with.</p></div>
      <div ref={field} data-pulling={pulling} className={`${styles.field} ${styles[phase] || ''}`}>
        {balls.map(ball => <a key={ball.number} className={styles.ball} href={ball.href} target="_blank" rel="noopener noreferrer" aria-label={`${ball.name} documentation`} aria-hidden={phase !== 'broken'} tabIndex={phase === 'broken' ? 0 : -1} style={{ '--rack-x': `calc(var(--ball-size) * ${ball.rack[0]})`, '--rack-y': `calc(var(--ball-size) * ${ball.rack[1]})`, '--start-x': `calc(var(--field-width, 800px) * ${ball.start[0]})`, '--start-y': `calc(var(--field-height, 400px) * ${ball.start[1]})`, '--scatter-x': `calc(var(--field-width, 800px) * ${ball.end[0]})`, '--scatter-y': `calc(var(--field-height, 400px) * ${ball.end[1]})`, '--spin': `${360 + ball.number * 360}deg` } as CSSProperties}><span className={styles.sphere}><span className={styles.techFace}><ball.Icon aria-hidden="true" /></span></span><span className={styles.ballName}>{ball.name}</span></a>)}
        <div ref={cue} className={styles.cueHandle} role="slider" tabIndex={phase === 'ready' ? 0 : -1} aria-label="Cue stick power" aria-valuemin={0} aria-valuemax={100} aria-valuenow={power} aria-valuetext={`${power}% pulled. Pull left, then release to break.`} aria-orientation="horizontal" aria-disabled={phase !== 'ready'} aria-describedby="cue-instructions" onKeyDown={keyboardPull} onBlur={cancelPull}
          onPointerDown={event => { if (phaseRef.current !== 'ready' || dragStart.current || !event.isPrimary || event.button !== 0) return; event.currentTarget.focus({ preventScroll: true }); dragStart.current = { id: event.pointerId, x: event.clientX, pull: pull.current }; setPulling(true); event.currentTarget.setPointerCapture(event.pointerId) }}
          onPointerMove={event => { if (dragStart.current?.id !== event.pointerId) return; setPull(dragStart.current.pull + dragStart.current.x - event.clientX) }}
          onPointerUp={release} onPointerCancel={cancelPull} onLostPointerCapture={() => { if (dragStart.current) cancelPull() }}><span className={styles.cueStick} aria-hidden="true" /></div>
        <div className={styles.cueBall} aria-hidden="true" />
        <span className={styles.swipeHint} aria-hidden="true">←<span>{power >= 35 ? `Release · ${power}%` : 'Pull the stick left'}</span></span>
      </div>
      <div className={styles.controls}><p id="cue-instructions" role="status">{phase === 'assembling' ? 'Scroll a little further to rack the balls.' : phase === 'ready' ? 'Pull the stick left, then release. Keyboard: ← to pull, Enter to shoot, Esc to cancel.' : phase === 'shooting' ? 'Here comes the break…' : 'That’s my stack. Select a tool to open its docs.'}</p>{phase === 'broken' && <button type="button" onClick={reset}>Rack again<span aria-hidden="true">↺</span></button>}</div>
    </div>
  </section>
}
