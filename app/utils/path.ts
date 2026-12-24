export const normalizePath = (url: string): string => {
  if (!url) return '/'
  return url.startsWith('/') ? url : `/${url}`
}
