import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { DashboardService } from '../core/services';
import {
  Dashboard, PRIORITIES, PRIORITY_COLORS, PRIORITY_LABELS, STATUSES, STATUS_COLORS, STATUS_LABELS, Ticket, isOverdue
} from '../core/models';
import { IconComponent } from '../shared/icon.component';
import { PriorityBadgeComponent, StatusBadgeComponent } from '../shared/badges.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe, IconComponent, StatusBadgeComponent, PriorityBadgeComponent],
  template: `
    <div class="page-head">
      <div>
        <h1>Bonjour, {{ auth.user()?.firstName }}</h1>
        <p>{{ subtitle() }}</p>
      </div>
    </div>

    @if (data(); as d) {
      <div class="kpis">
        <div class="kpi" style="--tint: var(--brand-100)">
          <div class="ico" style="background:var(--brand-100);color:var(--brand)"><app-icon name="inbox" /></div>
          <div class="val">{{ d.total }}</div><div class="lbl">Tickets au total</div>
        </div>
        <div class="kpi" style="--tint: var(--teal-100)">
          <div class="ico" style="background:var(--teal-100);color:#05806F"><app-icon name="activity" /></div>
          <div class="val">{{ d.open }}</div><div class="lbl">En cours de traitement</div>
        </div>
        <div class="kpi" style="--tint: var(--coral-100)">
          <div class="ico" style="background:var(--coral-100);color:#C22446"><app-icon name="alert" /></div>
          <div class="val">{{ d.overdue }}</div><div class="lbl">En retard (SLA)</div>
        </div>
        <div class="kpi" style="--tint: var(--green-100)">
          <div class="ico" style="background:var(--green-100);color:#167A4F"><app-icon name="check" /></div>
          <div class="val">{{ d.resolved }}</div><div class="lbl">Résolus</div>
        </div>
        <div class="kpi" style="--tint: var(--amber-100)">
          <div class="ico" style="background:var(--amber-100);color:#A86A00"><app-icon name="star" /></div>
          <div class="val">{{ d.averageRating ?? '—' }}</div><div class="lbl">Satisfaction moyenne / 5</div>
        </div>
      </div>

      @if (auth.isStaff() && d.unassigned > 0) {
        <div class="card" style="margin-bottom:20px;display:flex;align-items:center;gap:12px;background:var(--amber-100);border-color:#F6D58F">
          <app-icon name="alert" /> <b>{{ d.unassigned }}</b> ticket(s) en attente d'affectation.
        </div>
      }

      <div class="grid-2">
        <section class="card">
          <h3 class="card-title">Répartition par statut</h3>
          @if (d.total > 0) {
            <div class="donut-wrap">
              <div class="donut">
                <svg viewBox="0 0 140 140" width="150" height="150">
                  <circle cx="70" cy="70" r="54" fill="none" stroke="#EDF0F7" stroke-width="16" />
                  @for (s of segments(); track s.status) {
                    <circle cx="70" cy="70" r="54" fill="none" [attr.stroke]="s.color" stroke-width="16"
                            [attr.stroke-dasharray]="s.dash" [attr.stroke-dashoffset]="s.offset"
                            transform="rotate(-90 70 70)" />
                  }
                </svg>
                <div class="center"><b>{{ d.total }}</b><span class="muted small">tickets</span></div>
              </div>
              <div class="legend">
                @for (s of segments(); track s.status) {
                  <div><i [style.background]="s.color"></i>{{ statusLabels[s.status] }}<b>{{ s.value }}</b></div>
                }
              </div>
            </div>
          } @else {
            <div class="empty">Aucune donnée pour le moment.</div>
          }
        </section>

        <section class="card">
          <h3 class="card-title">Répartition par priorité</h3>
          @for (b of bars(d.byPriority, priorities, priorityColors, priorityLabels); track b.key) {
            <div class="bar-row">
              <span class="name">{{ b.label }}</span>
              <div class="bar"><span [style.width.%]="b.pct" [style.background]="b.color"></span></div>
              <b>{{ b.value }}</b>
            </div>
          }
        </section>
      </div>

      <div class="grid-2">
        <section class="card">
          <h3 class="card-title">Principales catégories</h3>
          @for (b of topCategories(d); track b.key) {
            <div class="bar-row">
              <span class="name">{{ b.label }}</span>
              <div class="bar"><span [style.width.%]="b.pct" style="background:var(--brand)"></span></div>
              <b>{{ b.value }}</b>
            </div>
          } @empty {
            <div class="empty">Aucune donnée pour le moment.</div>
          }
        </section>

        @if (auth.hasRole('ADMIN', 'MANAGER')) {
          <section class="card">
            <h3 class="card-title">Charge par agent</h3>
            @for (b of bars(d.byAgent); track b.key) {
              <div class="bar-row">
                <span class="name">{{ b.label }}</span>
                <div class="bar"><span [style.width.%]="b.pct" style="background:var(--teal)"></span></div>
                <b>{{ b.value }}</b>
              </div>
            } @empty {
              <div class="empty">Aucun ticket affecté.</div>
            }
          </section>
        }
      </div>

      <section class="card">
        <h3 class="card-title">Derniers tickets</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Réf.</th><th>Sujet</th><th>Priorité</th><th>Statut</th><th>Créé le</th></tr></thead>
            <tbody>
              @for (t of d.recent; track t.id) {
                <tr class="click" (click)="open(t)">
                  <td><span class="ref">{{ t.reference }}</span></td>
                  <td class="title-cell">{{ t.title }}</td>
                  <td><app-priority-badge [value]="t.priority" /></td>
                  <td><app-status-badge [value]="t.status" /></td>
                  <td [class.late]="overdue(t)">{{ t.createdAt | date: 'd MMM y, HH:mm' }}</td>
                </tr>
              } @empty {
                <tr><td colspan="5"><div class="empty">Aucun ticket.</div></td></tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    } @else {
      <div class="empty">Chargement du tableau de bord…</div>
    }`
})
export class DashboardComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(DashboardService);
  private router = inject(Router);

  data = signal<Dashboard | null>(null);
  readonly statusLabels = STATUS_LABELS;
  readonly priorities = PRIORITIES as string[];
  readonly priorityColors = PRIORITY_COLORS;
  readonly priorityLabels = PRIORITY_LABELS as Record<string, string>;
  overdue = isOverdue;

  subtitle = computed(() => {
    switch (this.auth.user()?.role) {
      case 'CLIENT': return 'Suivez l\'avancement de vos réclamations.';
      case 'AGENT': return 'Voici les tickets qui vous sont affectés.';
      default: return 'Vue d\'ensemble de l\'activité du support.';
    }
  });

  segments = computed(() => {
    const d = this.data();
    if (!d) return [];
    const C = 2 * Math.PI * 54;
    const total = Object.values(d.byStatus).reduce((a, b) => a + b, 0) || 1;
    let acc = 0;
    return STATUSES.filter(s => (d.byStatus[s] ?? 0) > 0).map(s => {
      const value = d.byStatus[s];
      const len = (value / total) * C;
      const seg = { status: s, value, color: STATUS_COLORS[s], dash: len + ' ' + (C - len), offset: -acc };
      acc += len;
      return seg;
    });
  });

  ngOnInit(): void {
    this.api.get().subscribe(d => this.data.set(d));
  }

  bars(map: Record<string, number>, order?: string[], colors?: Record<string, string>, labels?: Record<string, string>) {
    const keys = order ?? Object.keys(map);
    const max = Math.max(1, ...keys.map(k => map[k] ?? 0));
    return keys.map(k => ({
      key: k, label: labels?.[k] ?? k, value: map[k] ?? 0,
      pct: ((map[k] ?? 0) / max) * 100, color: colors?.[k] ?? 'var(--brand)'
    }));
  }

  topCategories(d: Dashboard) { return this.bars(d.byCategory).slice(0, 6); }

  open(t: Ticket): void { this.router.navigate(['/tickets', t.id]); }
}
