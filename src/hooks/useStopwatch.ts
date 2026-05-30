import { useState, useRef, useCallback, useEffect } from 'react'

export type StopwatchStatus = 'idle' | 'running' | 'stopped'

export function useStopwatch() {
  const [status, setStatus] = useState<StopwatchStatus>('idle')
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [endedAt, setEndedAt] = useState<number | null>(null)
  const [displaySec, setDisplaySec] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startedAtRef = useRef<number | null>(null)

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  useEffect(() => {
    if (status === 'running' && startedAtRef.current !== null) {
      const origin = startedAtRef.current
      intervalRef.current = setInterval(() => {
        setDisplaySec(Math.floor((Date.now() - origin) / 1000))
      }, 500)
    }
    return clearTimer
  }, [status, clearTimer])

  const start = useCallback(() => {
    const now = Date.now()
    startedAtRef.current = now
    setStartedAt(now)
    setEndedAt(null)
    setDisplaySec(0)
    setStatus('running')
  }, [])

  const stop = useCallback(() => {
    clearTimer()
    const now = Date.now()
    setEndedAt(now)
    setStatus('stopped')
    if (startedAtRef.current !== null) {
      setDisplaySec(Math.round((now - startedAtRef.current) / 1000))
    }
  }, [clearTimer])

  const resume = useCallback(() => {
    if (startedAtRef.current === null || endedAt === null) return
    const pausedDuration = Date.now() - endedAt
    const newStartedAt = startedAtRef.current + pausedDuration
    startedAtRef.current = newStartedAt
    setStartedAt(newStartedAt)
    setEndedAt(null)
    setStatus('running')
  }, [endedAt])

  const reset = useCallback(() => {
    clearTimer()
    startedAtRef.current = null
    setStartedAt(null)
    setEndedAt(null)
    setDisplaySec(0)
    setStatus('idle')
  }, [clearTimer])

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
    resume,
    reset,
  }
}
