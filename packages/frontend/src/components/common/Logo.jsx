export default function Logo({ size = 'md', onClick }) {
  const sizes = {
    sm: { container: 26, text: 14 },
    md: { container: 30, text: 16 },
    lg: { container: 36, text: 20 },
  }
  const s = sizes[size] || sizes.md

  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        cursor: onClick ? 'pointer' : 'default',
        userSelect: 'none',
      }}
    >
      {/* Ícono PW */}
      <div style={{
        width: s.container, height: s.container,
        borderRadius: Math.round(s.container * 0.28),
        backgroundColor: 'hsl(var(--primary))',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <span style={{
          color: 'white', fontWeight: 800,
          fontSize: Math.round(s.container * 0.42),
          letterSpacing: '-0.04em',
          lineHeight: 1,
          fontFamily: 'inherit',
        }}>
          PW
        </span>
      </div>

      {/* Texto */}
      <span style={{
        fontWeight: 700,
        fontSize: s.text,
        color: 'hsl(var(--text-primary))',
        letterSpacing: '-0.025em',
        lineHeight: 1,
      }}>
        Pronto<span style={{ color: 'hsl(var(--primary))' }}>Work</span>
      </span>
    </div>
  )
}