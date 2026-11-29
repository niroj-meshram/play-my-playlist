import { describe, expect, it } from '@jest/globals';
import { resolvePublicEnv } from './env';

describe('resolvePublicEnv', () => {
  it('uses the local backend for both REST and sockets by default', () => {
    expect(resolvePublicEnv(undefined, undefined)).toEqual({
      apiUrl: 'http://localhost:4000/api/v1',
      socketOrigin: 'http://localhost:4000',
    });
  });

  it('calls its own /api/v1 in production and connects sockets to the backend', () => {
    expect(resolvePublicEnv('/api/v1', 'https://api.example.up.railway.app')).toEqual({
      apiUrl: '/api/v1',
      socketOrigin: 'https://api.example.up.railway.app',
    });
  });

  it('refuses a relative API URL without a socket URL', () => {
    expect(() => resolvePublicEnv('/api/v1', undefined)).toThrow(/NEXT_PUBLIC_SOCKET_URL/);
  });
});
