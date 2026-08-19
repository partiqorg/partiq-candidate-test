import { describe, expect, it } from 'vitest';
import { getAppRoute } from '../../App';

describe('getAppRoute', () => {
  it('returns scanner for /scanner path', () => {
    expect(getAppRoute('/scanner')).toBe('scanner');
  });

  it('returns dashboard for all other paths', () => {
    expect(getAppRoute('/')).toBe('dashboard');
    expect(getAppRoute('/anything-else')).toBe('dashboard');
  });
});
