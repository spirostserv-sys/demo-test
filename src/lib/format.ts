/** Accepts a date or an ISO date string such as 2027-03-31. */
export function formatDate(date: Date | string, month: 'long' | 'short' = 'long'): string {
  // Without a time, a string would be read as midnight UTC and could show the day before.
  const value = typeof date === 'string' ? new Date(`${date}T00:00`) : date
  return value.toLocaleDateString('en-GB', { day: 'numeric', month, year: 'numeric' })
}
