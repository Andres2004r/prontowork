import { useState, useEffect, useRef } from 'react'
import { useChat } from '../../hooks/useChat'
import { useAuth } from '../../context/useAuth'

export default function ChatWindow({ contratacionId, receptorId, receptorNombre, onCerrar }) {
  const { usuario } = useAuth()
  const { mensajes, conectado, enviarMensaje } = useChat(contratacionId)
  const [texto, setTexto] = useState('')
  const mensajesEndRef = useRef(null)

  // Scroll automático al último mensaje
  useEffect(() => {
    mensajesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensajes])

  const handleEnviar = () => {
    if (!texto.trim()) return
    enviarMensaje(texto, receptorId)
    setTexto('')
  }

  const handleKeyPress = (e) => {
    // Enviar con Enter, nueva línea con Shift+Enter
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleEnviar()
    }
  }

  const formatearHora = (fecha) => {
    return new Date(fecha).toLocaleTimeString('es-CO', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg flex flex-col"
           style={{ height: '70vh' }}>

        {/* Header del chat */}
        <div className="flex items-center gap-3 p-4 border-b border-gray-100">
          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
            <span className="text-lg">👤</span>
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-800">{receptorNombre}</h3>
            <p className={`text-xs ${conectado ? 'text-green-500' : 'text-gray-400'}`}>
              {conectado ? '● En línea' : '○ Conectando...'}
            </p>
          </div>
          <button
            onClick={onCerrar}
            className="text-gray-400 hover:text-gray-600 text-xl"
          >
            ✕
          </button>
        </div>

        {/* Área de mensajes */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {mensajes.length === 0 && (
            <div className="text-center py-8">
              <p className="text-4xl mb-2">💬</p>
              <p className="text-gray-400 text-sm">
                Inicia la conversación con {receptorNombre}
              </p>
            </div>
          )}

          {mensajes.map((msg) => {
            const esMio = msg.emisor_id === usuario.id

            return (
              <div
                key={msg.id}
                className={`flex ${esMio ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-xs lg:max-w-md ${
                  esMio
                    ? 'bg-primary-600 text-white rounded-2xl rounded-tr-sm'
                    : 'bg-gray-100 text-gray-800 rounded-2xl rounded-tl-sm'
                } px-4 py-2`}>
                  <p className="text-sm">{msg.contenido}</p>
                  <p className={`text-xs mt-1 ${
                    esMio ? 'text-primary-200' : 'text-gray-400'
                  } text-right`}>
                    {formatearHora(msg.created_at)}
                  </p>
                </div>
              </div>
            )
          })}

          {/* Referencia para el scroll automático */}
          <div ref={mensajesEndRef} />
        </div>

        {/* Input de mensaje */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex gap-2 items-end">
            <textarea
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Escribe un mensaje..."
              className="flex-1 resize-none border border-gray-200 rounded-xl px-4 py-2
                         text-sm focus:outline-none focus:ring-2 focus:ring-primary-500
                         max-h-24"
              rows={1}
              autoComplete="off"
            />
            <button
              onClick={handleEnviar}
              disabled={!texto.trim() || !conectado}
              className="bg-primary-600 hover:bg-primary-700 disabled:opacity-50
                         text-white rounded-xl p-2 transition-colors flex-shrink-0"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                   fill="currentColor" className="w-5 h-5">
                <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
              </svg>
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Enter para enviar · Shift+Enter para nueva línea
          </p>
        </div>

      </div>
    </div>
  )
}