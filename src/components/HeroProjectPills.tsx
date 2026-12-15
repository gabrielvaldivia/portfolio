import { ServicePill } from '@/components/ServicePill'

export function HeroProjectPills({ pills = [] }: { pills?: string[] }) {
  if (!pills.length) return null

  return (
    <ul aria-label="Capabilities and industries" className="hero-project-pills mt-5 hidden min-w-0 flex-wrap gap-2.5 tablet:flex">
      {pills.map(title => (
        <li key={title} className="shrink-0">
          <ServicePill title={title} size="small" variant="on-media" />
        </li>
      ))}
    </ul>
  )
}
