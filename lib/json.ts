export function toPlainJsonValue<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export function toPlainJsonObject(value: unknown): Record<string, unknown> {
  const normalized = toPlainJsonValue(value)

  if (!normalized || typeof normalized !== "object" || Array.isArray(normalized)) {
    throw new Error("Content must be a JSON object")
  }

  return normalized as Record<string, unknown>
}