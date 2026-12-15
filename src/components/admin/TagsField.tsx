'use client'

import { FieldDescription, FieldError, FieldLabel, useConfig, useDocumentInfo, useField } from '@payloadcms/ui'
import type { TextFieldClientComponent } from 'payload'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { collectTags, matchSpelling, matchTags } from '@/lib/tagSuggestions'
import './TagsField.scss'

function normalizeTags(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((tag): tag is string => typeof tag === 'string' && tag.trim() !== '') : []
}

/**
 * Tag input for `text` fields with `hasMany`. Payload's built-in version did not add tags on Enter here,
 * so this one handles it directly: Enter, Tab or a comma adds the typed tag; Backspace in an empty box removes the last.
 * Typing suggests tags already used in the same collection; the arrow keys or the mouse pick one.
 */
export const TagsField: TextFieldClientComponent = (props) => {
  const { field } = props
  const { path, value, setValue, disabled, showError } = useField<string[]>({ potentiallyStalePath: props.path })
  const { config: { routes: { api } } } = useConfig()
  const { collectionSlug } = useDocumentInfo()
  const [draft, setDraft] = useState('')
  const [known, setKnown] = useState<string[]>([])
  const [loadFailed, setLoadFailed] = useState(false)
  const [open, setOpen] = useState(false)
  // -1 means no suggestion is highlighted, so Enter adds the typed text.
  const [highlighted, setHighlighted] = useState(-1)
  const menuRef = useRef<HTMLUListElement>(null)
  const tags = normalizeTags(value)
  const readOnly = Boolean(props.readOnly || disabled)
  const inputId = `field-${path.replace(/\./g, '__')}`
  const menuId = `${inputId}-suggestions`
  const suggestions = open && !readOnly ? matchTags(known, draft, tags) : []
  const menuOpen = suggestions.length > 0

  useEffect(() => {
    if (!collectionSlug) return
    const controller = new AbortController()
    const query = new URLSearchParams({ pagination: 'false', depth: '0', joins: 'false', [`select[${field.name}]`]: 'true' })
    void fetch(`${api}/${collectionSlug}?${query}`, {
      credentials: 'include',
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10_000)]),
    }).then(async (response) => {
      if (!response.ok) throw new Error('Tag suggestions could not load')
      const data = await response.json()
      if (controller.signal.aborted) return
      setKnown(collectTags(data.docs, field.name))
      setLoadFailed(false)
    }).catch(() => {
      if (!controller.signal.aborted) setLoadFailed(true)
    })
    return () => controller.abort()
  }, [api, collectionSlug, field.name])

  useEffect(() => {
    menuRef.current?.children[highlighted]?.scrollIntoView({ block: 'nearest' })
  }, [highlighted])

  const updateDraft = (text: string, showMenu: boolean) => {
    setDraft(text)
    setOpen(showMenu)
    setHighlighted(-1)
  }

  const addTags = (text: string) => {
    const next = [...tags]
    for (const part of text.split(',')) {
      const tag = matchSpelling(known, part)
      if (tag && !next.some((existing) => existing.toLowerCase() === tag.toLowerCase())) next.push(tag)
    }
    if (next.length !== tags.length) setValue(next)
    updateDraft('', false)
  }

  const removeTag = (index: number) => setValue(tags.filter((_, i) => i !== index))

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!menuOpen) {
        setOpen(true)
        setHighlighted(-1)
        return
      }
      // Moving past either end returns to the typed text.
      const positions = suggestions.length + 1
      const step = event.key === 'ArrowDown' ? 1 : -1
      setHighlighted(((highlighted + 1 + step + positions) % positions) - 1)
    } else if (event.key === 'Escape' && menuOpen) {
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
      setHighlighted(-1)
    } else if ((event.key === 'Enter' || event.key === 'Tab') && menuOpen && suggestions[highlighted]) {
      event.preventDefault()
      addTags(suggestions[highlighted])
    } else if ((event.key === 'Enter' || event.key === ',' || (event.key === 'Tab' && draft.trim())) && draft.trim()) {
      event.preventDefault()
      addTags(draft)
    } else if (event.key === 'Enter') {
      // Never let Enter in this box submit the whole form.
      event.preventDefault()
    } else if (event.key === 'Backspace' && !draft && tags.length) {
      removeTag(tags.length - 1)
    }
  }

  return (
    <div className={`field-type text tags-field${showError ? ' error' : ''}`}>
      <FieldLabel htmlFor={inputId} label={field.label} path={path} required={field.required} />
      <div className="tags-field__box">
        <div className="tags-field__control" onClick={(event) => event.currentTarget.querySelector('input')?.focus()}>
          <FieldError path={path} showError={showError} />
          {tags.map((tag, index) => (
            <span className="tags-field__tag" key={`${tag}-${index}`}>
              {tag}
              {!readOnly && (
                <button type="button" className="tags-field__remove" aria-label={`Remove ${tag}`} onClick={() => removeTag(index)}>
                  ×
                </button>
              )}
            </span>
          ))}
          <input
            id={inputId}
            className="tags-field__input rs__input"
            type="text"
            role="combobox"
            autoComplete="off"
            aria-autocomplete="list"
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? menuId : undefined}
            aria-activedescendant={menuOpen && suggestions[highlighted] ? `${menuId}-${highlighted}` : undefined}
            value={draft}
            disabled={readOnly}
            placeholder={tags.length ? '' : 'Type a tag and press Enter'}
            onChange={(event) => {
              // Pasting "a, b, c" adds each tag at once.
              if (event.target.value.includes(',')) addTags(event.target.value)
              else updateDraft(event.target.value, event.target.value.trim() !== '')
            }}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              if (draft.trim()) addTags(draft)
              else updateDraft('', false)
            }}
          />
        </div>
        {menuOpen && (
          <ul
            ref={menuRef}
            id={menuId}
            className="tags-field__menu"
            role="listbox"
            aria-label="Existing tags"
            // Keep focus in the input, so a click picks the tag before blur adds the typed text.
            onMouseDown={(event) => event.preventDefault()}
            onMouseLeave={() => setHighlighted(-1)}
          >
            {suggestions.map((tag, index) => (
              <li
                key={tag}
                id={`${menuId}-${index}`}
                className="tags-field__option"
                role="option"
                aria-selected={index === highlighted}
                onMouseMove={() => setHighlighted(index)}
                onClick={() => addTags(tag)}
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>
      {loadFailed && <p className="tags-field__notice" role="status">Existing tags could not load. You can still type your own.</p>}
      <FieldDescription description={field.admin?.description} path={path} />
    </div>
  )
}
