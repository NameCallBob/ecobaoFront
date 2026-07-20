import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/cn'

/**
 * Reveal — 進場淡入上移容器(捲動至可視區觸發)。
 * 尊重 prefers-reduced-motion:停用位移動畫。
 * @param {number} [delay]  延遲秒數(用於手動 stagger)
 * @param {React.ElementType} [as='div']
 */
export function Reveal({
  children,
  delay = 0,
  y = 16,
  as = 'div',
  className,
  ...props
}) {
  const reduce = useReducedMotion()
  const MotionTag = motion[as] || motion.div
  return (
    <MotionTag
      initial={reduce ? { opacity: 0 } : { opacity: 0, y }}
      whileInView={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
      {...props}
    >
      {children}
    </MotionTag>
  )
}

/**
 * Stagger — 子項依序進場的容器。搭配 <StaggerItem> 使用。
 */
export function Stagger({ children, className, gap = 0.08, ...props }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: gap } },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, className, y = 16, ...props }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      variants={{
        hidden: reduce ? { opacity: 0 } : { opacity: 0, y },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
        },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}

/**
 * AnimatedNumber — 數字由 0 計數至 value(可視時觸發一次)。
 * 尊重 prefers-reduced-motion:直接顯示終值。
 * @param {number} value
 * @param {number} [duration=1.4]  秒
 */
export function AnimatedNumber({
  value = 0,
  duration = 1.4,
  format = (n) => n.toLocaleString('zh-TW'),
  className,
}) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const reduce = useReducedMotion()
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return
    if (reduce) {
      setDisplay(value)
      return
    }
    let raf
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - start) / (duration * 1000))
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(Math.round(value * eased))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, value, duration, reduce])

  return (
    <span ref={ref} className={cn('tabular', className)}>
      {format(display)}
    </span>
  )
}
