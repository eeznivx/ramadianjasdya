type MorphTitleProps = {
  text: string
}

export function MorphTitle({ text }: MorphTitleProps) {
  return (
    <h1 className="morph-title" aria-label={text}>
      {text.split('').map((char, index) => (
        <span
          key={`${text}-${index}-${char}`}
          className="morph-char"
          style={{ animationDelay: `${index * 28}ms` }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </h1>
  )
}
