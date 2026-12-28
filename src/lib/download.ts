/** Keeps letters and digits of any alphabet, so non-Latin company names survive. */
export function filename(companyName: string, suffix: string): string {
  const slug = companyName
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')
  return `${slug || 'company'}-${suffix}`
}

export function download(
  name: string,
  content: string,
  type: 'text/csv' | 'application/json',
): void {
  // The byte order mark makes Excel read a CSV as UTF-8, which Greek text needs.
  const parts = type === 'text/csv' ? ['\uFEFF', content] : [content]
  const url = URL.createObjectURL(new Blob(parts, { type: `${type};charset=utf-8` }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
