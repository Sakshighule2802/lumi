import { describe, expect, it } from 'vitest';
import { getLocalMonthStartIso, getLocalTodayIso } from './local-date.util';

describe('local-date.util', () => {
  it('formats current date as YYYY-MM-DD for valid IANA timezone', () => {
    expect(getLocalTodayIso('Asia/Kolkata')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('falls back safely when given an invalid timezone', () => {
    expect(getLocalTodayIso('Invalid/Zone')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('computes the first day of the current month', () => {
    expect(getLocalMonthStartIso('Asia/Kolkata')).toMatch(/^\d{4}-\d{2}-01$/);
  });
});