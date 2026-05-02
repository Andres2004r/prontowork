import { useState } from 'react'

export function useToast() {
  const [toasts, setToasts] = useState([])

  const toast = (type, message, duration = 4000) => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, type, message }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration)
  }

  const dismiss = (id) => setToasts(prev => prev.filter(t => t.id !== id))

  return {
    toasts,
    dismiss,
    success: (msg) => toast('success', msg),
    error:   (msg) => toast('error', msg),
    warning: (msg) => toast('warning', msg),
    info:    (msg) => toast('info', msg),
  }
}