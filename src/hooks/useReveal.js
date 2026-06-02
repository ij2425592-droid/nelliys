import { useEffect, useRef, useState } from 'react'

/**
 * useReveal — Intersection Observer hook
 * Returns [ref, isVisible].
 * Attach ref to the section wrapper; add class "visible" when isVisible === true.
 */
export function useReveal(threshold = 0.1, rootMargin = '0px 0px -60px 0px') {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.unobserve(el)
        }
      },
      { threshold, rootMargin }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold, rootMargin])

  return [ref, visible]
}
