import katex from 'katex'
import { useMemo } from 'react'

export function Equation({
  tex,
  display = true,
  ariaLabel,
}: {
  tex: string
  display?: boolean
  ariaLabel: string
}) {
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        throwOnError: false,
        displayMode: display,
      }),
    [tex, display],
  )

  return (
    <div
      className="equation"
      role="img"
      aria-label={ariaLabel}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
