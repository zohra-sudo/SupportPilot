import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { CategoryService, TicketService } from '../core/services';
import {
  Category, PRIORITIES, PRIORITY_LABELS, Priority, STATUSES, STATUS_LABELS, Ticket, TicketStatus, isOverdue
} from '../core/models';
import { IconComponent } from '../shared/icon.component';
import { PriorityBadgeComponent, StatusBadgeComponent } from '../shared/badges.component';

@Component({
  selector: 'app-ticket-list',
  standalone: true,
  imports: [FormsModule, DatePipe, RouterLink, IconComponent, StatusBadgeComponent, PriorityBadgeComponent],
  template: `
    <div class="page-head">
      <div>
        <h1>{{ auth.hasRole('CLIENT') ? 'Mes réclamations' : 'Tickets' }}</h1>
        <p>{{ total() }} ticket(s) trouvé(s)</p>
      </div>
      @if (auth.hasRole('CLIENT')) {
        <a class="btn btn-primary" routerLink="/tickets/new"><app-icon name="plus" [size]="16" /> Nouvelle réclamation</a>
      }
    </div>

    <section class="card">
      <div class="filters">
        <div class="search">
          <app-icon name="search" [size]="16" />
          <input class="input" placeholder="Rechercher par sujet ou référence…" [(ngModel)]="keyword" (keyup.enter)="apply()" />
        </div>
        <select class="select" [(ngModel)]="status" (change)="apply()">
          <option [ngValue]="null">Tous les statuts</option>
          @for (s of statuses; track s) { <option [ngValue]="s">{{ statusLabels[s] }}</option> }
        </select>
        <select class="select" [(ngModel)]="priority" (change)="apply()">
          <option [ngValue]="null">Toutes les priorités</option>
          @for (p of priorities; track p) { <option [ngValue]="p">{{ priorityLabels[p] }}</option> }
        </select>
        <select class="select" [(ngModel)]="categoryId" (change)="apply()">
          <option [ngValue]="null">Toutes les catégories</option>
          @for (c of categories(); track c.id) { <option [ngValue]="c.id">{{ c.name }}</option> }
        </select>
        <button class="btn btn-ghost" (click)="apply()">Rechercher</button>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Réf.</th><th>Sujet</th><th>Catégorie</th><th>Priorité</th><th>Statut</th>
                <th>{{ auth.isStaff() ? 'Client' : 'Agent' }}</th><th>Créé le</th><th>Échéance</th></tr>
          </thead>
          <tbody>
            @for (t of tickets(); track t.id) {
              <tr class="click" (click)="open(t)">
                <td><span class="ref">{{ t.reference }}</span></td>
                <td class="title-cell">{{ t.title }}</td>
                <td class="muted">{{ t.categoryName ?? '—' }}</td>
                <td><app-priority-badge [value]="t.priority" /></td>
                <td><app-status-badge [value]="t.status" /></td>
                <td>{{ auth.isStaff() ? t.clientName : (t.agentName ?? 'Non affecté') }}</td>
                <td class="muted">{{ t.createdAt | date: 'd MMM y' }}</td>
                <td [class.late]="overdue(t)">{{ t.dueAt ? (t.dueAt | date: 'd MMM, HH:mm') : '—' }}</td>
              </tr>
            } @empty {
              <tr><td colspan="8">
                <div class="empty">
                  <div class="ico"><app-icon name="inbox" [size]="24" /></div>
                  Aucun ticket ne correspond à votre recherche.
                </div>
              </td></tr>
            }
          </tbody>
        </table>
      </div>

      <div class="pager">
        <span>Page {{ page() + 1 }} / {{ totalPages() || 1 }}</span>
        <div class="row gap">
          <button class="btn btn-ghost btn-sm" [disabled]="page() === 0" (click)="go(page() - 1)">
            <app-icon name="left" [size]="14" /> Précédent
          </button>
          <button class="btn btn-ghost btn-sm" [disabled]="page() + 1 >= totalPages()" (click)="go(page() + 1)">
            Suivant <app-icon name="right" [size]="14" />
          </button>
        </div>
      </div>
    </section>`
})
export class TicketListComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(TicketService);
  private categoryApi = inject(CategoryService);
  private router = inject(Router);

  tickets = signal<Ticket[]>([]);
  categories = signal<Category[]>([]);
  page = signal(0);
  totalPages = signal(0);
  total = signal(0);

  keyword = '';
  status: TicketStatus | null = null;
  priority: Priority | null = null;
  categoryId: number | null = null;

  readonly statuses = STATUSES;
  readonly priorities = PRIORITIES;
  readonly statusLabels = STATUS_LABELS;
  readonly priorityLabels = PRIORITY_LABELS;
  overdue = isOverdue;

  ngOnInit(): void {
    this.categoryApi.list(false).subscribe(c => this.categories.set(c));
    this.load();
  }

  apply(): void { this.page.set(0); this.load(); }
  go(p: number): void { this.page.set(p); this.load(); }

  load(): void {
    this.api.search({
      status: this.status, priority: this.priority, categoryId: this.categoryId,
      keyword: this.keyword, page: this.page(), size: 10
    }).subscribe(r => {
      this.tickets.set(r.content);
      this.totalPages.set(r.totalPages);
      this.total.set(r.totalElements);
    });
  }

  open(t: Ticket): void { this.router.navigate(['/tickets', t.id]); }
}
