import { useRef, type PointerEvent } from 'react'

export function HeroMachine() {
  const fieldRef = useRef<HTMLDivElement>(null)

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5
    event.currentTarget.style.setProperty('--machine-x', `${x * 26}px`)
    event.currentTarget.style.setProperty('--machine-y', `${y * 18}px`)
  }

  const resetPointer = () => {
    fieldRef.current?.style.setProperty('--machine-x', '0px')
    fieldRef.current?.style.setProperty('--machine-y', '0px')
  }

  return (
    <div
      className="hero-machine-field"
      ref={fieldRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      aria-hidden="true"
    >
      <div className="hero-machine-axis axis-horizontal" />
      <div className="hero-machine-axis axis-vertical" />
      <svg
        className="hero-machine-mark"
        viewBox="50 50 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          className="machine-part machine-greater"
          d="M60 108.238V102.313L76.3893 95.9652V95.2727L60 88.9248V83L80.0827 91.0023V100.236L60 108.238Z"
        />
        <path
          className="machine-part machine-underscore"
          d="M87.0537 116.548V111.008H110.753V116.548H87.0537Z"
        />
        <path
          className="machine-part machine-star"
          d="M132.036 107.007L127.073 98.5044L127.765 95.8498L130.497 96.0037L137.076 103.352L132.036 107.007ZM123.495 107.007L118.455 103.352L125.034 96.0037L127.765 95.8498L128.458 98.5044L123.495 107.007ZM125.495 97.3503L115.8 95.2343L117.762 89.3095L126.765 93.3106L127.765 95.8498L125.495 97.3503ZM127.765 95.8498L125.649 94.1186L124.649 84.3081H130.881L129.881 94.1186L127.765 95.8498ZM130.035 97.3503L127.765 95.8498L128.765 93.3106L137.768 89.3095L139.73 95.2343L130.035 97.3503Z"
        />
      </svg>
      <div className="hero-machine-legend">
        <span>Human</span>
        <span>Agent</span>
        <span>Shared work</span>
        <span>Unknown</span>
      </div>
      <span className="hero-machine-coordinate">X / 00—?</span>
    </div>
  )
}
