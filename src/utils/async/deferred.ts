export type Deferred = { promise: Promise<void>; resolve: () => void }

export const deferred = (): Deferred => {
  const handles = { resolve: (): void => undefined }
  const promise = new Promise<void>((resolve) => (handles.resolve = resolve))
  return { promise, resolve: handles.resolve }
}
