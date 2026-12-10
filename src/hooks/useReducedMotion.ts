import { useEffect } from 'react'
import { usePresentationStore } from '../store/presentationStore'

export function useReducedMotionPref() {
  const setReducedMotion = usePresentationStore((s) => s.setReducedMotion)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => setReducedMotion(mq.matches)
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [setReducedMotion])
}
