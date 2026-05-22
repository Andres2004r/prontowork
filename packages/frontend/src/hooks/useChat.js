import { useState, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'

export function useChat(contratacionId) {
  const [mensajes, setMensajes] = useState([])
  const [conectado, setConectado] = useState(false)
  const [error, setError] = useState(null)
  const socketRef = useRef(null)

  useEffect(() => {
    if (!contratacionId) return

    const token = localStorage.getItem('token')

    socketRef.current = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3000', {
      auth: { token },
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    })

    socketRef.current.on('connect', () => {
      setConectado(true)
      socketRef.current.emit('unirse_chat', contratacionId)
    })

    socketRef.current.on('historial_mensajes', (historial) => {
      setMensajes(historial)
    })

   // Reemplaza por esto
    socketRef.current.on('nuevo_mensaje', (mensaje) => {
      setMensajes(prev => {
        // Eliminar el mensaje temporal del mismo emisor con mismo contenido
        const sinTemporales = prev.filter(m =>
          !(m.temporal &&
            m.emisor_id === mensaje.emisor_id &&
            m.contenido === mensaje.contenido)
        )
        // Evitar duplicados reales
        const yaExiste = sinTemporales.some(m => m.id === mensaje.id)
        if (yaExiste) return sinTemporales
        return [...sinTemporales, mensaje]
      })
    })

    socketRef.current.on('error_chat', (msg) => {
      setError(msg)
      console.error('Error chat:', msg)
    })

    socketRef.current.on('disconnect', () => {
      setConectado(false)
    })

    socketRef.current.on('reconnect', () => {
      setConectado(true)
      socketRef.current.emit('unirse_chat', contratacionId)
    })

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
      }
    }
  }, [contratacionId])

  const enviarMensaje = (contenido, receptorId, usuarioActual) => {
    if (!socketRef.current || !contenido.trim()) return

    // Agregar mensaje optimisticamente para que el remitente lo vea inmediatamente
    const mensajeTemporal = {
      id: `temp_${Date.now()}`,
      contenido: contenido.trim(),
      emisor_id: usuarioActual.id,
      emisor_nombre: usuarioActual.nombre,
      created_at: new Date().toISOString(),
      tipo: 'texto',
      temporal: true,
    }

    setMensajes(prev => [...prev, mensajeTemporal])

    socketRef.current.emit('enviar_mensaje', {
      contratacionId,
      contenido: contenido.trim(),
      receptorId,
    })
  }

  return { mensajes, conectado, error, enviarMensaje }
}