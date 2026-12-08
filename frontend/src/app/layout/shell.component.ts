import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { catchError, of, switchMap, timer } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { NotificationService } from '../core/services';
import { AppNotification, initials, ROLE_LABELS } from '../core/models';
import { IconComponent } from '../shared/icon.component';

interface NavItem { label: string; link: string; icon: string; roles?: string[]; }

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent, DatePipe],
  template: `
    <div class="shell">
      <aside class="sidebar">
        <div class="brand">
          <span class="logo"><app-icon name="send" [size]="18" /></span>
          <span class="brand-name">SupportPilot</span>
        </div>

        <div class="nav-title">Navigation</div>
        <nav class="nav">
          @for (item of navItems(); track item.link) {
            <a class="nav-item" [routerLink]="item.link" routerLinkActive="active"
               [routerLinkActiveOptions]="{ exact: item.link === '/tickets' }" [title]="item.label">
              <app-icon [name]="item.icon" [size]="19" />
              <span class="nav-label">{{ item.label }}</span>
            </a>
          }
        </nav>

        <div class="side-foot">
          <strong>{{ auth.user()?.firstName }} {{ auth.user()?.lastName }}</strong>
          {{ roleLabel() }}
        </div>
      </aside>

      <div class="main">
        <header class="topbar">
          <span class="date">{{ today | date: 'EEEE d MMMM y' }}</span>

          <div class="top-actions">
            <div style="position:relative">
              <button class="icon-btn" (click)="toggleNotifs()" title="Notifications">
                <app-icon name="bell" [size]="18" />
                @if (unread() > 0) { <span class="dot-badge">{{ unread() }}</span> }
              </button>

              @if (open()) {
                <div class="overlay" (click)="open.set(false)"></div>
                <div class="dropdown">
                  <h4>Notifications</h4>
                  @for (n of notifs(); track n.id) {
                    <div class="notif" [class.unread]="!n.read" (click)="openNotif(n)">
                      <div>
                        <div>{{ n.content }}</div>
                        <div class="muted small">{{ n.createdAt | date: 'd MMM, HH:mm' }}</div>
                      </div>
                    </div>
                  } @empty {
                    <div class="empty">Aucune notification pour le moment.</div>
                  }
                </div>
              }
            </div>

            <div class="row gap">
              <div class="avatar">{{ initialsOf(auth.user()?.firstName + ' ' + auth.user()?.lastName) }}</div>
              <button class="icon-btn" (click)="auth.logout()" title="Se déconnecter">
                <app-icon name="logout" [size]="18" />
              </button>
            </div>
          </div>
        </header>

        <main class="content"><router-outlet /></main>
      </div>
    </div>`
})
export class ShellComponent implements OnInit {
  auth = inject(AuthService);
  private notifService = inject(NotificationService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  today = new Date();
  unread = signal(0);
  open = signal(false);
  notifs = signal<AppNotification[]>([]);
  initialsOf = initials;

  roleLabel = computed(() => {
    const u = this.auth.user();
    return u ? ROLE_LABELS[u.role] : '';
  });

  navItems = computed<NavItem[]>(() => {
    const role = this.auth.user()?.role;
    const items: NavItem[] = [
      { label: 'Tableau de bord', link: '/dashboard', icon: 'grid' },
      { label: role === 'CLIENT' ? 'Mes réclamations' : 'Tickets', link: '/tickets', icon: 'inbox' },
      { label: 'Nouvelle réclamation', link: '/tickets/new', icon: 'plus', roles: ['CLIENT'] },
      { label: 'Utilisateurs', link: '/users', icon: 'users', roles: ['ADMIN', 'MANAGER'] },
      { label: 'Catégories', link: '/categories', icon: 'tag', roles: ['ADMIN'] }
    ];
    return items.filter(i => !i.roles || (role && i.roles.includes(role)));
  });

  ngOnInit(): void {
    timer(0, 30000).pipe(
      switchMap(() => this.notifService.unreadCount().pipe(catchError(() => of({ count: this.unread() })))),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(r => this.unread.set(r.count));
  }

  toggleNotifs(): void {
    const next = !this.open();
    this.open.set(next);
    if (next) {
      this.notifService.list().subscribe(list => this.notifs.set(list));
    }
  }

  openNotif(n: AppNotification): void {
    this.open.set(false);
    if (!n.read) {
      this.notifService.markRead(n.id).subscribe(() => this.unread.update(c => Math.max(0, c - 1)));
    }
    if (n.ticketId) this.router.navigate(['/tickets', n.ticketId]);
  }
}
