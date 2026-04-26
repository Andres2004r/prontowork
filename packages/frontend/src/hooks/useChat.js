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

    // Conectar al servidor de Socket.io con el token JWT
    socketRef.current = io('http://localhost:3000', {
      auth: { token }
    })

    socketRef.current.on('connect', () => {
      setConectado(true)
      // Unirse a la sala del chat de esta contratación
      socketRef.current.emit('unirse_chat', contratacionId)
    })

    // Recibir historial de mensajes al conectarse
    socketRef.current.on('historial_mensajes', (historial) => {
      setMensajes(historial)
    })

    // Recibir nuevo mensaje en tiempo real
    socketRef.current.on('nuevo_mensaje', (mensaje) => {
      setMensajes((prev) => [...prev, mensaje])
    })

    socketRef.current.on('error_chat', (msg) => {
      setError(msg)
    })

    socketRef.current.on('disconnect', () => {
      setConectado(false)
    })

    // Limpiar la conexión al salir del chat
    return () => {
      socketRef.current.disconnect()
    }
  }, [contratacionId])

  // Función para enviar un mensaje
  const enviarMensaje = (contenido, receptorId) => {
    if (!socketRef.current || !contenido.trim()) return

    socketRef.current.emit('enviar_mensaje', {
      contratacionId,
      contenido,
      receptorId
    })
  }

  return { mensajes, conectado, error, enviarMensaje }
}