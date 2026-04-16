import Matter from 'matter-js'
import { useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

export type FallingTextTrigger = 'auto' | 'scroll' | 'click' | 'hover'

export type FallingTextProps = {
  text?: string
  highlightWords?: string[]
  /** 追加到高亮词上的 class（默认 primary + semibold） */
  highlightClass?: string
  trigger?: FallingTextTrigger
  backgroundColor?: string
  wireframes?: boolean
  gravity?: number
  mouseConstraintStiffness?: number
  fontSize?: string
  className?: string
  /** 供 Intl.Segmenter 分词（中文/英文等），不传则用浏览器语言 */
  segmentLocale?: string
}

const {
  Bodies,
  Body,
  Engine,
  Events,
  Mouse,
  MouseConstraint,
  Runner,
  World,
} = Matter

function tokenizeDisplayText(raw: string, locale: string): string[] {
  const s = raw.replace(/\s+/g, ' ').trim()
  if (!s) return []

  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    try {
      const seg = new Intl.Segmenter(locale, { granularity: 'word' })
      const parts = [...seg.segment(s)]
        .filter((part) => part.isWordLike)
        .map((part) => part.segment)
      if (parts.length > 0) return parts
    } catch {
      /* fall through */
    }
  }

  const tokens: string[] = []
  const re = /[\u4e00-\u9fff]|[a-zA-Z][a-zA-Z0-9'-]*|\d+(?:\.\d+)?/g
  let m: RegExpExecArray | null
  while ((m = re.exec(s)) !== null) {
    tokens.push(m[0])
  }
  return tokens.length > 0 ? tokens : s.split(' ').filter(Boolean)
}

function wordIsHighlighted(word: string, highlightWords: string[]): boolean {
  const stripped = word.replace(
    /^[\s"'“”‘’.,!?;:()[\]{}]+|[\s"'“”‘’.,!?;:()[\]{}]+$/g,
    '',
  )
  if (!stripped) return false
  const lower = stripped.toLowerCase()
  return highlightWords.some((hw) => {
    const h = hw.trim()
    if (!h) return false
    const hl = h.toLowerCase()
    if (lower === hl) return true
    if (lower.startsWith(hl) || lower.endsWith(hl)) return true
    return h.length >= 2 && stripped.includes(h)
  })
}

/**
 * Matter.js 文字下落/拖拽互动（灵感来自 React Bits FallingText）。
 * 词块 `pointer-events: none`，鼠标由容器上的 MouseConstraint 拾取刚体。
 */
export function FallingText({
  text = '',
  highlightWords = [],
  highlightClass,
  trigger = 'auto',
  backgroundColor = 'transparent',
  wireframes = false,
  gravity = 1,
  fontSize = '1rem',
  mouseConstraintStiffness = 0.2,
  className,
  segmentLocale,
}: FallingTextProps) {
  void backgroundColor
  void wireframes
  const containerRef = useRef<HTMLDivElement | null>(null)
  const textRef = useRef<HTMLDivElement | null>(null)

  const [effectStarted, setEffectStarted] = useState(trigger === 'auto')
  const locale =
    segmentLocale ??
    (typeof navigator !== 'undefined' ? navigator.language : 'en')

  const buildSpans = useCallback(() => {
    const el = textRef.current
    if (!el) return
    el.replaceChildren()
    const tokens = tokenizeDisplayText(text, locale)
    for (const word of tokens) {
      const span = document.createElement('span')
      span.textContent = word
      span.className = cn(
        'inline-block max-w-none select-none px-[3px] align-top leading-snug pointer-events-none',
        wordIsHighlighted(word, highlightWords) &&
          (highlightClass ?? 'font-semibold text-primary'),
      )
      el.appendChild(span)
    }
  }, [text, highlightWords, highlightClass, locale])

  useEffect(() => {
    buildSpans()
  }, [buildSpans])

  useEffect(() => {
    if (trigger !== 'scroll' || !containerRef.current) return
    const node = containerRef.current
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setEffectStarted(true)
          observer.disconnect()
        }
      },
      { threshold: 0.12 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [trigger])

  useEffect(() => {
    if (!effectStarted) return
    const container = containerRef.current
    const textHost = textRef.current
    if (!container || !textHost) return

    const containerRect = container.getBoundingClientRect()
    const hostRect = textHost.getBoundingClientRect()
    const hostDx = hostRect.left - containerRect.left
    const hostDy = hostRect.top - containerRect.top
    const width = containerRect.width
    const height = containerRect.height
    if (width <= 0 || height <= 0) return

    const engine = Engine.create()
    engine.world.gravity.y = gravity

    const boundaryOpts = {
      isStatic: true,
      render: { visible: false },
    } as const
    const thick = 60
    const floor = Bodies.rectangle(
      width / 2,
      height + thick / 2,
      width * 2,
      thick,
      boundaryOpts,
    )
    const leftWall = Bodies.rectangle(
      -thick / 2,
      height / 2,
      thick,
      height * 2,
      boundaryOpts,
    )
    const rightWall = Bodies.rectangle(
      width + thick / 2,
      height / 2,
      thick,
      height * 2,
      boundaryOpts,
    )
    const ceiling = Bodies.rectangle(
      width / 2,
      -thick / 2,
      width * 2,
      thick,
      boundaryOpts,
    )

    const wordSpans = textHost.querySelectorAll('span')
    type WordBody = { elem: HTMLElement; body: Matter.Body }
    const wordBodies: WordBody[] = []

    wordSpans.forEach((elem) => {
      const el = elem as HTMLElement
      const rect = el.getBoundingClientRect()
      const cx = rect.left - containerRect.left + rect.width / 2
      const cy = rect.top - containerRect.top + rect.height / 2
      const body = Bodies.rectangle(
        cx,
        cy,
        Math.max(rect.width, 4),
        Math.max(rect.height, 4),
        {
          restitution: 0.75,
          friction: 0.18,
          frictionAir: 0.012,
          render: { visible: false },
        },
      )
      Body.setVelocity(body, {
        x: (Math.random() - 0.5) * 4,
        y: Math.random() * 0.5,
      })
      Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.06)
      wordBodies.push({ elem: el, body })
    })

    wordBodies.forEach(({ elem, body }) => {
      elem.style.position = 'absolute'
      elem.style.left = `${body.position.x - hostDx}px`
      elem.style.top = `${body.position.y - hostDy}px`
      elem.style.transform = `translate(-50%, -50%) rotate(${body.angle}rad)`
    })

    const mouse = Mouse.create(container)
    const mouseConstraint = MouseConstraint.create(engine, {
      mouse,
      constraint: {
        stiffness: mouseConstraintStiffness,
        render: { visible: false },
      },
    })

    World.add(engine.world, [
      floor,
      leftWall,
      rightWall,
      ceiling,
      mouseConstraint,
      ...wordBodies.map((wb) => wb.body),
    ])

    const syncDom = () => {
      wordBodies.forEach(({ body, elem }) => {
        const { x, y } = body.position
        elem.style.left = `${x - hostDx}px`
        elem.style.top = `${y - hostDy}px`
        elem.style.transform = `translate(-50%, -50%) rotate(${body.angle}rad)`
      })
    }

    Events.on(engine, 'afterUpdate', syncDom)

    const runner = Runner.create()
    Runner.run(runner, engine)

    return () => {
      Events.off(engine, 'afterUpdate', syncDom)
      Runner.stop(runner)
      World.clear(engine.world, false)
      Engine.clear(engine)
      Mouse.clearSourceEvents(mouse)
    }
  }, [effectStarted, gravity, mouseConstraintStiffness, text, highlightWords])

  const handleTrigger = () => {
    if (!effectStarted && (trigger === 'click' || trigger === 'hover')) {
      setEffectStarted(true)
    }
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative z-[1] min-h-[280px] w-full overflow-hidden text-pretty font-body text-foreground',
        trigger === 'click' || trigger === 'hover' ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing',
        className,
      )}
      onClick={trigger === 'click' ? handleTrigger : undefined}
      onMouseEnter={trigger === 'hover' ? handleTrigger : undefined}
      onKeyDown={
        trigger === 'click'
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                handleTrigger()
              }
            }
          : undefined
      }
      role={trigger === 'click' ? 'button' : undefined}
      tabIndex={trigger === 'click' ? 0 : undefined}
    >
      <div
        ref={textRef}
        className="absolute inset-x-0 bottom-8 top-8 mx-auto max-w-4xl px-2 text-center"
        style={{ fontSize, lineHeight: 1.45 }}
      />
    </div>
  )
}

export default FallingText
