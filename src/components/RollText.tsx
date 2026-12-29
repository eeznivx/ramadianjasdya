type RollTextProps = {
  text: string
  className?: string
}

export function RollText({ text, className }: RollTextProps) {
  return (
    <span className={`roll ${className ?? ''}`.trim()}>
      <span className="roll-line">{text}</span>
      <span className="roll-line" aria-hidden="true">
        {text}
      </span>
    </span>
  )
}
