'use client'

import { usePathname } from 'next/navigation'
import { toVisiblePathname } from './sites'

/** usePathname, without the studio's internal route prefix. See toVisiblePathname. */
export function useVisiblePathname() {
  return toVisiblePathname(usePathname())
}
