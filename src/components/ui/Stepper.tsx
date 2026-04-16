import {
  Children,
  Fragment,
  type HTMLAttributes,
  type ReactNode,
  type SVGProps,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { motion, AnimatePresence, type Variants } from 'framer-motion'
import { cn } from '@/lib/utils'

export interface StepperProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  initialStep?: number
  onStepChange?: (step: number) => void
  /** 最后一步点「完成」时调用；若 `advanceOnComplete` 为 false，不会进入内部完成态 */
  onFinalStepCompleted?: () => void
  /** 返回 false 时阻止进入下一步 / 完成（用于表单校验） */
  validateStep?: (step: number) => boolean
  /** 为 false 时最后一步点完成不会把 Stepper 设为内部完成态（适合异步提交后由父级切换视图） */
  advanceOnComplete?: boolean
  stepCircleContainerClassName?: string
  stepContainerClassName?: string
  contentClassName?: string
  footerClassName?: string
  backButtonProps?: React.ButtonHTMLAttributes<HTMLButtonElement>
  nextButtonProps?: React.ButtonHTMLAttributes<HTMLButtonElement>
  backButtonText?: string
  nextButtonText?: string
  finalButtonText?: string
  disableStepIndicators?: boolean
  renderStepIndicator?: (props: {
    step: number
    currentStep: number
    onStepClick: (clicked: number) => void
  }) => ReactNode
  /**
   * `card`：居中圆角卡片（默认）。
   * `page`：全宽铺底，无独立卡片外壳，适合「整页即表单」布局。
   */
  surface?: 'card' | 'page'
}

export default function Stepper({
  children,
  initialStep = 1,
  onStepChange = () => {},
  onFinalStepCompleted = () => {},
  validateStep,
  advanceOnComplete = true,
  stepCircleContainerClassName = '',
  stepContainerClassName = '',
  contentClassName = '',
  footerClassName = '',
  backButtonProps = {},
  nextButtonProps = {},
  backButtonText = 'Back',
  nextButtonText = 'Continue',
  finalButtonText,
  disableStepIndicators = false,
  renderStepIndicator,
  surface = 'card',
  className,
  ...rest
}: StepperProps) {
  const [currentStep, setCurrentStep] = useState<number>(initialStep)
  const [direction, setDirection] = useState<number>(0)
  const stepsArray = Children.toArray(children)
  const totalSteps = stepsArray.length
  const isCompleted = currentStep > totalSteps
  const isLastStep = currentStep === totalSteps

  const tryValidate = useCallback(
    (step: number) => {
      if (!validateStep) return true
      return validateStep(step)
    },
    [validateStep],
  )

  const updateStep = (newStep: number) => {
    setCurrentStep(newStep)
    if (newStep > totalSteps) {
      onFinalStepCompleted()
    } else {
      onStepChange(newStep)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setDirection(-1)
      updateStep(currentStep - 1)
    }
  }

  const handleNext = () => {
    if (!tryValidate(currentStep)) return
    if (!isLastStep) {
      setDirection(1)
      updateStep(currentStep + 1)
    }
  }

  const handleComplete = () => {
    if (!tryValidate(currentStep)) return
    setDirection(1)
    if (advanceOnComplete) {
      updateStep(totalSteps + 1)
    } else {
      onFinalStepCompleted()
    }
  }

  const pagePad = 'px-5 sm:px-8 lg:px-12 xl:px-16'
  const pageFormCol = 'mx-auto w-full max-w-4xl xl:max-w-5xl'

  return (
    <div
      className={cn(
        'flex min-h-0 flex-1 flex-col items-stretch justify-start p-0',
        surface === 'card' && 'min-h-full sm:min-h-[min(70vh,520px)]',
        surface === 'page' && 'min-h-0 flex-1',
        className,
      )}
      {...rest}
    >
      <div
        className={cn(
          'mx-auto flex w-full flex-col',
          surface === 'card' &&
            'max-w-xl overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(33,33,33,0.05),0_14px_36px_-12px_rgba(33,33,33,0.12)] ring-1 ring-foreground/[0.06] dark:ring-white/[0.08] sm:max-w-2xl',
          surface === 'page' &&
            'min-h-0 flex-1 border-0 border-b border-border/70 bg-muted/[0.12] shadow-none ring-0',
          stepCircleContainerClassName,
        )}
      >
        <div
          className="h-1 w-full shrink-0 bg-gradient-to-r from-primary via-primary/90 to-amber-500/85"
          aria-hidden
        />
        <div
          className={cn(
            'flex w-full items-center border-b border-border/80 bg-muted/25 py-5 sm:py-6',
            surface === 'card' && 'px-5 sm:px-8 lg:px-10',
            surface === 'page' && pagePad,
            stepContainerClassName,
          )}
        >
          <div className={cn('flex w-full flex-1 items-center', surface === 'page' && 'mx-auto max-w-6xl')}>
            {stepsArray.map((_, index) => {
              const stepNumber = index + 1
              const isNotLastStep = index < totalSteps - 1
              return (
                <Fragment key={stepNumber}>
                  <div className="flex flex-1 items-center">
                    {renderStepIndicator ? (
                      renderStepIndicator({
                        step: stepNumber,
                        currentStep,
                        onStepClick: (clicked) => {
                          if (clicked > currentStep) {
                            for (let s = currentStep; s < clicked; s++) {
                              if (!tryValidate(s)) return
                            }
                          }
                          setDirection(clicked > currentStep ? 1 : -1)
                          updateStep(clicked)
                        },
                      })
                    ) : (
                      <StepIndicator
                        step={stepNumber}
                        disableStepIndicators={disableStepIndicators}
                        currentStep={currentStep}
                        onClickStep={(clicked) => {
                          if (clicked > currentStep) {
                            for (let s = currentStep; s < clicked; s++) {
                              if (!tryValidate(s)) return
                            }
                          }
                          setDirection(clicked > currentStep ? 1 : -1)
                          updateStep(clicked)
                        }}
                      />
                    )}
                    {isNotLastStep ? <StepConnector isComplete={currentStep > stepNumber} /> : null}
                  </div>
                </Fragment>
              )
            })}
          </div>
        </div>

        <StepContentWrapper
          isCompleted={isCompleted}
          currentStep={currentStep}
          direction={direction}
          className={cn(
            'space-y-2 py-6 sm:py-8',
            surface === 'card' && 'bg-card px-5 sm:px-8 lg:px-10',
            surface === 'page' && 'min-h-0 flex-1 bg-background',
            surface === 'page' && pagePad,
            surface === 'page' && pageFormCol,
            contentClassName,
          )}
        >
          {stepsArray[currentStep - 1]}
        </StepContentWrapper>

        {!isCompleted ? (
          <div
            className={cn(
              surface === 'page' &&
                'sticky bottom-0 z-10 mt-auto border-t border-border/80 bg-background/95 pb-6 pt-4 backdrop-blur-md sm:pb-7 sm:pt-5 supports-[padding:max(0px)]:pb-[max(1rem,env(safe-area-inset-bottom))]',
              surface === 'card' &&
                'border-t border-border/70 bg-muted/20 pb-7 pt-5 sm:pb-8 sm:pt-6',
              surface === 'card' && 'px-5 sm:px-8 lg:px-10',
              surface === 'page' && pagePad,
              footerClassName,
            )}
          >
            <div
              className={cn(
                'flex min-h-[48px] items-center gap-3',
                surface === 'page' && pageFormCol,
                currentStep !== 1 ? 'justify-between' : 'justify-end',
              )}
            >
              {currentStep !== 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className={cn(
                    'rounded-xl px-4 py-3 text-sm font-ui font-medium text-muted-foreground transition-colors',
                    'hover:bg-muted hover:text-foreground',
                  )}
                  {...backButtonProps}
                >
                  {backButtonText}
                </button>
              ) : null}
              <button
                type="button"
                onClick={isLastStep ? handleComplete : handleNext}
                className={cn(
                  'inline-flex min-h-[48px] min-w-[120px] items-center justify-center rounded-xl px-5 py-3',
                  'bg-primary text-sm font-ui font-semibold text-primary-foreground',
                  'transition-colors hover:bg-primary/90 active:bg-primary-active',
                )}
                {...nextButtonProps}
              >
                {isLastStep ? (finalButtonText ?? nextButtonText) : nextButtonText}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

interface StepContentWrapperProps {
  isCompleted: boolean
  currentStep: number
  direction: number
  children: ReactNode
  className?: string
}

function StepContentWrapper({
  isCompleted,
  currentStep,
  direction,
  children,
  className = '',
}: StepContentWrapperProps) {
  const [parentHeight, setParentHeight] = useState<number>(0)
  const onHeightReady = useCallback((h: number) => {
    setParentHeight(h)
  }, [])

  return (
    <motion.div
      style={{ position: 'relative', overflow: 'hidden' }}
      animate={{ height: isCompleted ? 0 : parentHeight }}
      transition={{ type: 'spring', duration: 0.4 }}
      className={className}
    >
      <AnimatePresence initial={false} mode="sync" custom={direction}>
        {!isCompleted ? (
          <SlideTransition key={currentStep} direction={direction} onHeightReady={onHeightReady}>
            {children}
          </SlideTransition>
        ) : null}
      </AnimatePresence>
    </motion.div>
  )
}

interface SlideTransitionProps {
  children: ReactNode
  direction: number
  onHeightReady: (height: number) => void
}

function SlideTransition({ children, direction, onHeightReady }: SlideTransitionProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)

  useLayoutEffect(() => {
    if (containerRef.current) {
      onHeightReady(containerRef.current.offsetHeight)
    }
  }, [children, onHeightReady])

  return (
    <motion.div
      ref={containerRef}
      custom={direction}
      variants={stepVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.35 }}
      style={{ position: 'absolute', left: 0, right: 0, top: 0 }}
    >
      {children}
    </motion.div>
  )
}

const stepVariants: Variants = {
  enter: (dir: number) => ({
    x: dir >= 0 ? '-100%' : '100%',
    opacity: 0,
  }),
  center: {
    x: '0%',
    opacity: 1,
  },
  exit: (dir: number) => ({
    x: dir >= 0 ? '50%' : '-50%',
    opacity: 0,
  }),
}

export function Step({ children }: { children: ReactNode }) {
  return <div className="w-full pb-2">{children}</div>
}

interface StepIndicatorProps {
  step: number
  currentStep: number
  onClickStep: (clicked: number) => void
  disableStepIndicators?: boolean
}

function StepIndicator({
  step,
  currentStep,
  onClickStep,
  disableStepIndicators = false,
}: StepIndicatorProps) {
  const status = currentStep === step ? 'active' : currentStep < step ? 'inactive' : 'complete'

  const handleClick = () => {
    if (step !== currentStep && !disableStepIndicators) {
      onClickStep(step)
    }
  }

  return (
    <motion.div
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleClick()
        }
      }}
      onClick={handleClick}
      className={cn(
        'relative shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card',
        disableStepIndicators ? 'pointer-events-none cursor-default opacity-60' : 'cursor-pointer',
      )}
      animate={status}
      initial={false}
    >
      <motion.div
        variants={{
          inactive: { scale: 1 },
          active: { scale: 1.05 },
          complete: { scale: 1 },
        }}
        transition={{ duration: 0.25 }}
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold',
          status === 'inactive' && 'bg-muted text-muted-foreground ring-1 ring-border',
          status === 'active' && 'bg-primary text-primary-foreground ring-2 ring-primary/30',
          status === 'complete' && 'bg-primary text-primary-foreground',
        )}
      >
        {status === 'complete' ? (
          <CheckIcon className="h-4 w-4 text-primary-foreground" />
        ) : status === 'active' ? (
          <span className="font-display">{step}</span>
        ) : (
          <span className="text-sm">{step}</span>
        )}
      </motion.div>
    </motion.div>
  )
}

function StepConnector({ isComplete }: { isComplete: boolean }) {
  return (
    <div className="relative mx-1.5 h-0.5 min-w-[12px] flex-1 overflow-hidden rounded-sm bg-border sm:mx-2">
      <motion.div
        className="absolute inset-y-0 left-0 w-full origin-left rounded-sm bg-primary"
        initial={false}
        animate={{ scaleX: isComplete ? 1 : 0 }}
        transition={{ duration: 0.35 }}
      />
    </div>
  )
}

function CheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden>
      <motion.path
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{
          delay: 0.08,
          type: 'tween',
          ease: 'easeOut',
          duration: 0.28,
        }}
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 13l4 4L19 7"
      />
    </svg>
  )
}
