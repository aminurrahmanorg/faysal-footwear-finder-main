import { describe, it, expect } from 'vitest';

// Store rule: Foysal Electronics, Saudi Arabia, Saudi Riyal — on the customer site and in admin.
const sources = import.meta.glob(['/src/**/*.{ts,tsx}', '!/src/test/**', '!/src/integrations/**'], {
  query: '?raw', import: 'default', eager: true,
}) as Record<string, string>;

describe('Saudi store locale', () => {
  it('shows prices in Saudi Riyal, never UAE Dirham', () => {
    const offenders = Object.entries(sources).filter(([, code]) => /\bAED\b|د\.إ/.test(code)).map(([f]) => f);
    expect(offenders).toEqual([]);
    expect(sources['/src/pages/CheckoutPage.tsx']).toContain('SAR');
  });

  it('uses Saudi addresses and phone codes, never UAE ones', () => {
    const offenders = Object.entries(sources).filter(([, code]) => /\bUAE\b|Dubai|Emirates|\+?971/.test(code)).map(([f]) => f);
    expect(offenders).toEqual([]);
    expect(sources['/src/pages/CheckoutPage.tsx']).toContain('Saudi Arabia');
  });

  it('carries the Foysal Electronics name, not the previous company', () => {
    const offenders = Object.entries(sources).filter(([, code]) => /Hope Star/i.test(code)).map(([f]) => f);
    expect(offenders).toEqual([]);
  });
});
