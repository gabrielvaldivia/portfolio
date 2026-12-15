/**
 * From version 26, iPhone Safari floats its address bar over the page and ends the layout above it.
 * Other iPhone browsers draw their own bars, and replace Version with their own name.
 */
export function hasFloatingAddressBar(userAgent: string) {
  return Number(/iPhone.*Version\/(\d+).*Safari\//.exec(userAgent)?.[1]) >= 26
}
