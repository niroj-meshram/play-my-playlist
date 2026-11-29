/**
 * Public (browser-visible) configuration. Each variable must be read with a literal
 * `process.env.NEXT_PUBLIC_*` access so Next.js can inline it at build time.
 *
 * - Development: NEXT_PUBLIC_API_URL is the backend's absolute URL (default
 *   http://localhost:4000/api/v1) and Socket.IO connects to the same origin.
 * - Production: NEXT_PUBLIC_API_URL is `/api/v1` (this site, forwarded to the backend by
 *   the rewrite in next.config.ts) and NEXT_PUBLIC_SOCKET_URL is the backend's public URL,
 *   because WebSockets cannot go through that rewrite.
 */
export function resolvePublicEnv(apiUrl: string | undefined, socketUrl: string | undefined) {
  const api = apiUrl ?? 'http://localhost:4000/api/v1';
  const isAbsolute = /^https?:\/\//.test(api);
  const socket = socketUrl ?? (isAbsolute ? api : undefined);
  if (!socket) {
    throw new Error(
      'NEXT_PUBLIC_SOCKET_URL must be set when NEXT_PUBLIC_API_URL is a relative path',
    );
  }
  return {
    apiUrl: api.replace(/\/+$/, ''),
    /** Socket.IO connects to this origin; the namespace is appended by the socket client. */
    socketOrigin: new URL(socket).origin,
  } as const;
}

export const publicEnv = resolvePublicEnv(
  process.env.NEXT_PUBLIC_API_URL,
  process.env.NEXT_PUBLIC_SOCKET_URL,
);
