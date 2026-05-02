import { useState, useEffect } from 'react'

export function useDarkMode() {
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem('pw-theme') === 'dark'
    } catch { return false }
  })

  useEffect(() => {
    const root = document.documentElement
    if (dark) {
      root.classList.add('dark')
      localStorage.setItem('pw-theme', 'dark')
    } else {
      root.classList.remove('dark')
      localStorage.setItem('pw-theme', 'light')
    }
  }, [dark])

  return [dark, setDark]
}