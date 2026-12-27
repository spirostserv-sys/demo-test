import { useState } from 'react'
import { Button } from './Button'

interface FooterProps {
  canClear: boolean
  onClear: () => void
}

export function Footer({ canClear, onClear }: FooterProps) {
  const [confirming, setConfirming] = useState(false)

  return (
    <footer className="mt-auto border-t border-line print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-5 text-sm text-muted sm:px-6">
        <p>Your answers stay in this browser. Nothing is sent to a server.</p>
        {canClear &&
          (confirming ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-ink">Delete your profile and all answers?</span>
              <Button
                onClick={() => {
                  setConfirming(false)
                  onClear()
                }}
              >
                Delete
              </Button>
              <Button variant="quiet" autoFocus onClick={() => setConfirming(false)}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button variant="quiet" className="-mx-4" onClick={() => setConfirming(true)}>
              Clear my data
            </Button>
          ))}
      </div>
    </footer>
  )
}
