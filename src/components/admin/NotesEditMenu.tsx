'use client'

import { FormSubmit, PopupList, toast, useConfig, useDocumentInfo, useForm, useFormFields, useFormModified } from '@payloadcms/ui'
import { reduceFieldsToValues } from 'payload/shared'
import { useCallback, useEffect, useState } from 'react'
import { hasUnpublishedChanges } from '@/lib/noteChanges'

type NoteEditorView = 'writing' | 'metadata' | 'highlights'
const views: NoteEditorView[] = ['writing', 'metadata', 'highlights']

const TAB_SELECTOR = '.notes-editor-tabs .tabs-field__tab-button'

export function NotesPublishButton() {
  const publishDate = useFormFields(([fields]) => fields.publishedAt?.value) as string | undefined
  const { id, data, hasPublishedDoc, hasPublishPermission, unpublishedVersionCount, uploadStatus, setHasPublishedDoc,
    setMostRecentVersionIsAutosaved, setUnpublishedVersionCount } = useDocumentInfo()
  const modified = useFormModified()
  const { config: { routes: { api } } } = useConfig()
  const { submit } = useForm()
  const [pickerRequest, setPickerRequest] = useState(0)
  const [completedPublish, setCompletedPublish] = useState<{
    previousData: typeof data
    wasPublished: boolean
    hadSchedule: boolean
  } | null>(null)
  const future = Boolean(publishDate && new Date(publishDate).getTime() > Date.now())
  const schedule = typeof data?.scheduledFor === 'string' ? data.scheduledFor : null
  const scheduleChanged = Boolean(schedule && new Date(publishDate || '').getTime() !== new Date(schedule).getTime())
  // What readers see now. The editor opens on the newest draft, which can be ahead of it.
  const [publishedNote, setPublishedNote] = useState<typeof data>()
  // Unknown until the published note loads
  const edited = useFormFields(([fields]) => (
    publishedNote ? hasUnpublishedChanges(reduceFieldsToValues(fields, true), publishedNote) : undefined
  ))

  useEffect(() => {
    if (!id || !hasPublishedDoc) return
    const controller = new AbortController()
    fetch(`${api}/notes/${id}?depth=0&draft=false`, { credentials: 'same-origin', signal: controller.signal })
      .then((response) => (response.ok ? response.json() : undefined))
      // A publish that finished first is newer.
      .then((note) => { if (note?._status === 'published') setPublishedNote((current) => current ?? note) })
      .catch(() => {})
    return () => controller.abort()
  }, [api, hasPublishedDoc, id])

  useEffect(() => {
    if (!completedPublish || !data || data === completedPublish.previousData) return

    // Payload updates document data from the save response, while submit() can
    // return form fields that still contain the previous draft status.
    const published = data._status === 'published'
    setHasPublishedDoc(published)
    setPublishedNote(published ? data : undefined)
    setMostRecentVersionIsAutosaved(false)
    setUnpublishedVersionCount(0)
    setCompletedPublish(null)
    toast.success(published
      ? (completedPublish.wasPublished ? 'Changes saved' : 'Note published')
      : data.scheduledFor
        ? (completedPublish.hadSchedule ? 'Schedule updated' : 'Note scheduled')
        : 'Note saved')
  }, [completedPublish, data, setHasPublishedDoc, setMostRecentVersionIsAutosaved, setUnpublishedVersionCount])

  useEffect(() => {
    if (!pickerRequest) return

    // Metadata mounts on demand, and its date picker loads asynchronously.
    const observer = new MutationObserver(focusDate)
    function focusDate() {
      const input = document.querySelector<HTMLInputElement>('#field-publishedAt input')
      if (!input || !input.getClientRects().length) return
      observer.disconnect()
      input.scrollIntoView({ block: 'center' })
      input.focus({ preventScroll: true })
      input.click()
    }
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] })
    document.querySelectorAll<HTMLButtonElement>(TAB_SELECTOR)[views.indexOf('metadata')]?.click()
    const frame = requestAnimationFrame(focusDate)
    // Stop watching every editor mutation if the field never appears.
    const giveUp = setTimeout(() => observer.disconnect(), 5_000)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      clearTimeout(giveUp)
    }
  }, [pickerRequest])

  if (!hasPublishPermission) return null

  const publish = async () => {
    const result = await submit({
      action: `${api}/notes${id ? `/${id}` : ''}?depth=0`,
      method: id ? 'PATCH' : 'POST',
      overrides: { _status: 'published' },
      disableSuccessStatus: true,
    })
    if (!result?.res.ok) return
    setCompletedPublish({ previousData: data, wasPublished: hasPublishedDoc, hadSchedule: Boolean(schedule) })
  }

  // A published note that reads the same as it does on the site has nothing to publish.
  // Until that note loads, go by whether there are drafts newer than it.
  const upToDate = !future && hasPublishedDoc && !(edited ?? (modified || unpublishedVersionCount > 0))
  const scheduleLabel = schedule ? (scheduleChanged ? 'Save schedule' : 'Update schedule') : 'Schedule'
  const publishLabel = future ? scheduleLabel : hasPublishedDoc ? 'Save changes' : 'Publish'
  // The first word is enough on small phones
  const compactPublishLabel = publishLabel.split(' ')[0]

  return (
    <FormSubmit buttonId="action-save" type="button" size="medium" aria-label={publishLabel}
      disabled={uploadStatus === 'uploading' || upToDate}
      onClick={schedule && future && !scheduleChanged ? () => setPickerRequest((request) => request + 1) : publish}>
      <span className="notes-publish-label-full">{publishLabel}</span>
      <span className="notes-publish-label-compact" aria-hidden="true">{compactPublishLabel}</span>
    </FormSubmit>
  )
}

function getActiveView(): NoteEditorView {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>(TAB_SELECTOR))
  const activeIndex = tabs.findIndex((tab) => tab.classList.contains('tabs-field__tab-button--active'))

  return views[activeIndex] || 'writing'
}

export function NotesEditMenu() {
  const { collectionSlug, id, data } = useDocumentInfo()
  const { config: { routes: { api } } } = useConfig()
  const { submit } = useForm()
  const cancelSchedule = async () => {
    // Save any current edits before removing the schedule.
    const saved = await submit({ overrides: { _status: 'draft' }, action: `${api}/notes/${id}?draft=true`,
      method: 'PATCH', skipValidation: true, disableSuccessStatus: true })
    if (!saved?.res.ok) return
    const response = await fetch(`${api}/notes/${id}/cancel-schedule`, { method: 'POST', credentials: 'same-origin' })
    if (!response.ok) { toast.error('Could not cancel the schedule'); return }
    window.location.reload()
  }
  const [activeView, setActiveView] = useState<NoteEditorView>('writing')

  useEffect(() => {
    if (collectionSlug !== 'notes') return

    const syncActiveView = () => setActiveView(getActiveView())
    let tabsObserver: MutationObserver | undefined

    const observeTabs = () => {
      const tabs = document.querySelector('.notes-editor-tabs')
      if (!tabs) return false

      syncActiveView()
      tabsObserver = new MutationObserver(syncActiveView)
      tabsObserver.observe(tabs, {
        attributes: true,
        attributeFilter: ['class'],
        subtree: true,
      })

      return true
    }

    if (observeTabs()) {
      return () => tabsObserver?.disconnect()
    }

    const mountObserver = new MutationObserver(() => {
      if (observeTabs()) {
        mountObserver.disconnect()
      }
    })

    mountObserver.observe(document.body, {
      childList: true,
      subtree: true,
    })

    return () => {
      mountObserver.disconnect()
      tabsObserver?.disconnect()
    }
  }, [collectionSlug])

  const selectView = useCallback((view: NoteEditorView) => {
    const index = views.indexOf(view)
    const tabs = document.querySelectorAll<HTMLButtonElement>(TAB_SELECTOR)

    tabs[index]?.click()
    setActiveView(view)
  }, [])

  if (collectionSlug !== 'notes') {
    return null
  }

  return (
    <>
      <p className="popup-list-group-label notes-edit-menu-editor-label">Editor</p>
      <PopupList.Button
        active={activeView === 'writing'}
        id="notes-edit-menu-writing"
        onClick={() => selectView('writing')}
      >
        Writing
      </PopupList.Button>
      <PopupList.Button
        active={activeView === 'metadata'}
        id="notes-edit-menu-metadata"
        onClick={() => selectView('metadata')}
      >
        Metadata
      </PopupList.Button>
      <PopupList.Button
        active={activeView === 'highlights'}
        id="notes-edit-menu-highlights"
        onClick={() => selectView('highlights')}
      >
        Highlights
      </PopupList.Button>
      <hr className="popup-divider notes-edit-menu-divider" />
      {data?.scheduledFor && <PopupList.Button id="notes-cancel-schedule" onClick={cancelSchedule}>
        Cancel schedule
      </PopupList.Button>}
    </>
  )
}
