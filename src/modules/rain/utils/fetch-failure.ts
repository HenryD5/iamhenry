const QUOTA_EXCEEDED_STATUS = 429;

/** Open-Meteo respondió 429: se agotó la cuota diaria gratis. */
export function isQuotaExceededError(error: unknown): boolean {
  return error instanceof Error && error.cause === QUOTA_EXCEEDED_STATUS;
}

/**
 * La cuota agotada es un límite esperado: se anota como advertencia para que
 * no cuente como error en desarrollo. Cualquier otro fallo sigue siendo error.
 */
export function logFetchFailure(message: string, error: unknown): void {
  if (isQuotaExceededError(error)) {
    console.warn(`${message}: cuota diaria de Open-Meteo agotada (429)`);
    return;
  }
  console.error(message, error);
}
