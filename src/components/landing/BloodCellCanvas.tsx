'use client'

import { useEffect, useRef } from 'react'

interface Cell {
  x: number
  y: number
  vx: number
  vy: number
  depth: number // 0.32–1.0 — scales size, opacity, drift speed, parallax
  type: 'rbc' | 'wbc' | 'platelet'
  size: number
  squash: number // RBC vertical squash factor
  phase: number
  wobbleSpeed: number
  rotation: number
  rotSpeed: number
}

export function BloodCellCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const scrollYRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    let animationId: number
    let cells: Cell[] = []
    let W = window.innerWidth
    let H = window.innerHeight

    function resize() {
      if (!canvas || !ctx) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = window.innerWidth
      H = window.innerHeight
      canvas.width = Math.floor(W * dpr)
      canvas.height = Math.floor(H * dpr)
      canvas.style.width = `${W}px`
      canvas.style.height = `${H}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function createCells() {
      // Density scales with viewport width so cells stay evenly spread.
      const count = Math.min(56, Math.max(34, Math.round((W * H) / 34000)))
      cells = []
      for (let i = 0; i < count; i++) {
        const rand = Math.random()
        const type: Cell['type'] =
          rand < 0.7 ? 'rbc' : rand < 0.86 ? 'wbc' : 'platelet'
        const depth = 0.32 + Math.random() * 0.68
        const baseSize =
          type === 'rbc'
            ? 16 + Math.random() * 16
            : type === 'wbc'
              ? 15 + Math.random() * 12
              : 2.5 + Math.random() * 3.5

        // Distribute evenly across the FULL viewport using a jittered grid so
        // cells never clump in one corner.
        const cols = Math.ceil(Math.sqrt(count * (W / H)))
        const rows = Math.ceil(count / cols)
        const col = i % cols
        const row = Math.floor(i / cols)
        const cellW = W / cols
        const cellH = H / rows

        cells.push({
          x: col * cellW + Math.random() * cellW,
          y: row * cellH + Math.random() * cellH,
          vx: (Math.random() - 0.5) * 0.28 * depth,
          vy: (Math.random() - 0.5) * 0.28 * depth,
          depth,
          type,
          size: baseSize * depth,
          squash: 0.66 + Math.random() * 0.12,
          phase: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.003 + Math.random() * 0.004,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.004 * depth,
        })
      }
    }

    // Text sits in the upper band (hero headline / subhead). Fade cells there
    // so copy stays legible. Returns a 0.32–1 multiplier by vertical position.
    function legibility(y: number): number {
      const band = H * 0.92
      if (y >= band) return 1
      return 0.32 + 0.68 * Math.max(0, y / band)
    }

    function drawRBC(
      ctx: CanvasRenderingContext2D,
      cell: Cell,
      t: number,
      leg: number
    ) {
      const wobble = Math.sin(t * cell.wobbleSpeed + cell.phase) * 0.07
      const rx = cell.size * (1 + wobble)
      const ry = cell.size * cell.squash * (1 - wobble * 0.5)
      const a = (0.12 + cell.depth * 0.26) * leg

      ctx.save()
      ctx.translate(cell.x, cell.y)
      ctx.rotate(cell.rotation)

      // Body — dark biconcave center → bright rim → transparent
      const grd = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx)
      grd.addColorStop(0, `rgba(120, 22, 32, ${a * 0.95})`)
      grd.addColorStop(0.5, `rgba(178, 40, 55, ${a})`)
      grd.addColorStop(0.82, `rgba(240, 104, 118, ${a})`)
      grd.addColorStop(1, 'rgba(240, 104, 118, 0)')

      ctx.beginPath()
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
      ctx.fillStyle = grd
      ctx.fill()

      // Biconcave dimple
      ctx.beginPath()
      ctx.ellipse(0, 0, rx * 0.34, ry * 0.34, 0, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(10, 6, 7, ${a * 0.55})`
      ctx.fill()

      // Faint pink edge stroke
      ctx.beginPath()
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(240, 158, 150, ${a * 0.45})`
      ctx.lineWidth = 0.6
      ctx.stroke()

      ctx.restore()
    }

    function drawWBC(
      ctx: CanvasRenderingContext2D,
      cell: Cell,
      t: number,
      leg: number
    ) {
      const wobble = Math.sin(t * cell.wobbleSpeed + cell.phase) * 0.05
      const r = cell.size * (1 + wobble)
      const a = (0.07 + cell.depth * 0.11) * leg

      ctx.save()
      ctx.translate(cell.x, cell.y)

      // Pale lavender translucent body
      const grd = ctx.createRadialGradient(-r * 0.2, -r * 0.2, 0, 0, 0, r)
      grd.addColorStop(0, `rgba(214, 200, 244, ${a * 0.9})`)
      grd.addColorStop(0.6, `rgba(176, 156, 226, ${a * 0.5})`)
      grd.addColorStop(1, 'rgba(176, 156, 226, 0)')

      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.fillStyle = grd
      ctx.fill()

      // Off-center nucleus
      ctx.beginPath()
      ctx.arc(r * 0.24, -r * 0.12, r * 0.4, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(132, 100, 194, ${a * 1.25})`
      ctx.fill()

      ctx.restore()
    }

    function drawPlatelet(
      ctx: CanvasRenderingContext2D,
      cell: Cell,
      leg: number
    ) {
      const a = (0.28 + cell.depth * 0.42) * leg
      ctx.save()
      ctx.translate(cell.x, cell.y)
      ctx.rotate(cell.rotation)
      ctx.beginPath()
      ctx.ellipse(0, 0, cell.size, cell.size * 0.62, 0, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(224, 169, 74, ${a})`
      ctx.fill()
      ctx.restore()
    }

    let t = 0
    function animate() {
      if (!canvas || !ctx) return
      ctx.clearRect(0, 0, W, H)
      t += prefersReducedMotion ? 0 : 1
      const scroll = scrollYRef.current

      for (const cell of cells) {
        if (!prefersReducedMotion) {
          cell.x += cell.vx
          cell.y += cell.vy
          cell.rotation += cell.rotSpeed

          // Horizontal wrap
          if (cell.x < -cell.size * 2) cell.x = W + cell.size
          if (cell.x > W + cell.size * 2) cell.x = -cell.size
          // Vertical wrap
          if (cell.y < -cell.size * 2) cell.y = H + cell.size
          if (cell.y > H + cell.size * 2) cell.y = -cell.size
        }

        // Deeper cells parallax-scroll faster; wrap within viewport.
        const parallax = prefersReducedMotion
          ? 0
          : (scroll * cell.depth * 0.05) % H
        const renderY = ((((cell.y - parallax) % H) + H) % H)

        const leg = legibility(renderY)
        const saved = cell.y
        cell.y = renderY

        if (cell.type === 'rbc') drawRBC(ctx, cell, t, leg)
        else if (cell.type === 'wbc') drawWBC(ctx, cell, t, leg)
        else drawPlatelet(ctx, cell, leg)

        cell.y = saved
      }

      animationId = requestAnimationFrame(animate)
    }

    resize()
    createCells()
    animate()

    const handleResize = () => {
      resize()
      createCells()
    }
    const handleScroll = () => {
      scrollYRef.current = window.scrollY
    }

    window.addEventListener('resize', handleResize)
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  )
}
