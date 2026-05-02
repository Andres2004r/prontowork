import { useState } from 'react'
import { Check, X, AlertTriangle, Info, ChevronRight, Star, Loader2 } from 'lucide-react'

// ── BUTTON ──
export function Button({
  children, variant = 'primary', size = 'md',
  loading = false, disabled = false, icon, onClick,
  type = 'button', className = '', fullWidth = false
}) {
  const base = [
    'inline-flex items-center justify-center gap-2 font-semibold',
    'rounded-[10px] transition-all duration-200 cursor-pointer',
    'select-none focus-visible:outline-none focus-visible:ring-2',
    'focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed',
    fullWidth ? 'w-full' : '',
    className
  ].join(' ')

  const sizes = {
    xs:  'px-3 py-1.5 text-xs min-h-[32px]',
    sm:  'px-3 py-2 text-sm min-h-[36px]',
    md:  'px-4 py-2.5 text-sm min-h-[44px]',
    lg:  'px-6 py-3 text-base min-h-[52px]',
  }

  const variantStyles = {
    primary:     'bg-primary text-white hover:bg-primary-hover active:scale-[0.98] shadow-pw-xs hover:shadow-pw-sm',
    secondary:   'border-[1.5px] border-primary text-primary hover:bg-primary-muted',
    ghost:       'text-[hsl(var(--text-secondary))] hover:bg-surface-muted',
    destructive: 'bg-error-muted text-error hover:bg-error/10',
    accent:      'bg-accent text-white hover:opacity-90',
    muted:       'bg-surface-muted text-[hsl(var(--text-secondary))] hover:bg-border',
  }

  return (
    <button
      type={type}
      className={`${base} ${sizes[size]} ${variantStyles[variant]}`}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading
        ? <Loader2 size={15} className="animate-spin" />
        : icon && <span className="flex-shrink-0">{icon}</span>
      }
      {children}
    </button>
  )
}

// ── INPUT ──
export function Input({
  label, placeholder, type = 'text', error, hint,
  icon, name, value, onChange, required = false,
  autoComplete = 'off', rows, disabled = false
}) {
  const [focused, setFocused] = useState(false)
  const isTextarea = type === 'textarea'

  const inputStyle = {
    width: '100%',
    padding: icon ? '10px 14px 10px 40px' : '10px 14px',
    fontSize: '15px',
    fontFamily: 'inherit',
    border: `1.5px solid ${error ? 'hsl(var(--error))' : focused ? 'hsl(var(--primary))' : 'hsl(var(--border))'}`,
    borderRadius: '10px',
    backgroundColor: 'hsl(var(--surface))',
    color: 'hsl(var(--text-primary))',
    outline: 'none',
    boxShadow: focused ? `0 0 0 3px hsl(var(--primary-muted))` : error ? `0 0 0 3px hsl(var(--error-muted))` : 'none',
    transition: 'all 200ms ease',
    resize: isTextarea ? 'none' : undefined,
  }

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-semibold" style={{ color: 'hsl(var(--text-primary))' }}>
          {label}{required && <span className="text-error ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'hsl(var(--text-tertiary))' }}>
            {icon}
          </div>
        )}
        {isTextarea ? (
          <textarea
            name={name} value={value} onChange={onChange}
            placeholder={placeholder} required={required}
            autoComplete={autoComplete} rows={rows || 3}
            disabled={disabled}
            style={inputStyle}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          />
        ) : (
          <input
            type={type} name={name} value={value} onChange={onChange}
            placeholder={placeholder} required={required}
            autoComplete={autoComplete} disabled={disabled}
            style={inputStyle}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          />
        )}
      </div>
      {error && (
        <p className="text-xs font-medium flex items-center gap-1"
          style={{ color: 'hsl(var(--error))' }}>
          <X size={12} /> {error}
        </p>
      )}
      {hint && !error && (
        <p className="text-xs" style={{ color: 'hsl(var(--text-tertiary))' }}>{hint}</p>
      )}
    </div>
  )
}

// ── CARD ──
export function Card({ children, hover = false, className = '', onClick, padding = 'p-5' }) {
  return (
    <div
      className={`pw-card ${hover ? 'pw-card-hover cursor-pointer' : ''} ${className}`}
      onClick={onClick}
    >
      <div className={padding}>{children}</div>
    </div>
  )
}

// ── BADGE ──
export function Badge({ children, variant = 'default' }) {  const variants = {

    default:   { bg: 'hsl(var(--primary-muted))', color: 'hsl(var(--primary))' },
    success:   { bg: 'hsl(var(--success-muted))', color: 'hsl(var(--success))' },
    warning:   { bg: 'hsl(var(--warning-muted))', color: 'hsl(var(--warning))' },
    error:     { bg: 'hsl(var(--error-muted))',   color: 'hsl(var(--error))'   },
    accent:    { bg: 'hsl(var(--accent-muted))',  color: 'hsl(var(--accent))'  },
    muted:     { bg: 'hsl(var(--surface-muted))', color: 'hsl(var(--text-secondary))' },
    info:      { bg: 'hsl(var(--info-muted))',    color: 'hsl(var(--info))'    },
  }
  const v = variants[variant] || variants.default
  return (
    <span
      className="pw-badge"
      style={{ backgroundColor: v.bg, color: v.color }}
    >
      {children}
    </span>
  )
}

// ── TOAST ──
export function Toast({ type = 'success', message, onClose }) {
  const config = {
    success: { icon: <Check size={13} />, bg: 'hsl(var(--success-muted))', color: 'hsl(var(--success))', border: 'hsl(var(--success) / 0.2)' },
    error:   { icon: <X size={13} />,    bg: 'hsl(var(--error-muted))',   color: 'hsl(var(--error))',   border: 'hsl(var(--error) / 0.2)'   },
    warning: { icon: <AlertTriangle size={13} />, bg: 'hsl(var(--warning-muted))', color: 'hsl(var(--warning))', border: 'hsl(var(--warning) / 0.2)' },
    info:    { icon: <Info size={13} />, bg: 'hsl(var(--info-muted))',    color: 'hsl(var(--info))',    border: 'hsl(var(--info) / 0.2)'    },
  }
  const c = config[type]

  return (
    <div
      className="flex items-start gap-3 px-4 py-3 rounded-[12px] shadow-pw-lg animate-in slide-in-from-right-4"
      style={{
        backgroundColor: c.bg,
        border: `1px solid ${c.border}`,
        minWidth: 280, maxWidth: 380
      }}
    >
      <span
        className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center mt-0.5"
        style={{ backgroundColor: c.color, color: '#fff' }}
      >
        {c.icon}
      </span>
      <p className="text-sm font-medium flex-1" style={{ color: 'hsl(var(--text-primary))' }}>
        {message}
      </p>
      <button
        onClick={onClose}
        className="flex-shrink-0 transition-pw-fast hover:opacity-70"
        style={{ color: 'hsl(var(--text-tertiary))' }}
      >
        <X size={14} />
      </button>
    </div>
  )
}

// ── TOAST CONTAINER ──
export function ToastContainer({ toasts, onClose }) {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id} className="pointer-events-auto">
          <Toast type={t.type} message={t.message} onClose={() => onClose(t.id)} />
        </div>
      ))}
    </div>
  )
}

// ── SKELETON ──
export function Skeleton({ width = '100%', height = '16px', rounded = '8px', className = '' }) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{ width, height, borderRadius: rounded }}
    />
  )
}

export function SkeletonCard() {
  return (
    <div className="pw-card p-5 space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton width="48px" height="48px" rounded="12px" />
        <div className="flex-1 space-y-2">
          <Skeleton width="65%" height="14px" />
          <Skeleton width="45%" height="12px" />
        </div>
      </div>
      <Skeleton width="100%" height="12px" />
      <Skeleton width="80%" height="12px" />
      <div className="flex gap-2 pt-1">
        <Skeleton width="70px" height="24px" rounded="9999px" />
        <Skeleton width="90px" height="24px" rounded="9999px" />
      </div>
    </div>
  )
}

// ── EMPTY STATE ──
export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div
        className="w-14 h-14 rounded-[16px] flex items-center justify-center mb-4"
        style={{ backgroundColor: 'hsl(var(--primary-muted))', color: 'hsl(var(--primary))' }}
      >
        {icon}
      </div>
      <h4 className="mb-2" style={{ color: 'hsl(var(--text-primary))' }}>{title}</h4>
      <p className="text-sm max-w-xs mb-6" style={{ color: 'hsl(var(--text-secondary))', lineHeight: 1.7 }}>
        {description}
      </p>
      {action}
    </div>
  )
}

// ── STAR RATING ──
export function StarRating({ value = 0, onChange, readonly = false, size = 'md' }) {
  const [hover, setHover] = useState(0)
  const sizes = { sm: 18, md: 24, lg: 32 }
  const s = sizes[size] || 24

  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(star => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => !readonly && onChange?.(star)}
          onMouseEnter={() => !readonly && setHover(star)}
          onMouseLeave={() => !readonly && setHover(0)}
          className={`transition-pw-fast ${!readonly ? 'hover:scale-110' : ''} ${readonly ? 'cursor-default' : 'cursor-pointer'}`}
          aria-label={`${star} estrella${star > 1 ? 's' : ''}`}
        >
          <Star
            size={s}
            fill={star <= (hover || value) ? 'hsl(var(--warning))' : 'none'}
            color={star <= (hover || value) ? 'hsl(var(--warning))' : 'hsl(var(--border-strong))'}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </div>
  )
}

// ── PAGE HEADER ──
export function PageHeader({ title, subtitle, action, back }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div className="flex items-start gap-3">
        {back && (
          <button
            onClick={back}
            className="mt-0.5 p-1.5 rounded-[8px] transition-pw hover:bg-surface-muted"
            style={{ color: 'hsl(var(--text-secondary))' }}
          >
            <ChevronRight size={18} className="rotate-180" />
          </button>
        )}
        <div>
          <h2 style={{ color: 'hsl(var(--text-primary))' }}>{title}</h2>
          {subtitle && (
            <p className="text-sm mt-0.5" style={{ color: 'hsl(var(--text-secondary))' }}>
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  )
}


