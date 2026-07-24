'use client'

import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion'
import React from 'react'

const CHILD_VARIANTS = {
  fadeUp: {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
  },
  fadeIn: {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.45, ease: 'easeOut' as const } },
  },
} as const

type ChildVariant = keyof typeof CHILD_VARIANTS

type AnimationOwnProps = {
  children: React.ReactNode
  staggerDelay?: number
  childVariant?: ChildVariant
  once?: boolean
}

type PassthroughProps = Omit<
  HTMLMotionProps<'div'>,
  'initial' | 'animate' | 'whileInView' | 'viewport' | 'variants' | 'ref' | keyof AnimationOwnProps
>

type Props = AnimationOwnProps & PassthroughProps

/**
 * Stagger container. Wraps each direct child in a motion.div with sequential delays.
 * Outer motion.div receives className/style for the container layout (e.g. grid).
 *
 *   <MotionStagger className="pf-steps" staggerDelay={0.09}>
 *     <Card />
 *     <Card />
 *     <Card />
 *   </MotionStagger>
 *
 * Note: each child gets a motion.div wrapper — works best for uniform-width grid cells.
 * For bento/asymmetric grids, use MotionReveal per card with explicit delay instead.
 *
 * Respects prefers-reduced-motion.
 */
export function MotionStagger({
  children,
  staggerDelay = 0.08,
  childVariant = 'fadeUp',
  once = true,
  ...rest
}: Props) {
  const shouldReduceMotion = useReducedMotion()

  if (shouldReduceMotion) {
    return <div {...rest as React.HTMLAttributes<HTMLDivElement>}>{children}</div>
  }

  const items = React.Children.toArray(children)

  return (
    <motion.div
      {...rest}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount: 0.1 }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: staggerDelay } },
      }}
    >
      {items.map((child, i) => (
        <motion.div key={i} variants={CHILD_VARIANTS[childVariant]}>
          {child}
        </motion.div>
      ))}
    </motion.div>
  )
}
