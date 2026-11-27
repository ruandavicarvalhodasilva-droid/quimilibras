import { useEffect } from 'react'

interface KeyboardShortcutHandlers {
  enabled: boolean
  onNext?: () => void
  onPrev?: () => void
  onReveal?: () => void
  onToggleExplanation?: () => void
  onToggleFullscreen?: () => void
  onExitFullscreen?: () => void
  onToggleTimer?: () => void
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  if (target.isContentEditable) return true
  return false
}

export function useKeyboardShortcuts({
  enabled,
  onNext,
  onPrev,
  onReveal,
  onToggleExplanation,
  onToggleFullscreen,
  onExitFullscreen,
  onToggleTimer,
}: KeyboardShortcutHandlers) {
  useEffect(() => {
    if (!enabled) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (isEditableElement(event.target) || isEditableElement(document.activeElement)) {
        return
      }

      switch (event.key) {
        case 'ArrowRight':
          event.preventDefault()
          onNext?.()
          break
        case 'ArrowLeft':
          event.preventDefault()
          onPrev?.()
          break
        case ' ':
          event.preventDefault()
          onReveal?.()
          break
        case 'f':
        case 'F':
          event.preventDefault()
          onToggleFullscreen?.()
          break
        case 'Escape':
          onExitFullscreen?.()
          break
        case 'e':
        case 'E':
          event.preventDefault()
          onToggleExplanation?.()
          break
        case 't':
        case 'T':
          event.preventDefault()
          onToggleTimer?.()
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    enabled,
    onNext,
    onPrev,
    onReveal,
    onToggleExplanation,
    onToggleFullscreen,
    onExitFullscreen,
    onToggleTimer,
  ])
}
