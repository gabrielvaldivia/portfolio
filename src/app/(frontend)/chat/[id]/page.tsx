import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Chat } from '@/components/Chat'
import { ChatView } from '@/components/ChatView'
import { ChatHeader } from '@/components/ChatHeader'
import { getPayload } from '@/lib/payload'
import { getFAQItems } from '@/lib/buildContext'
import { unstable_cache } from 'next/cache'
import { isPayloadUnavailable } from '@/lib/payload'

export const metadata: Metadata = {
  title: 'Chat — Gabriel Valdivia',
  description: 'Ask me anything.',
  robots: { index: false, follow: false },
}

export const revalidate = 3600

// Render each path on first visit, then cache it for the revalidate window.
// Without this, Next renders the route on every request.
export async function generateStaticParams() {
  return []
}

const getChatPageContent = unstable_cache(async () => {
  const payload = await getPayload()
  if (isPayloadUnavailable(payload)) throw new Error('Chat content unavailable')

  const [pages, allProjects, allPeople, allSideProjects] = await Promise.all([
    payload.find({ collection: 'pages', where: { slug: { in: ['chat', 'talks', 'interviews', 'about'] } }, depth: 0, limit: 4 }),
    payload.find({ collection: 'projects', sort: 'order', limit: 100, depth: 0, select: { title: true, slug: true } }),
    payload.find({ collection: 'people', limit: 100, depth: 0, select: { name: true, linkedIn: true } }),
    payload.find({ collection: 'side-projects', sort: 'order', limit: 100, depth: 0, select: { title: true, slug: true } }),
  ])

  const page = (slug: string) => (pages.docs as any[]).find((doc) => doc.slug === slug)
  const faqItems = getFAQItems(page('chat')?.chatQuestions)

  const projectLinks = allProjects.docs.map((p: any) => ({ title: p.title, slug: p.slug }))
  const peopleLinks = allPeople.docs
    .filter((p: any) => p.linkedIn)
    .map((p: any) => ({ name: p.name, linkedin: p.linkedIn }))
  const sideProjectLinks = allSideProjects.docs
    .filter((p: any) => p.slug)
    .map((p: any) => ({ title: p.title, slug: p.slug }))
  // Chat answers with the titles on Talks and Interviews. About keeps earlier entries, so links in saved chats that use an old title still work.
  const talkLinks = [page('talks'), page('interviews'), page('about')]
    .flatMap((doc) => [...(doc?.talks || []), ...(doc?.interviews || [])])
    .filter((t: any) => t.url && t.title)
    .map((t: any) => ({ title: t.title, url: t.url }))

  return { faqItems, projectLinks, peopleLinks, sideProjectLinks, talkLinks }
}, ['chat-page-content-v4'], { tags: ['chat-page-content'], revalidate: 3600 })

export default async function ChatByIdPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const isNew = id === 'new'
  const numericId = isNew ? null : Number(id)
  if (!isNew && (!Number.isFinite(numericId) || numericId! <= 0)) notFound()
  const { faqItems, projectLinks, peopleLinks, sideProjectLinks, talkLinks } = await getChatPageContent()

  return (
    <section>
        <div
          className="fixed inset-x-0 overflow-hidden tablet:min-h-[500px]"
          style={{
            height: 'var(--chat-viewport-height, 100dvh)',
            transform: 'translateY(var(--chat-viewport-top, 0px))',
          }}
        >
          <ChatHeader />
          <ChatView view="chat" chatHref={isNew ? '/chat/new' : `/chat/${numericId}`}>
            <Chat
              faqItems={faqItems}
              avatarUrl="/chat-avatar-light.webp"
              avatarUrlDark="/chat-avatar-dark.webp"
              projects={projectLinks}
              sideProjects={sideProjectLinks}
              people={peopleLinks}
              talks={talkLinks}
              persistentSidebar
              initialConversationId={isNew ? null : numericId}
            />
          </ChatView>
        </div>
    </section>
  )
}
