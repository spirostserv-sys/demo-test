import { Info } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

/**
 * Plain-language help. Opens on hover for mouse users and on click, tap or Enter for everyone else.
 * The panel is positioned against the nearest `relative` ancestor, so it can use the full width of
 * the question card on small screens.
 */
export function InfoTip({ label, children }: { label: string; children: ReactNode }) {
  const [hovered, setHovered] = useState(false)
  const [pinned, setPinned] = useState(false)
  const id = useId()
  const open = hovered || pinned

  function close() {
    setHovered(false)
    setPinned(false)
  }

  return (
    <span
      onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onKeyDown={(event) => event.key === 'Escape' && close()}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setPinned((value) => !value)}
        onBlur={() => setPinned(false)}
        className="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-raised hover:text-ink"
      >
        <Info aria-hidden className="size-4.5" />
      </button>
      {/* Top padding bridges the gap to the button, so the pointer can move onto the text. */}
      <span
        id={id}
        role="status"
        className="absolute top-11 right-3 left-3 z-20 pt-2 empty:hidden sm:top-12 sm:left-auto sm:w-96"
      >
        {open && (
          <span className="block rounded-md border border-line-strong bg-raised p-4 text-sm leading-6 text-ink shadow-xl shadow-black/30">
            {children}
          </span>
        )}
      </span>
    </span>
  )
}
