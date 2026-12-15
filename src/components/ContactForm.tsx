'use client'

import { useId, useLayoutEffect, useRef, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react'
import { cn } from '@/lib/cn'

type SubmitState = 'idle' | 'sending' | 'sent' | 'error'
type FieldName = 'fromEmail' | 'subject' | 'message'
// An empty field shows its error as the placeholder; a filled one shows it beneath.
type FieldError = { text: string; filled: boolean }
type FieldErrors = Partial<Record<FieldName, FieldError>>

function placeholderFor(error: FieldError | undefined, fallback: string) {
  return error && !error.filled ? error.text : fallback
}

export type ContactDraft = Record<FieldName, string>
export const EMPTY_CONTACT_DRAFT: ContactDraft = { fromEmail: '', subject: '', message: '' }

/** The draft lives in the parent, so the two places Home shows this form stay in step. */
export function ContactForm({ email, draft, onDraftChange }: {
  email: string
  draft: ContactDraft
  onDraftChange: Dispatch<SetStateAction<ContactDraft>>
}) {
  const id = useId()
  const messageRef = useRef<HTMLTextAreaElement>(null)
  const [copyLabel, setCopyLabel] = useState('Copy')
  const [submitState, setSubmitState] = useState<SubmitState>('idle')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [error, setError] = useState('')

  // Grow with the message, including text typed in the other copy of the form.
  useLayoutEffect(() => {
    const textarea = messageRef.current
    if (!textarea) return
    textarea.style.height = 'auto'
    if (draft.message) textarea.style.height = `${textarea.scrollHeight}px`
  }, [draft.message])

  function changeField(field: FieldName, value: string) {
    onDraftChange((current) => ({ ...current, [field]: value }))
    clearFieldError(field)
    setSubmitState((current) => (current === 'sent' ? 'idle' : current))
  }

  function clearFieldError(field: FieldName) {
    setFieldErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      setCopyLabel('Copied')
      window.setTimeout(() => setCopyLabel('Copy'), 1500)
    } catch {
      setCopyLabel('Could not copy')
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const form = event.currentTarget
    const formData = new FormData(form)
    const fromEmail = draft.fromEmail.trim()
    const subject = draft.subject.trim()
    const message = draft.message.trim()
    const nextFieldErrors: FieldErrors = {}

    if (!fromEmail) nextFieldErrors.fromEmail = { text: 'Enter your email.', filled: false }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fromEmail)) nextFieldErrors.fromEmail = { text: 'Use a valid email address.', filled: true }
    if (!subject) nextFieldErrors.subject = { text: 'Add a subject.', filled: false }
    if (!message) nextFieldErrors.message = { text: 'Add a message.', filled: false }
    else if (message.length < 10) nextFieldErrors.message = { text: 'Add a little more detail.', filled: true }

    if (Object.keys(nextFieldErrors).length) {
      setFieldErrors(nextFieldErrors)
      setSubmitState('idle')
      setError('')
      const firstInvalidField = (['fromEmail', 'subject', 'message'] as FieldName[])
        .find((field) => nextFieldErrors[field])
      const input = firstInvalidField ? form.elements.namedItem(firstInvalidField) : null
      if (input instanceof HTMLElement) input.focus()
      return
    }

    setFieldErrors({})
    setSubmitState('sending')
    setError('')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          fromEmail,
          subject,
          message,
          website: formData.get('website'),
        }),
      })
      const result = await response.json()

      if (!response.ok) throw new Error(result.error || 'Could not send your message.')

      onDraftChange(EMPTY_CONTACT_DRAFT)
      setSubmitState('sent')
    } catch (submitError) {
      setSubmitState('error')
      setError(submitError instanceof Error ? submitError.message : 'Could not send your message.')
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col" aria-label="Contact form">
      <div className="grid grid-cols-6 items-baseline gap-x-4 border-b border-border pb-4">
        <span className="text-body text-text-muted">To</span>
        <div className="col-span-5 flex w-full min-w-0 items-baseline gap-3 text-left">
          <span className="truncate text-body">{email}</span>
          <button
            type="button"
            onClick={copyEmail}
            className="ml-auto shrink-0 cursor-pointer text-caption text-text-muted transition-colors duration-150 hover:text-text-strong"
          >
            {copyLabel}
          </button>
        </div>
      </div>

      <label className={cn(
        'grid grid-cols-6 items-baseline gap-x-4 border-b py-4',
        fieldErrors.fromEmail ? 'border-red-500/50' : 'border-border',
      )}>
        <span className="text-body text-text-muted">From</span>
        <input
          name="fromEmail"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder={placeholderFor(fieldErrors.fromEmail, 'you@example.com')}
          aria-invalid={Boolean(fieldErrors.fromEmail)}
          aria-describedby={fieldErrors.fromEmail ? `${id}-from-error` : undefined}
          value={draft.fromEmail}
          onChange={(event) => changeField('fromEmail', event.target.value)}
          className={cn(
            'col-span-5 w-full bg-transparent text-left text-body text-text-strong outline-none',
            fieldErrors.fromEmail ? 'placeholder:text-text-error' : 'placeholder:text-text-muted',
          )}
        />
        {fieldErrors.fromEmail && (
          <span
            id={`${id}-from-error`}
            className={fieldErrors.fromEmail.filled ? 'col-span-5 col-start-2 mt-2 text-caption text-text-error' : 'sr-only'}
          >
            {fieldErrors.fromEmail.text}
          </span>
        )}
      </label>

      <label className={cn(
        'grid grid-cols-6 items-baseline gap-x-4 border-b py-4',
        fieldErrors.subject ? 'border-red-500/50' : 'border-border',
      )}>
        {/* Too narrow for this label on phones, where the placeholder says it instead, as for the message. */}
        <span className="sr-only text-body text-text-muted tablet:not-sr-only">Subject</span>
        <input
          name="subject"
          type="text"
          required
          maxLength={160}
          placeholder={placeholderFor(fieldErrors.subject, 'Subject')}
          aria-invalid={Boolean(fieldErrors.subject)}
          aria-describedby={fieldErrors.subject ? `${id}-subject-error` : undefined}
          value={draft.subject}
          onChange={(event) => changeField('subject', event.target.value)}
          className={cn(
            'col-span-6 w-full bg-transparent text-left text-body text-text-strong outline-none tablet:col-span-5',
            fieldErrors.subject ? 'placeholder:text-text-error' : 'placeholder:text-text-muted tablet:placeholder:text-transparent',
          )}
        />
        {fieldErrors.subject && (
          <span
            id={`${id}-subject-error`}
            className={fieldErrors.subject.filled ? 'col-span-5 col-start-2 mt-2 text-caption text-text-error' : 'sr-only'}
          >
            {fieldErrors.subject.text}
          </span>
        )}
      </label>

      <label className="pt-4">
        <span className="sr-only">Message</span>
        <textarea
          ref={messageRef}
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={4}
          placeholder={placeholderFor(fieldErrors.message, 'Message')}
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={fieldErrors.message ? `${id}-message-error` : undefined}
          value={draft.message}
          onChange={(event) => changeField('message', event.target.value)}
          className={cn(
            'block w-full resize-none overflow-hidden bg-transparent text-left text-body text-text-strong outline-none',
            fieldErrors.message ? 'placeholder:text-text-error' : 'placeholder:text-text-muted',
          )}
        />
        {fieldErrors.message && (
          <span
            id={`${id}-message-error`}
            className={fieldErrors.message.filled ? 'mt-2 block text-caption text-text-error' : 'sr-only'}
          >
            {fieldErrors.message.text}
          </span>
        )}
      </label>

      <input name="website" type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={submitState === 'sending'}
          className="cursor-pointer rounded-full border border-border-strong px-5 py-2.5 text-body transition-colors duration-150 hover:bg-background-alt disabled:cursor-default disabled:opacity-50"
        >
          {submitState === 'sending' ? 'Sending…' : 'Send'}
        </button>
        {submitState === 'sent' && <p className="text-caption text-text-muted" role="status">Message sent.</p>}
        {submitState === 'error' && <p className="text-caption text-text-error" role="alert">{error}</p>}
      </div>
    </form>
  )
}
