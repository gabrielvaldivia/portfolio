import assert from 'node:assert/strict'
import test from 'node:test'
import type { SanitizedPermissions } from 'payload'
import { getActiveSidebarItem, getAdminSidebar } from '../src/lib/adminSidebar'

const everything = {
  collections: new Proxy({}, { get: () => ({ read: true }) }),
  globals: new Proxy({}, { get: () => ({ read: true }) }),
} as unknown as SanitizedPermissions
const pageIds = new Map([['home', 1], ['talks', 7], ['interviews', 8], ['chat', 9]])
const toHref = (path: string) => `/admin${path}`
const sidebar = getAdminSidebar({ pageIds, permissions: everything, toHref })
const tabLabels = (pathname: string) => getActiveSidebarItem(pathname, sidebar)?.tabs?.map((tab) => tab.label)

test('the sidebar groups the admin by site', () => {
  assert.deepEqual(sidebar.map(({ label, items }) => [label, items.map((item) => item.label)]), [
    [undefined, ['Recent']],
    ['Personal', ['Home', 'Notes', 'Playground', 'Interviews', 'Talks', 'Photos', 'Timeline', 'Chat']],
    ['Valdivia Works', ['Home', 'Work', 'Clients', 'Working together', 'Settings']],
    ['Shared', ['People', 'Services', 'Media']],
  ])
  const ids = sidebar.flatMap((section) => section.items.map((item) => item.id))
  assert.equal(new Set(ids).size, ids.length)
})

test('Notes and Chat each open tabs, and stay highlighted in every tab', () => {
  for (const path of ['/admin/collections/notes', '/admin/collections/note-subscribers']) {
    assert.equal(getActiveSidebarItem(path, sidebar)?.id, 'personal-notes')
    assert.deepEqual(tabLabels(path), ['Notes', 'Subscribers'])
  }
  for (const path of ['/admin/collections/conversations', '/admin/collections/pages/9']) {
    assert.equal(getActiveSidebarItem(path, sidebar)?.id, 'personal-chat')
    assert.deepEqual(tabLabels(path), ['Conversations', 'Settings'])
  }
})

test('a document keeps its own title but highlights its row', () => {
  assert.deepEqual(getActiveSidebarItem('/admin/collections/note-subscribers/4', sidebar), {
    id: 'personal-notes', href: '/admin/collections/note-subscribers', tabs: undefined,
  })
  assert.equal(getActiveSidebarItem('/admin/collections/conversations/12', sidebar)?.id, 'personal-chat')
  assert.equal(getActiveSidebarItem('/admin/collections/conversations/12', sidebar)?.tabs, undefined)
})

test('pages outside the sidebar highlight nothing, and Recent only itself', () => {
  assert.equal(getActiveSidebarItem('/admin/collections/pages', sidebar), undefined)
  assert.equal(getActiveSidebarItem('/admin/collections/pages/3', sidebar), undefined)
  assert.equal(getActiveSidebarItem('/admin/collections/pages/90', sidebar), undefined)
  assert.equal(getActiveSidebarItem('/admin', sidebar)?.id, 'recent')
})

test('a row without its other tab opens the one it has', () => {
  const withoutChatPage = getAdminSidebar({ pageIds: new Map(), permissions: everything, toHref })
  const chat = withoutChatPage.flatMap((section) => section.items).find((item) => item.label === 'Chat')
  assert.equal(chat?.href, '/admin/collections/conversations')
  assert.equal(chat?.tabs, undefined)
  assert.deepEqual(getAdminSidebar({ pageIds, permissions: undefined, toHref }).map((section) => section.id), ['recent'])
})
