import { useState, useEffect, useRef } from 'react'
import { useChat } from '../../hooks/useChat'
import { useAuth } from '../../context/useAuth'

const IconSend = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
  </svg>
)

const IconX = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)

const IconUser = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
)

const formatearHora = (fecha) => {
  try {
    return new Date(fecha).toLocaleTimeString('es-CO', {
      hour: '2-digit', minute: '2-digit'
    })
  } catch {
    return ''
  }
}

export default function ChatWindow({ contratacionId, receptorId, receptorNombre, onCerrar }) {
  const { usuario } = useAuth()
  const { mensajes, conectado, enviarMensaje } = useChat(contratacionId)
  const [texto, setTexto] = useState('')
  const mensajesEndRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => {
    mensajesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensajes])

  const handleEnviar = () => {
    if (!texto.trim()) return
    enviarMensaje(texto, receptorId, usuario)
    setTexto('')
    textareaRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleEnviar()
    }
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        backgroundColor: 'rgba(0,0,0,0.6)',
        display: 'flex', alignItems: 'flex-end',
        justifyContent: 'center', padding: 16,
      }}
      onClick={e => e.target === e.currentTarget && onCerrar()}
    >
      <div
        style={{
          width: '100%', maxWidth: 520,
          height: '70vh', maxHeight: 600,
          backgroundColor: 'hsl(var(--surface))',
          borderRadius: 20,
          display: 'flex', flexDirection: 'column',
          boxShadow: 'var(--shadow-xl)',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '14px 16px',
          borderBottom: '1px solid hsl(var(--border))',
          backgroundColor: 'hsl(var(--surface))',
          flexShrink: 0,
        }}>
          <div style={{
            width: 38, height: 38, borderRadius: '50%',
            backgroundColor: 'hsl(var(--primary-muted))',
            color: 'hsl(var(--primary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <IconUser />
          </div>

          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 600, fontSize: 15, color: 'hsl(var(--text-primary))' }}>
              {receptorNombre}
            </p>
            <p style={{
              fontSize: 12, fontWeight: 500,
              color: conectado ? 'hsl(var(--success))' : 'hsl(var(--text-tertiary))',
            }}>
              {conectado ? '● Conectado' : '○ Conectando...'}
            </p>
          </div>

          <button
            onClick={onCerrar}
            style={{
              width: 32, height: 32, borderRadius: 8,
              backgroundColor: 'hsl(var(--surface-muted))',
              border: 'none', cursor: 'pointer',
              color: 'hsl(var(--text-secondary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <IconX />
          </button>
        </div>

        {/* Mensajes */}
        <div style={{
          flex: 1, overflowY: 'auto',
          padding: '16px',
          display: 'flex', flexDirection: 'column', gap: 8,
        }}>
          {mensajes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <p style={{ fontSize: 13, color: 'hsl(var(--text-tertiary))' }}>
                Inicia la conversación con {receptorNombre}
              </p>
            </div>
          ) : (
            mensajes.map((msg) => {
              const esMio = msg.emisor_id === usuario?.id
              return (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    justifyContent: esMio ? 'flex-end' : 'flex-start',
                  }}
                >
                  <div style={{
                    maxWidth: '75%',
                    padding: '10px 14px',
                    borderRadius: esMio ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                    backgroundColor: esMio
                      ? 'hsl(var(--primary))'
                      : 'hsl(var(--surface-muted))',
                    opacity: msg.temporal ? 0.75 : 1,
                  }}>
                    <p style={{
                      fontSize: 14, lineHeight: 1.5,
                      color: esMio ? 'white' : 'hsl(var(--text-primary))',
                      wordBreak: 'break-word',
                    }}>
                      {msg.contenido}
                    </p>
                    <p style={{
                      fontSize: 11, marginTop: 4, textAlign: 'right',
                      color: esMio ? 'rgba(255,255,255,0.65)' : 'hsl(var(--text-tertiary))',
                    }}>
                      {formatearHora(msg.created_at)}
                      {msg.temporal && ' · enviando...'}
                    </p>
                  </div>
                </div>
              )
            })
          )}
          <div ref={mensajesEndRef} />
        </div>

        {/* Input */}
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid hsl(var(--border))',
          backgroundColor: 'hsl(var(--surface))',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
            <textarea
              ref={textareaRef}
              value={texto}
              onChange={e => setTexto(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Escribe un mensaje..."
              rows={1}
              autoComplete="off"
              style={{
                flex: 1, resize: 'none',
                padding: '10px 14px', fontSize: 14,
                fontFamily: 'inherit',
                border: '1.5px solid hsl(var(--border))',
                borderRadius: 12,
                backgroundColor: 'hsl(var(--surface))',
                color: 'hsl(var(--text-primary))',
                outline: 'none', maxHeight: 96,
                transition: 'border-color 200ms ease',
              }}
              onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
              onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
            />
            <button
              onClick={handleEnviar}
              disabled={!texto.trim() || !conectado}
              style={{
                width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                backgroundColor: texto.trim() && conectado
                  ? 'hsl(var(--primary))'
                  : 'hsl(var(--border))',
                color: texto.trim() && conectado ? 'white' : 'hsl(var(--text-tertiary))',
                border: 'none',
                cursor: texto.trim() && conectado ? 'pointer' : 'not-allowed',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 200ms ease',
              }}
              onMouseEnter={e => {
                if (texto.trim() && conectado)
                  e.currentTarget.style.backgroundColor = 'hsl(var(--primary-hover))'
              }}
              onMouseLeave={e => {
                if (texto.trim() && conectado)
                  e.currentTarget.style.backgroundColor = 'hsl(var(--primary))'
              }}
            >
              <IconSend />
            </button>
          </div>
          <p style={{ fontSize: 11, color: 'hsl(var(--text-tertiary))', marginTop: 6 }}>
            Enter para enviar · Shift+Enter para nueva línea
          </p>
        </div>
      </div>
    </div>
  )
}