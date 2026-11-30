import { HttpErrorResponse } from '@angular/common/http';

export function apiErrorMessage(err: unknown, fallback = 'Une erreur est survenue'): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return "Impossible de joindre l'API. Le serveur est-il démarré ?";
    const details = err.error?.details as { message: string }[] | undefined;
    if (details?.length) return details.map((d) => d.message).join(' · ');
    return err.error?.message ?? fallback;
  }
  return fallback;
}
