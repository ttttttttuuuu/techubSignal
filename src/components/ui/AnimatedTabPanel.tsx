import { AnimatePresence, motion, type Variants } from 'framer-motion'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const slideX: Variants = {
  initial: (dir: number) => ({ x: 28 * dir, opacity: 0 }),
  animate: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: -28 * dir, opacity: 0 }),
}

type AnimatedTabPanelProps = {
  tabKey: string
  direction: number
  children: ReactNode
  className?: string
  innerClassName?: string
}

export function AnimatedTabPanel({ tabKey, direction, children, className, innerClassName }: AnimatedTabPanelProps) {
  return (
    <div className={cn('relative', className)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tabKey}
          custom={direction}
          variants={slideX}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className={cn('h-full w-full', innerClassName)}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
