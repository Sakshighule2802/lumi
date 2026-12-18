export function getLocalTodayIso(timezone?: string | null): string {
  const tz = timezone || 'Asia/Kolkata';
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(new Date());
  } catch {
    return new Intl.DateTimeFormat('en-CA').format(new Date());
  }
}

export function getLocalMonthStartIso(timezone?: string | null): string {
  return getLocalTodayIso(timezone).slice(0, 8) + '01';
}