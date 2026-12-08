import { Component, inject } from '@angular/core';
import { ToastService } from '../core/toast.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="toasts">
      @for (t of toasts.toasts(); track t.id) {
        <div [class]="'toast ' + t.type">
          <app-icon [name]="t.type === 'success' ? 'check' : 'alert'" [size]="18" />
          <span>{{ t.text }}</span>
        </div>
      }
    </div>`
})
export class ToastComponent {
  toasts = inject(ToastService);
}
