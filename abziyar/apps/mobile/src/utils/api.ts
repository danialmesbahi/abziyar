import { noteResponse } from '@/sync/net';

/** Thin client for the Abziyar API. Errors carry the server's stable code. */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly body: Record<string, unknown> = {},
  ) {
    super(code);
  }
}

/**
 * A weak field connection can leave a request hanging for minutes with no error; after this long it counts as
 * «no internet» so the screen says so and the next sync can start. A push that did reach the server is safe to repeat.
 */
const TIMEOUT_MS = 30_000;

export async function api<T>(path: string, init: { method?: string; body?: unknown; token?: string; signal?: AbortSignal } = {}): Promise<T> {
  let res: Response;
  const limit = new AbortController();
  const timer = setTimeout(() => limit.abort(), TIMEOUT_MS);
  const stop = () => limit.abort();
  init.signal?.addEventListener('abort', stop);
  if (init.signal?.aborted) limit.abort();
  try {
    res = await fetch(`${API_URL}${path}`, {
      signal: limit.signal,
      method: init.method ?? (init.body ? 'POST' : 'GET'),
      ...(typeof document !== 'undefined' && { cache: 'no-store' as const }),
      headers: {
        'content-type': 'application/json',
        ...(init.token ? { authorization: `Bearer ${init.token}` } : {}),
      },
      body: init.body ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    clearTimeout(timer);
    init.signal?.removeEventListener('abort', stop);
    if (!init.signal?.aborted) noteResponse(path, 0);
    throw new ApiError(0, 'network');
  }
  noteResponse(path, res.status);
  if (res.status === 204) {
    clearTimeout(timer);
    init.signal?.removeEventListener('abort', stop);
    return undefined as T;
  }
  // The body can stall too; the same limit covers it, and a cut-off body counts as no answer.
  let text: string;
  try {
    text = await res.text();
  } catch {
    if (!init.signal?.aborted) noteResponse(path, 0);
    throw new ApiError(0, 'network');
  } finally {
    clearTimeout(timer);
    init.signal?.removeEventListener('abort', stop);
  }
  const body = (() => {
    try {
      return JSON.parse(text) as Record<string, unknown>;
    } catch {
      return {};
    }
  })();
  if (!res.ok) throw new ApiError(res.status, typeof body.code === 'string' ? body.code : 'server_error', body);
  return body as T;
}

/** Persian message for each server error code (design ک1-2 and ک1-3). */
export function errorMessage(e: unknown): string {
  const code = e instanceof ApiError ? e.code : 'server_error';
  switch (code) {
    case 'network':
      return 'برای ورود بار اول به اینترنت وصل شوید.';
    case 'invalid_mobile':
      return 'شماره موبایل درست نیست.';
    case 'mobile_taken':
      return 'این شماره حساب دیگری در آبزیار دارد.';
    case 'invalid_name':
      return 'نام باید دست‌کم ۲ حرف باشد.';
    case 'not_invited':
      return 'این شماره به مزرعه‌ای دعوت نشده است. از صاحب مزرعه بخواهید دعوتتان کند.';
    case 'otp_resend_too_soon':
      return 'کد تازه کمی بعد فرستاده می‌شود.';
    case 'otp_hourly_limit':
      return 'در یک ساعت گذشته کد زیادی خواسته شده است. کمی بعد دوباره امتحان کنید.';
    case 'otp_locked':
      return 'بعد از ۵ کد نادرست باید ۱۰ دقیقه صبر کنید.';
    case 'otp_wrong':
      return 'کد درست نیست';
    case 'otp_expired':
      return 'این کد دیگر معتبر نیست. کد تازه بخواهید.';
    default:
      return 'مشکلی پیش آمد. دوباره امتحان کنید.';
  }
}
