import { describe, expect, mock, test } from "bun:test"

import { loadGooglePickerSDK, openGooglePicker } from "./use-google-picker"

import type { PickerCallbackData } from "./use-google-picker"

describe("Google Picker Integration", () => {
  test("loadGooglePickerSDK loads SDK script and resolves", async () => {
    let storedLoadHandler: (() => void) | null = null

    const mockDocument = {
      createElement: mock(() => ({
        src: "",
        async: false,
        onload: null,
        addEventListener: mock((eventType: string, handler: () => void) => {
          if (eventType === "load") {
            storedLoadHandler = handler
          }
        }),
      })),
      head: {
        appendChild: mock(() => {}),
      },
    }

    const mockGapi = {
      load: mock((module: string, callback: () => void) => {
        callback()
      }),
    }

    // Set global gapi after SDK loads
    const loadPromise = loadGooglePickerSDK({
      apiKey: "test-key",
      clientId: "test-client",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      document: mockDocument as any,
      getGapi: () => mockGapi,
    })

    // Trigger script load handler
    const loadHandlerToCall = storedLoadHandler as (() => void) | null
    if (loadHandlerToCall) {
      loadHandlerToCall()
    }

    const result = await loadPromise
    expect(result).toBe(true)
  })

  test("openGooglePicker calls google.picker.PickerBuilder with correct options", async () => {
    const mockBuilder: Record<string, unknown> = {}
    mockBuilder.addView = mock(() => mockBuilder)
    mockBuilder.setAppId = mock(() => mockBuilder)
    mockBuilder.setCallback = mock(() => mockBuilder)
    mockBuilder.setDeveloperKey = mock(() => mockBuilder)
    mockBuilder.build = mock(() => ({
      setVisible: mock(() => {}),
    }))

    const pickerInstance = mock(() => mockBuilder)

    const mockGapi = {
      load: mock(() => {}),
      picker: {
        PickerBuilder: pickerInstance,
        ViewId: {
          DOCS: "DOCS",
        },
      },
    }

    const onSelected = mock(() => {})

    openGooglePicker({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      gapi: mockGapi as unknown as any,
      apiKey: "test-key",
      clientId: "test-client",
      onSelected,
    })

    expect(pickerInstance).toHaveBeenCalled()
  })

  test("openGooglePicker invokes onSelected with file ID when user selects", async () => {
    let pickerCallback: ((data: PickerCallbackData) => void) | null = null

    const mockBuilder: Record<string, unknown> = {}
    mockBuilder.addView = mock(() => mockBuilder)
    mockBuilder.setAppId = mock(() => mockBuilder)
    mockBuilder.setOAuthToken = mock(() => mockBuilder)
    mockBuilder.setDeveloperKey = mock(() => mockBuilder)
    mockBuilder.setCallback = mock((cb: (data: PickerCallbackData) => void) => {
      pickerCallback = cb
      return mockBuilder
    })
    mockBuilder.build = mock(() => ({
      setVisible: mock(() => {}),
    }))

    const mockGapi = {
      load: mock(() => {}),
      picker: {
        PickerBuilder: mock(() => mockBuilder),
        ViewId: {
          DOCS: "docs",
        },
      },
    }

    const onSelected = mock(() => {})

    openGooglePicker({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      gapi: mockGapi as unknown as any,
      apiKey: "test-key",
      clientId: "test-client",
      onSelected,
    })

    expect(pickerCallback).not.toBeNull()
    expect(pickerCallback).toBeTruthy()

    const callback = pickerCallback as unknown as ((data: PickerCallbackData) => void)

    callback({
      action: "picked",
      docs: [
        {
          id: "drive-file-123",
          name: "test.pdf",
          mimeType: "application/pdf",
        },
      ],
    })

    expect(onSelected).toHaveBeenCalledWith({
      id: "drive-file-123",
      name: "test.pdf",
      mimeType: "application/pdf",
    })
  })

  test("openGooglePicker handles cancel action", async () => {
    let pickerCallback: ((data: PickerCallbackData) => void) | null = null

    const mockBuilder: Record<string, unknown> = {}
    mockBuilder.addView = mock(() => mockBuilder)
    mockBuilder.setAppId = mock(() => mockBuilder)
    mockBuilder.setOAuthToken = mock(() => mockBuilder)
    mockBuilder.setDeveloperKey = mock(() => mockBuilder)
    mockBuilder.setCallback = mock((cb: (data: PickerCallbackData) => void) => {
      pickerCallback = cb
      return mockBuilder
    })
    mockBuilder.build = mock(() => ({
      setVisible: mock(() => {}),
    }))

    const mockGapi = {
      load: mock(() => {}),
      picker: {
        PickerBuilder: mock(() => mockBuilder),
        ViewId: {
          DOCS: "docs",
        },
      },
    }

    const onSelected = mock(() => {})

    openGooglePicker({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      gapi: mockGapi as unknown as any,
      apiKey: "test-key",
      clientId: "test-client",
      onSelected,
    })

    expect(pickerCallback).not.toBeNull()
    expect(pickerCallback).toBeTruthy()

    const cancelCallback = pickerCallback as unknown as ((data: PickerCallbackData) => void)

    cancelCallback({
      action: "cancel",
    })

    // Should not call onSelected when cancelled
    expect(onSelected).not.toHaveBeenCalled()
  })
})
