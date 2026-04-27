import { useState } from 'react'

export default function SelectorEstrellas({ valor, onChange, readonly = false }) {
  const [hover, setHover] = useState(0)

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((estrella) => (
        <button
          key={estrella}
          type="button"
          disabled={readonly}
          onClick={() => !readonly && onChange && onChange(estrella)}
          onMouseEnter={() => !readonly && setHover(estrella)}
          onMouseLeave={() => !readonly && setHover(0)}
          className={`text-3xl transition-transform ${
            !readonly ? 'hover:scale-110 cursor-pointer' : 'cursor-default'
          }`}
        >
          <span className={
            estrella <= (hover || valor)
              ? 'text-yellow-400'
              : 'text-gray-200'
          }>
            ★
          </span>
        </button>
      ))}
    </div>
  )
}