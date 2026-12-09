type Area = { left: number; right: number; top: number; bottom: number }

/**
 * The first character showing in an area, used to keep a reader's place across layouts.
 * Measures the text itself, so it works while a panel covers the page.
 */
export function firstTextIn(root: Element, { left, right, top, bottom }: Area): Range | null {
  // Lines overlap slightly, so go by their middles: the line above must not count as showing.
  const shows = (rect: DOMRect) => {
    const middle = (rect.top + rect.bottom) / 2
    return rect.width > 0 && rect.left >= left - 1 && rect.left < right && middle > top && middle < bottom
  }
  const range = document.createRange()
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode as Text
    if (!node.data.trim()) continue
    range.selectNodeContents(node)
    if (![...range.getClientRects()].some(shows)) continue
    for (let offset = 0; offset < node.length; offset++) {
      range.setStart(node, offset)
      range.setEnd(node, offset + 1)
      if (node.data[offset].trim() && shows(range.getBoundingClientRect())) return range
    }
  }
  return null
}
