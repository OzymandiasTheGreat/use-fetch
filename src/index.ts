import { useEffect, useMemo, useState } from "react"
import supafetch, {
  type FetchOptions,
  type JsonValue,
  type Stringifyable,
  type SupafetchError,
} from "@ozymandiasthegreat/supafetch"

import MMKVProvider from "./mmkv"

const emptyObject = {}

export const DEFAULT_CACHE = new MMKVProvider<any>()

export default function useFetch<T extends JsonValue>(
  uri: string | Stringifyable | null,
  init: Omit<RequestInit, "signal"> = emptyObject,
  options: FetchOptions<T> = emptyObject,
): [T | null, boolean, SupafetchError | null] {
  const [response, setResponse] = useState<T | null>(null)
  const [loading, setLoading] = useState(!!uri)
  const [error, setError] = useState<SupafetchError | null>(null)

  const sfOptions = useMemo(() => {
    if (!options.cache?.provider) {
      return { ...options, cache: { ...options.cache, provider: DEFAULT_CACHE } }
    }
    return options
  }, [options])

  useEffect(() => {
    setResponse(null)
    setError(null)

    if (!uri) {
      setLoading(false)

      return
    }

    setLoading(true)

    const controller = new AbortController()
    const execute = async () => {
      try {
        const response = await supafetch(uri, { ...init, signal: controller.signal }, sfOptions)

        setResponse(response)
      } catch (err) {
        setError(err as SupafetchError)
      } finally {
        setLoading(false)
      }
    }

    execute()

    return () => controller.abort()
  }, [init, sfOptions, uri])

  return [response, loading, error]
}
