import { MemoryCache } from './memory-cache'

export const apiResponseCache = new MemoryCache<string>(200, 1000 * 60 * 30)
export const pageHtmlCache = new MemoryCache<string>(50, 1000 * 60 * 15)
