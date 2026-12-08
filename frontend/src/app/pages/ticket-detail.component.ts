import { Component, Input, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { TicketService, UserService } from '../core/services';
import { ToastService } from '../core/toast.service';
import {
  Message, PRIORITIES, PRIORITY_LABELS, Priority, STATUS_LABELS, STATUS_TRANSITIONS,
  Ticket, TicketHistory, TicketStatus, User, errMsg, initials, isOverdue
} from '../core/models';
import { IconComponent } from '../shared/icon.component';
import { PriorityBadgeComponent, StatusBadgeComponent } from '../shared/badges.component';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  imports: [FormsModule, DatePipe, RouterLink, IconComponent, StatusBadgeComponent, PriorityBadgeComponent],
  template: `
    @if (ticket(); as t) {
      <a class="back" routerLink="/tickets"><app-icon name="arrowLeft" [size]="16" /> Retour aux tickets</a>

      <div class="detail-grid">
        <!-- ============ Colonne principale ============ -->
        <div class="stack-lg">
          <section class="card">
            <div class="row between wrap">
              <span class="ref">{{ t.reference }}</span>
              <div class="row gap">
                <app-priority-badge [value]="t.priority" />
                <app-status-badge [value]="t.status" />
              </div>
            </div>
            <h1 class="detail-title">{{ t.title }}</h1>
            <p class="muted small">Ouvert par {{ t.clientName }} · {{ t.createdAt | date: 'd MMM y, HH:mm' }}</p>
            <p class="desc">{{ t.description }}</p>
          </section>

          <section class="card">
            <h3 class="card-title">Conversation</h3>

            @if (!messages().length) {
              <div class="empty">Aucun message pour le moment.</div>
            }
            <div class="thread">
              @for (m of messages(); track m.id) {
                <div class="msg" [class.mine]="m.authorId === auth.user()?.id" [class.internal]="m.internal">
                  <div class="avatar sm">{{ initialsOf(m.authorName) }}</div>
                  <div class="bubble">
                    <div class="bubble-meta">
                      <strong>{{ m.authorName }}</strong>
                      @if (m.internal) {
                        <span class="tag-internal"><app-icon name="lock" [size]="12" /> Note interne</span>
                      }
                      <span>{{ m.sentAt | date: 'd MMM, HH:mm' }}</span>
                    </div>
                    <p>{{ m.content }}</p>
                  </div>
                </div>
              }
            </div>

            @if (t.status !== 'CLOTURE') {
              <div class="composer">
                <textarea class="textarea" rows="3" [(ngModel)]="newMessage" placeholder="Écrire un message…"></textarea>
                <div class="row between wrap">
                  @if (auth.isStaff()) {
                    <label class="check">
                      <input type="checkbox" [(ngModel)]="internalNote" />
                      <app-icon name="lock" [size]="14" /> Note interne (invisible pour le client)
                    </label>
                  } @else { <span></span> }
                  <button class="btn btn-primary" (click)="send(t)" [disabled]="sending || !newMessage.trim()">
                    <app-icon name="send" [size]="16" /> Envoyer
                  </button>
                </div>
              </div>
            } @else {
              <p class="muted small">Ce ticket est clôturé : la conversation est fermée.</p>
            }
          </section>
        </div>

        <!-- ============ Colonne latérale ============ -->
        <aside class="stack-lg">
          <section class="card">
            <h3 class="card-title">Détails</h3>
            <dl class="info-list">
              <div><dt>Client</dt><dd>{{ t.clientName }}</dd></div>
              <div><dt>Agent</dt><dd>{{ t.agentName ?? 'Non affecté' }}</dd></div>
              <div><dt>Catégorie</dt><dd>{{ t.categoryName ?? 'Non classé' }}</dd></div>
              <div><dt>Créé le</dt><dd>{{ t.createdAt | date: 'd MMM y, HH:mm' }}</dd></div>
              <div>
                <dt>Échéance</dt>
                <dd [class.late]="overdue(t)">{{ t.dueAt ? (t.dueAt | date: 'd MMM y, HH:mm') : '—' }}</dd>
              </div>
              @if (t.resolvedAt) {
                <div><dt>Résolu le</dt><dd>{{ t.resolvedAt | date: 'd MMM y, HH:mm' }}</dd></div>
              }
            </dl>
          </section>

          @if (auth.isStaff()) {
            <section class="card act">
              <h3 class="card-title">Actions</h3>

              <div>
                <label class="label">Changer le statut</label>
                @if (nextStatuses().length) {
                  <div class="row gap">
                    <select class="select" [(ngModel)]="selectedStatus">
                      <option [ngValue]="null">Choisir…</option>
                      @for (s of nextStatuses(); track s) { <option [ngValue]="s">{{ statusLabels[s] }}</option> }
                    </select>
                    <button class="btn btn-primary" [disabled]="!selectedStatus" (click)="changeStatus(t)">OK</button>
                  </div>
                } @else {
                  <p class="muted small">Aucune transition possible.</p>
                }
              </div>

              @if (auth.hasRole('ADMIN', 'MANAGER')) {
                <div>
                  <label class="label">Affecter à un agent</label>
                  <div class="row gap">
                    <select class="select" [(ngModel)]="selectedAgent">
                      <option [ngValue]="null">Choisir un agent…</option>
                      @for (a of agents(); track a.id) { <option [ngValue]="a.id">{{ a.firstName }} {{ a.lastName }}</option> }
                    </select>
                    <button class="btn btn-primary" [disabled]="!selectedAgent" (click)="assign(t)">OK</button>
                  </div>
                </div>

                <div>
                  <label class="label">Priorité</label>
                  <div class="row gap">
                    <select class="select" [(ngModel)]="selectedPriority">
                      <option [ngValue]="null">Choisir…</option>
                      @for (p of priorities; track p) { <option [ngValue]="p">{{ priorityLabels[p] }}</option> }
                    </select>
                    <button class="btn btn-primary" [disabled]="!selectedPriority" (click)="changePriority(t)">OK</button>
                  </div>
                </div>
              }
            </section>
          }

          @if (auth.hasRole('CLIENT') && (t.status === 'RESOLU' || t.status === 'CLOTURE')) {
            <section class="card">
              <h3 class="card-title">Votre avis</h3>
              @if (t.rating) {
                <div class="stars">
                  @for (s of stars; track s) {
                    <span class="star" [class.on]="s <= t.rating"><app-icon name="star" [size]="22" /></span>
                  }
                </div>
                @if (t.ratingComment) { <p class="muted" style="margin-top:8px">{{ t.ratingComment }}</p> }
              } @else {
                <div class="stack">
                  <div class="stars">
                    @for (s of stars; track s) {
                      <button type="button" class="star" [class.on]="s <= ratingValue" (click)="ratingValue = s">
                        <app-icon name="star" [size]="24" />
                      </button>
                    }
                  </div>
                  <textarea class="textarea" rows="2" [(ngModel)]="ratingComment" placeholder="Un commentaire ? (facultatif)"></textarea>
                  <button class="btn btn-primary" [disabled]="!ratingValue" (click)="rate(t)">Envoyer mon avis</button>
                </div>
              }
            </section>
          }

          <section class="card">
            <h3 class="card-title">Historique</h3>
            <div class="timeline">
              @for (h of history(); track h.id) {
                <div>
                  <div><b>{{ historyText(h) }}</b></div>
                  <div class="muted small">{{ h.changedByName }} · {{ h.changedAt | date: 'd MMM, HH:mm' }}</div>
                </div>
              } @empty {
                <div class="muted small">Aucun événement.</div>
              }
            </div>
          </section>
        </aside>
      </div>
    } @else {
      <div class="empty">Chargement du ticket…</div>
    }`
})
export class TicketDetailComponent implements OnInit {
  @Input() id!: string;

  auth = inject(AuthService);
  private api = inject(TicketService);
  private userApi = inject(UserService);
  private toast = inject(ToastService);

  ticket = signal<Ticket | null>(null);
  messages = signal<Message[]>([]);
  history = signal<TicketHistory[]>([]);
  agents = signal<User[]>([]);

  newMessage = '';
  internalNote = false;
  sending = false;
  selectedStatus: TicketStatus | null = null;
  selectedAgent: number | null = null;
  selectedPriority: Priority | null = null;
  ratingValue = 0;
  ratingComment = '';

  readonly stars = [1, 2, 3, 4, 5];
  readonly priorities = PRIORITIES;
  readonly statusLabels = STATUS_LABELS;
  readonly priorityLabels = PRIORITY_LABELS;
  initialsOf = initials;
  overdue = isOverdue;

  nextStatuses = computed<TicketStatus[]>(() => {
    const t = this.ticket();
    return t ? STATUS_TRANSITIONS[t.status] : [];
  });

  ngOnInit(): void {
    this.reload();
    if (this.auth.hasRole('ADMIN', 'MANAGER')) {
      this.userApi.list('AGENT').subscribe(list => this.agents.set(list.filter(a => a.active)));
    }
  }

  reload(): void {
    const id = Number(this.id);
    forkJoin({
      ticket: this.api.get(id),
      messages: this.api.messages(id),
      history: this.api.history(id)
    }).subscribe({
      next: r => {
        this.ticket.set(r.ticket);
        this.messages.set(r.messages);
        this.history.set(r.history);
        this.selectedStatus = null; this.selectedAgent = null; this.selectedPriority = null;
      },
      error: e => this.toast.error(errMsg(e))
    });
  }

  send(t: Ticket): void {
    this.sending = true;
    this.api.addMessage(t.id, this.newMessage, this.auth.isStaff() && this.internalNote).subscribe({
      next: () => { this.newMessage = ''; this.internalNote = false; this.sending = false; this.reload(); },
      error: e => { this.sending = false; this.toast.error(errMsg(e)); }
    });
  }

  changeStatus(t: Ticket): void {
    if (!this.selectedStatus) return;
    this.api.updateStatus(t.id, this.selectedStatus).subscribe({
      next: () => { this.toast.success('Statut mis à jour'); this.reload(); },
      error: e => this.toast.error(errMsg(e))
    });
  }

  assign(t: Ticket): void {
    if (!this.selectedAgent) return;
    this.api.assign(t.id, this.selectedAgent).subscribe({
      next: () => { this.toast.success('Ticket affecté'); this.reload(); },
      error: e => this.toast.error(errMsg(e))
    });
  }

  changePriority(t: Ticket): void {
    if (!this.selectedPriority) return;
    this.api.updatePriority(t.id, this.selectedPriority).subscribe({
      next: () => { this.toast.success('Priorité mise à jour'); this.reload(); },
      error: e => this.toast.error(errMsg(e))
    });
  }

  rate(t: Ticket): void {
    this.api.rate(t.id, this.ratingValue, this.ratingComment).subscribe({
      next: () => { this.toast.success('Merci pour votre avis !'); this.reload(); },
      error: e => this.toast.error(errMsg(e))
    });
  }

  historyText(h: TicketHistory): string {
    const s = (v: string | null) => (v && v in STATUS_LABELS ? STATUS_LABELS[v as TicketStatus] : v);
    const p = (v: string | null) => (v && v in PRIORITY_LABELS ? PRIORITY_LABELS[v as Priority] : v);
    switch (h.action) {
      case 'CREATION': return 'Ticket créé';
      case 'STATUS_CHANGE': return 'Statut : ' + s(h.oldValue) + ' → ' + s(h.newValue);
      case 'ASSIGNMENT': return h.oldValue ? 'Réaffecté : ' + h.oldValue + ' → ' + h.newValue : 'Affecté à ' + h.newValue;
      case 'PRIORITY_CHANGE': return 'Priorité : ' + p(h.oldValue) + ' → ' + p(h.newValue);
      default: return h.action;
    }
  }
}
