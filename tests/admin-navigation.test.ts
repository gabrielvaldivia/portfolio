import assert from 'node:assert/strict'
import test from 'node:test'
import type { Field } from 'payload'
import { Pages } from '../src/collections/Pages'
import { getAdminNavigation, type AdminNavigationPage } from '../src/lib/adminNavigation'
import { orderPersonalNavigationItems } from '../src/lib/siteNavigation'

const pages: AdminNavigationPage[] = [
  { id: 1, title: 'Home', slug: 'home', status: 'published', order: 1 },
  { id: 2, title: 'About', slug: 'about', status: 'published', order: 2 },
  { id: 3, title: 'Work', slug: 'work', status: 'published', order: 3 },
  { id: 4, title: 'Clients', slug: 'clients', status: 'published', order: 5 },
  { id: 5, title: 'Playground', slug: 'playground', status: 'published', order: 4 },
  { id: 7, title: 'Talks', slug: 'talks', status: 'published', order: 7 },
  { id: 8, title: 'Interviews', slug: 'interviews', status: 'published', order: 8 },
  { id: 9, title: 'Chat', slug: 'chat', status: 'draft', order: 9 },
  { id: 10, title: 'Press', slug: 'press', status: 'published', order: 10 },
  { id: 11, title: 'Books', slug: 'books', status: 'draft', order: 11 },
]

test('the admin lists the menu visitors see, then the other pages, each where it is edited', () => {
  const [menu, unlisted, studio] = getAdminNavigation(pages)

  assert.deepEqual(menu.items.map(({ label, admin }) => [label, admin]), [
    ['Home', '/collections/pages/1'],
    ['Valdivia Works', '/globals/valdivia-works-home'],
    ['Notes', '/collections/notes'],
    ['Playground', '/collections/pages/5'],
    ['Interviews', '/collections/pages/8'],
    ['Talks', '/collections/pages/7'],
    ['Press', '/collections/pages/10'],
    ['Credits', undefined],
  ])
  const site = orderPersonalNavigationItems([
    { label: 'Home', url: '/' }, { label: 'About', url: '/about' }, { label: 'Work', url: '/work' }, { label: 'Press', url: '/press' },
  ])
  assert.deepEqual(menu.items.map((item) => item.label), site.map((item) => item.label))

  assert.deepEqual(unlisted.items.map((item) => item.label), ['About', 'Work', 'Photos', 'People', 'Timeline', 'Chat', 'Activity', 'Books'])
  assert.equal(unlisted.items.at(-1)?.note, 'Draft')
  assert.deepEqual(studio.items.map((item) => item.label), ['Home', 'Work', 'Clients', 'Playground', 'Working together', 'Activity'])
})

test('each page shows only the fields it uses', () => {
  const visible = (slug: string | undefined) => Pages.fields.flatMap((field: Field) => {
    const condition = field.admin && 'condition' in field.admin ? field.admin.condition : undefined
    if (field.admin && 'hidden' in field.admin && field.admin.hidden) return []
    if (condition && !condition({ slug }, {}, {} as never)) return []
    if (field.type === 'ui') return []
    return 'name' in field ? [field.name] : 'fields' in field ? field.fields.flatMap((child) => ('name' in child ? [child.name] : [])) : []
  }).filter((name) => name !== 'title' && name !== 'slug')

  assert.deepEqual(visible('home'), ['portrait', 'portraitDark', 'intro', 'bio', 'links', 'meta'])
  assert.deepEqual(visible('about'), ['patents', 'meta'])
  assert.deepEqual(visible('talks'), ['talks', 'meta'])
  assert.deepEqual(visible('interviews'), ['interviews', 'meta'])
  assert.deepEqual(visible('chat'), ['chatQuestions', 'chatBackground', 'chatInstructions'])
  assert.deepEqual(visible('work'), ['meta'])
  assert.deepEqual(visible('clients'), ['clientsHeading', 'meta'])
  assert.deepEqual(visible('people'), ['peopleHeading', 'peopleDescription', 'meta'])
  assert.deepEqual(visible('press'), ['status', 'order', 'content', 'meta'])
  assert.deepEqual(visible(undefined), ['status', 'order', 'content', 'meta'])
})
