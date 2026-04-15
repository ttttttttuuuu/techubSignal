import React, { useEffect, useId, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

export interface ReflectiveCardProps {
  blurStrength?: number
  color?: string
  metalness?: number
  roughness?: number
  overlayColor?: string
  displacementStrength?: number
  noiseScale?: number
  specularConstant?: number
  grayscale?: number
  glassDistortion?: number
  className?: string
  style?: React.CSSProperties
  /** 为 true 时使用摄像头作为底层；订阅页等多卡场景建议 false，使用渐变背景 */
  enableWebcam?: boolean
  /** enableWebcam 为 false 时的底层渐变 */
  ambientGradient?: string
  /**
   * 磨砂玻璃质感（默认开启）。为 false 时保留金属反光 + SVG 位移滤镜（适合 enableWebcam 或复古金属效果）。
   */
  frosted?: boolean
  /** `light`：白底磨砂 + 深色文字（订阅页浅色定价卡）；`dark`：深色磨砂（默认） */
  variant?: 'dark' | 'light'
  children?: React.ReactNode
}

const DARK_AMBIENT =
  'linear-gradient(135deg, #1a1a2e 0%, #16213e 45%, #0f3460 100%)'
const LIGHT_AMBIENT =
  'linear-gradient(180deg, #ffffff 0%, #fafafa 100%)'

/** 磨砂噪点纹理（data URL） */
const FROST_NOISE_BG =
  'url("data:image/svg+xml,%3Csvg%20viewBox%3D%270%200%20200%20200%27%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%3E%3Cfilter%20id%3D%27noiseFilter%27%3E%3CfeTurbulence%20type%3D%27fractalNoise%27%20baseFrequency%3D%270.85%27%20numOctaves%3D%274%27%20stitchTiles%3D%27stitch%27%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%27100%25%27%20height%3D%27100%25%27%20filter%3D%27url(%23noiseFilter)%27%2F%3E%3C%2Fsvg%3E")'

const ReflectiveCard: React.FC<ReflectiveCardProps> = ({
  blurStrength = 12,
  color: colorProp,
  metalness = 1,
  roughness = 0.4,
  overlayColor: overlayColorProp,
  displacementStrength = 20,
  noiseScale = 1,
  specularConstant = 1.2,
  grayscale = 1,
  glassDistortion = 0,
  className = '',
  style = {},
  enableWebcam = false,
  ambientGradient: ambientGradientProp,
  frosted = true,
  variant = 'dark',
  children,
}) => {
  const isLight = variant === 'light'
  const color = colorProp ?? (isLight ? '#171717' : 'white')
  const overlayColor =
    overlayColorProp ?? (isLight ? 'rgba(255,255,255,0.72)' : 'rgba(255, 255, 255, 0.1)')
  const ambientGradient = ambientGradientProp ?? (isLight ? LIGHT_AMBIENT : DARK_AMBIENT)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [streamActive, setStreamActive] = useState(false)
  const reactId = useId()
  const filterId = `metallic-displacement-${reactId.replace(/:/g, '')}`

  const useFrostedStack = frosted && !enableWebcam

  useEffect(() => {
    if (!enableWebcam) return

    let stream: MediaStream | null = null

    const startWebcam = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user',
          },
        })

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          setStreamActive(true)
        }
      } catch (err) {
        console.error('Error accessing webcam:', err)
      }
    }

    startWebcam()

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [enableWebcam])

  const baseFrequency = 0.03 / Math.max(0.1, noiseScale)
  const saturation = 1 - Math.max(0, Math.min(1, grayscale))

  const cssVariables = {
    '--blur-strength': `${blurStrength}px`,
    '--metalness': metalness,
    '--roughness': roughness,
    '--overlay-color': overlayColor,
    '--text-color': color,
    '--saturation': saturation,
  } as React.CSSProperties

  const backdropFilter = `saturate(var(--saturation, 0)) contrast(120%) brightness(110%) blur(var(--blur-strength, 12px)) url(#${filterId})`

  return (
    <div
      className={cn(
        'relative flex min-h-[500px] w-full min-w-0 max-w-[400px] flex-col overflow-hidden rounded-3xl isolate font-sans',
        useFrostedStack &&
          (isLight
            ? 'border border-neutral-200/80 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04),0_24px_48px_-16px_rgba(15,23,42,0.08)]'
            : 'border border-white/15 bg-white/[0.04] shadow-[0_8px_40px_rgba(0,0,0,0.18),inset_0_1px_0_0_rgba(255,255,255,0.14)]'),
        useFrostedStack ? null : 'bg-[#1a1a1a] shadow-[0_20px_50px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.1)_inset]',
        className,
      )}
      style={{ ...style, ...cssVariables }}
    >
      {!useFrostedStack && (
        <svg className="absolute w-0 h-0 pointer-events-none opacity-0" aria-hidden="true">
          <defs>
            <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence type="turbulence" baseFrequency={baseFrequency} numOctaves="2" result="noise" />
              <feColorMatrix in="noise" type="luminanceToAlpha" result="noiseAlpha" />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale={displacementStrength}
                xChannelSelector="R"
                yChannelSelector="G"
                result="rippled"
              />
              <feSpecularLighting
                in="noiseAlpha"
                surfaceScale={displacementStrength}
                specularConstant={specularConstant}
                specularExponent="20"
                lightingColor="#ffffff"
                result="light"
              >
                <fePointLight x="0" y="0" z="300" />
              </feSpecularLighting>
              <feComposite in="light" in2="rippled" operator="in" result="light-effect" />
              <feBlend in="light-effect" in2="rippled" mode="screen" result="metallic-result" />
              <feColorMatrix
                in="SourceAlpha"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="solidAlpha"
              />
              <feMorphology in="solidAlpha" operator="erode" radius="45" result="erodedAlpha" />
              <feGaussianBlur in="erodedAlpha" stdDeviation="10" result="blurredMap" />
              <feComponentTransfer in="blurredMap" result="glassMap">
                <feFuncA type="linear" slope="0.5" intercept="0" />
              </feComponentTransfer>
              <feDisplacementMap
                in="metallic-result"
                in2="glassMap"
                scale={glassDistortion}
                xChannelSelector="A"
                yChannelSelector="A"
                result="final"
              />
            </filter>
          </defs>
        </svg>
      )}

      {useFrostedStack ? (
        isLight ? (
          <>
            <div className="absolute inset-0 z-0" style={{ background: ambientGradient }} aria-hidden />
            <div
              className="pointer-events-none absolute inset-0 z-[1] bg-white/80 backdrop-blur-[2px]"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute inset-0 z-[2] opacity-[0.08] mix-blend-multiply"
              style={{ backgroundImage: FROST_NOISE_BG }}
              aria-hidden
            />
          </>
        ) : (
          <>
            <div
              className="absolute inset-0 z-0 scale-[1.02]"
              style={{ background: ambientGradient }}
              aria-hidden
            />
            <div
              className="absolute inset-0 z-[1] bg-gradient-to-br from-white/[0.18] via-white/[0.06] to-white/[0.02] backdrop-blur-2xl backdrop-saturate-150"
              aria-hidden
            />
            <div className="absolute inset-0 z-[2] bg-white/[0.04] backdrop-blur-xl" aria-hidden />
            <div
              className="absolute inset-0 z-[3] pointer-events-none bg-cover opacity-[0.22] mix-blend-soft-light"
              style={{ backgroundImage: FROST_NOISE_BG }}
              aria-hidden
            />
            <div
              className="pointer-events-none absolute inset-0 z-[4] bg-[linear-gradient(145deg,rgba(255,255,255,0.12)_0%,transparent_42%,rgba(255,255,255,0.06)_58%,rgba(255,255,255,0.1)_100%)] mix-blend-soft-light opacity-80"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute inset-0 z-[5] bg-gradient-to-b from-black/10 via-transparent to-black/20"
              aria-hidden
            />
            <div className="pointer-events-none absolute inset-0 z-[6] rounded-3xl bg-gradient-to-br from-white/35 via-white/10 to-white/25 p-px [mask:linear-gradient(#fff_0_0)_content-box,linear-gradient(#fff_0_0)] [mask-composite:exclude]" />
          </>
        )
      ) : enableWebcam ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute top-0 left-0 w-full h-full object-cover scale-[1.2] -scale-x-100 z-0 opacity-90 transition-[filter] duration-300"
          style={{ filter: backdropFilter }}
          aria-hidden={!streamActive}
        />
      ) : (
        <div
          className="absolute inset-0 z-0 scale-[1.15] opacity-95"
          style={{
            background: ambientGradient,
            filter: backdropFilter,
          }}
          aria-hidden
        />
      )}

      {!useFrostedStack && (
        <>
          <div className="absolute inset-0 z-10 opacity-[var(--roughness,0.4)] pointer-events-none bg-[url('data:image/svg+xml,%3Csvg%20viewBox%3D%270%200%20200%20200%27%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%3E%3Cfilter%20id%3D%27noiseFilter%27%3E%3CfeTurbulence%20type%3D%27fractalNoise%27%20baseFrequency%3D%270.8%27%20numOctaves%3D%273%27%20stitchTiles%3D%27stitch%27%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%27100%25%27%20height%3D%27100%25%27%20filter%3D%27url(%23noiseFilter)%27%2F%3E%3C%2Fsvg%3E')] mix-blend-overlay" />

          <div className="absolute inset-0 z-20 bg-[linear-gradient(135deg,rgba(255,255,255,0.4)_0%,rgba(255,255,255,0.1)_40%,rgba(255,255,255,0)_50%,rgba(255,255,255,0.1)_60%,rgba(255,255,255,0.3)_100%)] pointer-events-none mix-blend-overlay opacity-[var(--metalness,1)]" />

          <div className="absolute inset-0 rounded-3xl p-px bg-[linear-gradient(135deg,rgba(255,255,255,0.8)_0%,rgba(255,255,255,0.2)_50%,rgba(255,255,255,0.6)_100%)] [mask:linear-gradient(#fff_0_0)_content-box,linear-gradient(#fff_0_0)] [mask-composite:exclude] z-20 pointer-events-none" />
        </>
      )}

      <div
        className={cn(
          'relative z-10 flex min-h-0 flex-1 flex-col rounded-3xl',
          useFrostedStack && isLight ? 'border-0 p-9 sm:p-10' : 'p-8',
          useFrostedStack && isLight
            ? 'bg-white text-[var(--text-color,#171717)]'
            : useFrostedStack
              ? 'border border-white/10 bg-[var(--overlay-color,rgba(255,255,255,0.06))] text-[var(--text-color,white)] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)] backdrop-blur-md'
              : 'bg-[var(--overlay-color,rgba(255,255,255,0.05))] text-[var(--text-color,white)]',
        )}
      >
        {children}
      </div>
    </div>
  )
}

export default ReflectiveCard
