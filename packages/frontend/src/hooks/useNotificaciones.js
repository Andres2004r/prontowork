import { useState, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import api from '../services/api'

export function useNotificaciones() {
  const [notificaciones, setNotificaciones] = useState([])
  const [noLeidas, setNoLeidas] = useState(0)
  const socketRef = useRef(null)


 const cargarNotificaciones = async () => {
    try {
      const response = await api.get('/notificaciones')
      setNotificaciones(response.data.notificaciones)
      setNoLeidas(response.data.no_leidas)
    } catch (error) {
      console.error('Error cargando notificaciones:', error)
    }
  }

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) return

    const timer = setTimeout(() => {
      cargarNotificaciones()
    }, 0)

    const socketInstance = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3000', {
      auth: { token }
    })

    socketInstance.on('nueva_notificacion', (notificacion) => {
      setNotificaciones(prev => [notificacion, ...prev])
      setNoLeidas(prev => prev + 1)

      if (Notification.permission === 'granted') {
        new Notification(notificacion.titulo, {
          body: notificacion.mensaje,
          icon: '/favicon.ico'
        })
      }
    })

    socketRef.current = socketInstance

    return () => {
      clearTimeout(timer)
      socketInstance.disconnect()
    }

  }, [])

  const marcarTodasLeidas = async () => {
    try {
      await api.patch('/notificaciones/leer-todas')
      setNotificaciones(prev => prev.map(n => ({ ...n, leida: true })))
      setNoLeidas(0)
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const marcarLeida = async (id) => {
    try {
      await api.patch(`/notificaciones/${id}/leer`)
      setNotificaciones(prev =>
        prev.map(n => n.id === id ? { ...n, leida: true } : n)
      )
      setNoLeidas(prev => Math.max(0, prev - 1))
    } catch (error) {
      console.error('Error:', error)
    }
  }

  return {
    notificaciones,
    noLeidas,
    marcarTodasLeidas,
    marcarLeida,
    cargarNotificaciones
  }
}