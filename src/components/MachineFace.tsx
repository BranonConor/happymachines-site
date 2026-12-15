import { useEffect, useRef, useState } from 'react'

const expressions = ['>_*', '>‿*', '>_*', '>°*']

export function MachineFace() {
  const faceRef = useRef<HTMLDivElement>(null)
  const [expression, setExpression] = useState(expressions[0])

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return

    const interval = window.setInterval(() => {
      setExpression((current) => {
        const next = (expressions.indexOf(current) + 1) % expressions.length
        return expressions[next]
      })
    }, 2400)

    return () => window.clearInterval(interval)
  }, [])

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2
    faceRef.current?.style.setProperty('--face-x', `${x * 9}px`)
    faceRef.current?.style.setProperty('--face-y', `${y * 7}px`)
  }

  const resetFace = () => {
    faceRef.current?.style.setProperty('--face-x', '0px')
    faceRef.current?.style.setProperty('--face-y', '0px')
  }

  return (
    <div
      className="machine-face"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetFace}
      ref={faceRef}
      aria-label="HappyMachines terminal face"
      role="img"
    >
      <div className="face-chrome">
        <span>HM_OS</span>
        <span className="face-status">live</span>
      </div>
      <div className="face-stage">
        <span className="face-expression" aria-hidden="true">
          {expression}
        </span>
        <span className="face-prompt">move pointer / machine is listening</span>
      </div>
      <div className="face-readout" aria-hidden="true">
        <span>taste</span>
        <span className="readout-line" />
        <span>capability</span>
      </div>
    </div>
  )
}
