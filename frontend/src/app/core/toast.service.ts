import { Injectable, signal } from '@angular/core';

export interface Toast { id: number; text: string; type: 'success' | 'error'; }

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);
  private seq = 0;

  success(text: string) { this.push(text, 'success'); }
  error(text: string) { this.push(text, 'error'); }

  private push(text: string, type: Toast['type']) {
    const id = ++this.seq;
    this.toasts.update(list => [...list, { id, text, type }]);
    setTimeout(() => this.toasts.update(list => list.filter(t => t.id !== id)), 3800);
  }
}
