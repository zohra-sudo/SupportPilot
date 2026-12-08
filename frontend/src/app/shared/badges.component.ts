import { Component, Input } from '@angular/core';
import { PRIORITY_LABELS, Priority, ROLE_LABELS, Role, STATUS_LABELS, TicketStatus } from '../core/models';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span [class]="'chip st-' + value"><i></i>{{ label }}</span>`
})
export class StatusBadgeComponent {
  @Input() value: TicketStatus = 'NOUVEAU';
  get label() { return STATUS_LABELS[this.value]; }
}

@Component({
  selector: 'app-priority-badge',
  standalone: true,
  template: `<span [class]="'chip pr-' + value"><i></i>{{ label }}</span>`
})
export class PriorityBadgeComponent {
  @Input() value: Priority = 'MOYENNE';
  get label() { return PRIORITY_LABELS[this.value]; }
}

@Component({
  selector: 'app-role-badge',
  standalone: true,
  template: `<span [class]="'chip role-' + value">{{ label }}</span>`
})
export class RoleBadgeComponent {
  @Input() value: Role = 'CLIENT';
  get label() { return ROLE_LABELS[this.value]; }
}
