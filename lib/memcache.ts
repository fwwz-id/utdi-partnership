import Keyv from "keyv"
import KeyvMemcache from "@keyv/memcache"

const MEMCACHE_URL = process.env.MEMCACHE_URL || "localhost:11211"

let cacheReadyLogged = false
let cacheErrorLogged = false

const keyv = new Keyv({
  store: new KeyvMemcache(MEMCACHE_URL),
  namespace: "utdi-partnership",
})

keyv.on("error", (error) => {
  if (cacheErrorLogged) {
    return
  }

  cacheErrorLogged = true
  console.warn("[memcache] unavailable, fallback to database", error)
})

export async function getOrSetCache<T>(
	key: string,
	ttlMs: number,
	queryFn: () => Promise<T>,
) {
  try {
    const cached = await keyv.get<T>(key)
    if (cached !== undefined) {
      if (!cacheReadyLogged) {
        cacheReadyLogged = true
        console.info("[memcache] connected")
      }
      return cached
    }
  } catch {}

  const value = await queryFn()

  try {
    await keyv.set(key, value, ttlMs)
  } catch {}

  return value
}

export async function deleteCache(key: string) {
  try {
    await keyv.delete(key)
  } catch {}
}

export { keyv }
