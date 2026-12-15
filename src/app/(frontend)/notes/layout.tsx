/** Notes and every note end with their own content, without the site footer; see data-no-footer in globals.css. */
export default function NotesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <span data-no-footer hidden />
    </>
  )
}
