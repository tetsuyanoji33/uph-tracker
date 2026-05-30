import { useState, useRef, useCallback, useEffect } from 'react'

export type StopwatchStatus = 'idle' | 'running' | 'stopped'

export interface StopwatchState {
  status: StopwatchStatus
  startedAt: number | null
  endedAt: number | null
  elapsedSec: number
  displaySec: number
}

export function useStopwatch() {
  const [status, setStatus] = useState<StopwatchStatus>('idle')
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [endedAt, setEndedAt] = useState<number | null>(null)
  const [displaySec, setDisplaySec] = useState(0)
  const rafRef = useRef<number | null>(null)

  const updateDisplay = useCallback(() => {
    if (startedAt === null) return
    const now = Date.now()
    setDisplaySec(Math.floor((now - startedAt) / 1000))
    rafRef.current = requestAnimationFrame(updateDisplay)
  }, [startedAt])

  useEffect(() => {
    if (status === 'running' && startedAt !== null) {
      rafRef.current = requestAnimationFrame(updateDisplay)
    }
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [status, startedAt, updateDisplay])

  const start = useCallback(() => {
    const now = Date.now()
    setStartedAt(now)
    setEndedAt(null)
    setDisplaySec(0)
    setStatus('running')
  }, [])

  const stop = useCallback(() => {
    const now = Date.now()
    setEndedAt(now)
    setStatus('stopped')
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (startedAt !== null) {
      setDisplaySec(Math.round((now - startedAt) / 1000))
    }
  }, [startedAt])

  const reset = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    setStartedAt(null)
    setEndedAt(null)
    setDisplaySec(0)
    setStatus('idle')
  }, [])

  const elapsedSec = startedAt !== null && endedAt !== null
    ? Math.round((endedAt - startedAt) / 1000)
    : 0

  return {
    status,
    startedAt,
    endedAt,
    elapsedSec,
    displaySec,
    start,
    stop,
    reset,
  }
}
