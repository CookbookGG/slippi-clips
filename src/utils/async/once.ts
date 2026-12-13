export const once = <T>(produce: () => Promise<T>): (() => Promise<T>) => {
  const cache: Promise<T>[] = []
  return () => (cache[0] ??= produce())
}
