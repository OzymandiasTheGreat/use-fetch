import type { JsonValue } from "@ozymandiasthegreat/supafetch"
import type { CacheProvider } from "@ozymandiasthegreat/supafetch/cache"
import { createMMKV, type Mode, type MMKV, type Configuration } from "react-native-mmkv"

import { name } from "../package.json"

export default class MMKVProvider<T extends JsonValue> implements CacheProvider<T> {
  private storage: MMKV

  constructor({
    id = name,
    compareBeforeSet = true,
    mode = "multi-process",
    ...rest
  }: Partial<Configuration> = {}) {
    this.storage = createMMKV({ id, compareBeforeSet, mode: mode as Mode, ...rest })
  }

  async ready(): Promise<void> {}

  async get(key: string): Promise<T | null> {
    const value = this.storage.getString(key)

    if (!value) return null

    try {
      return JSON.parse(value)
    } catch {
      return null
    }
  }

  async set(key: string, value: T): Promise<void> {
    this.storage.set(key, JSON.stringify(value))
  }

  async delete(key: string): Promise<void> {
    this.storage.remove(key)
  }

  async clear(): Promise<void> {
    this.storage.clearAll()
  }
}
