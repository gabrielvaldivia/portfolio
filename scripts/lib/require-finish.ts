// Exit code 0 has to mean the script finished. Node also exits with 0 when the event loop
// empties while an import or a promise is still pending, and libraries may call
// process.exit(0) when they give up. Import this before anything else, so it is already
// watching while the other imports load, and call finish() once the work is done.
let finished = false

export function finish() {
  finished = true
}

process.on('exit', (code) => {
  if (finished) return
  console.error(`Stopped before finishing (exit code ${code}).`)
  if (!code) process.exitCode = 1
})
