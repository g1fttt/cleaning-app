const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
]

export function formatTimeLeft(deadlineISO, nowMs = Date.now()) {
  const diffMs = new Date(deadlineISO).getTime() - nowMs
  if (Number.isNaN(diffMs) || diffMs <= 0) {
    return "Expired"
  }

  const totalMinutes = Math.floor(diffMs / 60000)
  const days = Math.floor(totalMinutes / (60 * 24))
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60)
  const minutes = totalMinutes % 60

  if (days > 0) {
    return `${days}d ${hours}h left`
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m left`
  }

  return `${Math.max(1, minutes)}m left`
}

export function formatShortDate(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return ""
  }

  return `${SHORT_MONTHS[date.getMonth()]} ${date.getDate()}`
}

export function formatDateRange(startISO, endISO) {
  return `${formatShortDate(startISO)} - ${formatShortDate(endISO)}`
}

export function formatDateTime(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return ""
  }

  const hours = String(date.getHours()).padStart(2, "0")
  const minutes = String(date.getMinutes()).padStart(2, "0")

  return `${formatShortDate(iso)}, ${hours}:${minutes}`
}

export function formatDeadlineDisplay(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return ""
  }

  const hours = String(date.getHours()).padStart(2, "0")
  const minutes = String(date.getMinutes()).padStart(2, "0")

  return `${formatShortDate(iso)}, ${date.getFullYear()}, ${hours}:${minutes}`
}

export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}
