import { useCallback, useEffect, useRef, useState } from 'react'

interface UseTimerOptions {
  /** Tempo limite por questão em segundos. Use 0 para modo sem tempo regressivo. */
  limitSeconds: number
  /** Indica se o cronômetro está rodando */
  isRunning: boolean
  /** Callback disparado uma única vez quando o tempo regressivo chega a zero */
  onExpire?: () => void
}

export function useTimer({ limitSeconds, isRunning, onExpire }: UseTimerOptions) {
  const [remainingSeconds, setRemainingSeconds] = useState(limitSeconds)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const expiredRef = useRef(false)
  const onExpireRef = useRef(onExpire)

  useEffect(() => {
    onExpireRef.current = onExpire
  }, [onExpire])

  const resetQuestionTimer = useCallback(
    (nextLimit = limitSeconds) => {
      expiredRef.current = false
      setRemainingSeconds(nextLimit)
    },
    [limitSeconds],
  )

  const resetAll = useCallback(
    (nextLimit = limitSeconds) => {
      expiredRef.current = false
      setRemainingSeconds(nextLimit)
      setElapsedSeconds(0)
    },
    [limitSeconds],
  )

  useEffect(() => {
    if (!isRunning) return

    const intervalId = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1)

      if (limitSeconds > 0) {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            if (!expiredRef.current) {
              expiredRef.current = true
              window.setTimeout(() => {
                onExpireRef.current?.()
              }, 0)
            }
            return 0
          }
          return prev - 1
        })
      }
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [isRunning, limitSeconds])

  return {
    remainingSeconds,
    elapsedSeconds,
    isLowTime: limitSeconds > 0 && remainingSeconds > 0 && remainingSeconds <= 10,
    resetQuestionTimer,
    resetAll,
  }
}
