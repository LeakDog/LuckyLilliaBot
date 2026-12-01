import { create } from 'zustand'

const STORAGE_KEY = 'llbot-low-resource-mode'

interface LowResourceState {
  lowResourceMode: boolean
  setLowResourceMode: (enabled: boolean) => void
}

const writePreference = (enabled: boolean) => {
  try {
    localStorage.setItem(STORAGE_KEY, String(enabled))
  } catch {
    // Private browsing or quota full: keep in memory for this session.
  }
}

const readPreference = (): boolean => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

const initialPreference = (): boolean => {
  try {
    if (localStorage.getItem(STORAGE_KEY) !== null) return readPreference()
    // Preserve choices saved by the initial low-resource implementation.
    const enabled = JSON.parse(localStorage.getItem('llbot-theme') ?? 'null')?.state?.lowResourceMode === true
    writePreference(enabled)
    return enabled
  } catch {
    return false
  }
}

const applyLowResourceMode = (enabled: boolean) => {
  if (typeof document !== 'undefined') document.documentElement.classList.toggle('low-resource-mode', enabled)
}

export const useLowResourceStore = create<LowResourceState>()(set => ({
  lowResourceMode: initialPreference(),
  setLowResourceMode: enabled => {
    writePreference(enabled)
    applyLowResourceMode(enabled)
    set({ lowResourceMode: enabled })
  },
}))

applyLowResourceMode(useLowResourceStore.getState().lowResourceMode)

if (typeof window !== 'undefined') {
  window.addEventListener('storage', event => {
    if (event.storageArea !== localStorage || (event.key !== STORAGE_KEY && event.key !== null)) return
    // Read the current value rather than replaying possibly queued stale events.
    const lowResourceMode = readPreference()
    applyLowResourceMode(lowResourceMode)
    useLowResourceStore.setState({ lowResourceMode })
  })
}
