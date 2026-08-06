'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

export function SectionReveal({
  children,
  className = '',
  style,
  id,
}: {
  children: ReactNode
  className?: string
  style?: CSSProperties
  id?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true)
          io.disconnect()
        }
      },
      { threshold: 0.15 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      id={id}
      style={style}
      className={`landing-reveal ${visible ? 'landing-reveal--visible' : ''} ${className}`}
    >
      {children}
    </div>
  )
}
