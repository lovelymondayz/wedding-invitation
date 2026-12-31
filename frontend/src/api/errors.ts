/** The backend answers errors as { error: { code, message } }. */
export function apiErrorCode(err: any): string {
  return err?.response?.data?.error?.code || '';
}

export function apiErrorMessage(err: any, fallback: string): string {
  const message = err?.response?.data?.error?.message;
  return typeof message === 'string' && message ? message : fallback;
}
