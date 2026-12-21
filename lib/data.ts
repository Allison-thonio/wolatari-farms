import { cache } from 'react'
import { cms } from '@/lib/cms'

export const getProducts = cache(async () => {
  const products = await cms.getEntries('products')
  return products
    .filter((product) => product.data.active)
    .sort((first, second) => first.data.sort - second.data.sort)
})

export const getProduct = cache(async (slug: string) => {
  const product = await cms.getEntry('products', slug)
  return product?.data.active ? product : null
})

export const getOutlets = cache(async () => {
  const outlets = await cms.getEntries('outlets')
  return outlets
    .filter((outlet) => outlet.data.active)
    .sort((first, second) => {
      const sortDiff = (first.data.sort ?? Number.MAX_SAFE_INTEGER) - (second.data.sort ?? Number.MAX_SAFE_INTEGER)
      if (sortDiff !== 0) return sortDiff
      if (first.data.kind !== second.data.kind) return first.data.kind === 'farm' ? -1 : 1
      return first.data.name.localeCompare(second.data.name)
    })
})

export function formatNgDisplayPhone(phoneE164: string): string {
  const local = phoneE164.startsWith('+234') ? `0${phoneE164.slice(4)}` : phoneE164
  return /^0\d{10}$/.test(local)
    ? `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`
    : phoneE164
}

export const getOutlet = cache(async (slug: string) => {
  const outlet = await cms.getEntry('outlets', slug)
  return outlet?.data.active ? outlet : null
})

export type ProductEntry = Awaited<ReturnType<typeof getProducts>>[number]
export type OutletEntry = Awaited<ReturnType<typeof getOutlets>>[number]
