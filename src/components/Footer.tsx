import { useRef, useState, type ChangeEvent } from 'react'
import { REPOSITORY } from '../data/sources'
import { useTranslation } from '../i18n'
import { createBackup, MAX_BACKUP_BYTES, parseBackup } from '../lib/backup'
import { download, filename } from '../lib/download'
import { isoToday } from '../lib/format'
import type { AssessmentState } from '../types'
import { Button } from './Button'

interface FooterProps {
  /** The visitor's own assessment, or null while the demo is open. */
  own: AssessmentState | null
  onRestore: (state: AssessmentState) => void
  onClear: () => void
}

type Dialog =
  | { kind: 'clear' }
  | { kind: 'restore'; backup: AssessmentState }
  | { kind: 'message'; text: 'restored' | 'restoreFailed' }

export function Footer({ own, onRestore, onClear }: FooterProps) {
  const { t } = useTranslation()
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const company = own?.profile?.companyName

  function restore(backup: AssessmentState) {
    onRestore(backup)
    setDialog({ kind: 'message', text: 'restored' })
  }

  async function readBackup(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    const backup = file.size <= MAX_BACKUP_BYTES ? parseBackup(await file.text()) : null
    // Without this, choosing the same file again would do nothing.
    input.value = ''
    if (!backup) setDialog({ kind: 'message', text: 'restoreFailed' })
    else if (company) setDialog({ kind: 'restore', backup })
    else restore(backup)
  }

  return (
    <footer className="mt-auto border-t border-line print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-5 text-sm text-muted sm:px-6">
        <p>
          {t.footer.privacy}{' '}
          <a href={REPOSITORY} rel="noreferrer" className="underline underline-offset-4 hover:text-ink">
            {t.footer.source}
          </a>
        </p>

        {own && dialog?.kind === 'clear' && (
          <Confirmation
            question={t.footer.clearQuestion}
            action={t.footer.clearConfirm}
            onConfirm={() => {
              setDialog(null)
              onClear()
            }}
            onCancel={() => setDialog(null)}
          />
        )}
        {own && dialog?.kind === 'restore' && (
          <Confirmation
            question={t.footer.restoreQuestion(dialog.backup.profile?.companyName ?? '')}
            action={t.footer.restoreConfirm}
            onConfirm={() => restore(dialog.backup)}
            onCancel={() => setDialog(null)}
          />
        )}
        {own && (dialog === null || dialog.kind === 'message') && (
          <div className="-mx-4 flex flex-wrap items-center">
            {company && (
              <Button
                variant="quiet"
                onClick={() =>
                  download(
                    filename(company, `backup-${isoToday()}.json`),
                    createBackup(own),
                    'application/json',
                  )
                }
              >
                {t.footer.backup}
              </Button>
            )}
            <Button variant="quiet" onClick={() => fileInput.current?.click()}>
              {t.footer.restore}
            </Button>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              aria-label={t.footer.restore}
              onChange={readBackup}
              className="hidden"
            />
            {company && (
              <Button variant="quiet" onClick={() => setDialog({ kind: 'clear' })}>
                {t.footer.clear}
              </Button>
            )}
          </div>
        )}

        <p role="status" className="w-full text-ink empty:hidden">
          {dialog?.kind === 'message' && t.footer[dialog.text]}
        </p>
      </div>
    </footer>
  )
}

interface ConfirmationProps {
  question: string
  action: string
  onConfirm: () => void
  onCancel: () => void
}

function Confirmation({ question, action, onConfirm, onCancel }: ConfirmationProps) {
  const { t } = useTranslation()
  return (
    <div role="group" aria-label={question} className="flex flex-wrap items-center gap-2">
      <span className="wrap-anywhere text-ink">{question}</span>
      <Button onClick={onConfirm}>{action}</Button>
      <Button variant="quiet" autoFocus onClick={onCancel}>
        {t.footer.cancel}
      </Button>
    </div>
  )
}
