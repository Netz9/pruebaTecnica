import { Injectable, signal } from '@angular/core';

export type NotificationType = 'info' | 'error';

export interface Notification {
  // Clave de traducción del mensaje, que se resuelve en la vista.
  messageKey: string;
  type: NotificationType;
}

// Gestiona los avisos flotantes de la app. Cualquier parte de la app publica un
// aviso aquí y el ToastComponent lo muestra.
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly _current = signal<Notification | null>(null);
  readonly current = this._current.asReadonly();

  show(messageKey: string, type: NotificationType = 'info'): void {
    this._current.set({ messageKey, type });
  }

  clear(): void {
    this._current.set(null);
  }
}
