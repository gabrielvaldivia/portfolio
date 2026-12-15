/** The Valdivia Works logo, from Figma with its corners rounded: a black mark on white for dark mode, and the reverse in light mode. */
export function StudioLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 280" aria-hidden="true" className={className}>
      <rect className="fill-content" width="280" height="280" rx="28" />
      <path className="fill-inverse" d="M45 60h60l70 100v60h-60L45 120zM175 60h60v60h-60z" />
    </svg>
  )
}
