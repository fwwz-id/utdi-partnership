"use client"

export type GoogleDriveFile = {
  id: string
  name: string
  mimeType: string
}

type DocumentType = {
  createElement: (tag: string) => HTMLScriptElement
  head: HTMLElement
}

type PickerCallbackData = {
  action: string
  docs?: Array<{
    id: string
    name: string
    mimeType: string
  }>
}

export type { PickerCallbackData }

type Gapi = {
  load: (module: string, callback: () => void) => void
  picker?: {
    PickerBuilder: new () => PickerBuilder
    ViewId: {
      DOCS: string
    }
  }
}

type PickerBuilder = {
  addView: (viewId: string) => PickerBuilder
  setAppId: (appId: string) => PickerBuilder
  setOAuthToken: (token: string) => PickerBuilder
  setDeveloperKey: (key: string) => PickerBuilder
  setCallback: (callback: (data: PickerCallbackData) => void) => PickerBuilder
  build: () => { setVisible: (visible: boolean) => void }
}

export async function loadGooglePickerSDK({
  document: doc = document,
  getGapi = () => {
    const gapi = (globalThis as unknown)
    if (gapi && typeof gapi === "object" && "gapi" in gapi) {
      return (gapi as { gapi: Gapi | undefined }).gapi
    }
    return undefined
  },
}: {
  apiKey?: string
  clientId?: string
  document?: DocumentType
  getGapi?: () => Gapi | undefined
} = {}): Promise<boolean> {
  return new Promise((resolve) => {
    const existingGapi = getGapi()
    if (existingGapi?.picker) {
      resolve(true)
      return
    }

    const script = doc.createElement("script")
    script.src = "https://apis.google.com/js/platform.js"
    script.async = true

    const handleLoad = () => {
      const gapi = getGapi()
      if (!gapi) {
        resolve(false)
        return
      }

      gapi.load("picker", () => {
        resolve(true)
      })
    }

    const handleError = () => {
      resolve(false)
    }

    script.addEventListener("load", handleLoad)
    script.addEventListener("error", handleError)

    doc.head.appendChild(script)
  })
}

export function openGooglePicker({
  gapi,
  apiKey,
  clientId,
  onSelected,
  accessToken,
}: {
  gapi: Gapi
  apiKey: string
  clientId: string
  onSelected: (file: GoogleDriveFile) => void
  accessToken?: string
}): void {
  if (!gapi?.picker?.PickerBuilder) {
    console.error("Google Picker SDK not loaded")
    return
  }

  const pickerCallback = (data: PickerCallbackData) => {
    if (data.action === "picked" && data.docs) {
      const file = data.docs[0]
      onSelected({
        id: file.id,
        name: file.name,
        mimeType: file.mimeType,
      })
    }
  }

  const builder = new gapi.picker.PickerBuilder()
    .addView(gapi.picker.ViewId.DOCS)
    .setAppId(clientId)
    .setCallback(pickerCallback)
    .setDeveloperKey(apiKey)

  if (accessToken) {
    builder.setOAuthToken(accessToken)
  }

  const picker = builder.build()
  picker.setVisible(true)
}

export function useGooglePicker({
  apiKey,
  clientId,
  accessToken,
}: {
  apiKey: string
  clientId: string
  accessToken?: string
}) {
  const openPicker = async (onSelected: (file: GoogleDriveFile) => void) => {
    try {
      const loaded = await loadGooglePickerSDK({
        apiKey,
        clientId,
      })

      if (!loaded) {
        throw new Error("Failed to load Google Picker SDK")
      }

      const globalObject = globalThis as Record<string, unknown>
      const gapi = globalObject.gapi as Gapi | undefined
      if (!gapi) {
        throw new Error("Google API not available")
      }

      openGooglePicker({
        gapi,
        apiKey,
        clientId,
        onSelected,
        accessToken,
      })
    } catch (error) {
      console.error("Error opening Google Picker:", error)
      throw error
    }
  }

  return { openPicker }
}
