export class HTTPRequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
    this.name = 'HTTPRequestError'
  }
}

/**
 * Whether a browser's Origin names the site it sent the request to. Behind a
 * rewrite or a self-hosted server, request.url can name the server instead of
 * the domain the visitor used (valdivia.works shares this app's API), so the
 * Host header, which a cross-site page cannot set, is accepted too.
 */
function isRequestOrigin(request: Request, origin: string) {
  const url = new URL(request.url)
  if (origin === url.origin) return true
  const host = request.headers.get('host')?.toLowerCase()
  try {
    const parsed = new URL(origin)
    return Boolean(host) && parsed.host === host && parsed.protocol === url.protocol
  } catch {
    return false
  }
}

export function assertSameOrigin(
  request: Request,
  {
    message = 'Invalid request origin.',
    requireOrigin = false,
  }: { message?: string; requireOrigin?: boolean } = {},
) {
  const origin = request.headers.get('origin')
  if (
    (requireOrigin && !origin)
    || (origin && !isRequestOrigin(request, origin))
    || request.headers.get('sec-fetch-site') === 'cross-site'
  ) {
    throw new HTTPRequestError(message, 403)
  }
}

export async function readJSONBody(
  request: Request,
  { maxBytes }: { maxBytes: number },
): Promise<Record<string, unknown>> {
  const mediaType = request.headers.get('content-type')?.split(';', 1)[0]?.trim().toLowerCase()
  if (mediaType !== 'application/json' && !mediaType?.endsWith('+json')) {
    throw new HTTPRequestError('JSON is required.', 415)
  }

  const contentLengthHeader = request.headers.get('content-length')
  const contentLength = contentLengthHeader ? Number(contentLengthHeader) : null
  if (contentLength !== null && Number.isFinite(contentLength) && contentLength > maxBytes) {
    throw new HTTPRequestError('The request is too large.', 413)
  }

  const reader = request.body?.getReader()
  if (!reader) throw new HTTPRequestError('A request body is required.', 400)

  const chunks: Uint8Array[] = []
  let size = 0

  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > maxBytes) {
      await reader.cancel()
      throw new HTTPRequestError('The request is too large.', 413)
    }
    chunks.push(value)
  }

  const bytes = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }

  let body: unknown
  try {
    body = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
  } catch {
    throw new HTTPRequestError('Invalid request.', 400)
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HTTPRequestError('Invalid request.', 400)
  }

  return body as Record<string, unknown>
}

export function requestErrorResponse(error: unknown) {
  if (!(error instanceof HTTPRequestError)) return null
  return Response.json({ error: error.message }, { status: error.status })
}
