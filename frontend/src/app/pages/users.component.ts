import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../core/auth.service';
import { UserService } from '../core/services';
import { ToastService } from '../core/toast.service';
import { ROLES, ROLE_LABELS, Role, User, errMsg, initials } from '../core/models';
import { IconComponent } from '../shared/icon.component';
import { RoleBadgeComponent } from '../shared/badges.component';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [FormsModule, DatePipe, IconComponent, RoleBadgeComponent],
  template: `
    <div class="page-head">
      <div><h1>Utilisateurs</h1><p>{{ users().length }} compte(s)</p></div>
      @if (auth.hasRole('ADMIN')) {
        <button class="btn btn-primary" (click)="showForm.set(true)"><app-icon name="plus" [size]="16" /> Nouvel utilisateur</button>
      }
    </div>

    <section class="card">
      <div class="filters">
        <select class="select" [(ngModel)]="roleFilter" (change)="load()">
          <option [ngValue]="null">Tous les rôles</option>
          @for (r of roles; track r) { <option [ngValue]="r">{{ roleLabels[r] }}</option> }
        </select>
      </div>

      <div class="table-wrap">
        <table>
          <thead><tr><th>Utilisateur</th><th>E-mail</th><th>Rôle</th><th>Inscrit le</th><th>Statut</th><th></th></tr></thead>
          <tbody>
            @for (u of users(); track u.id) {
              <tr>
                <td>
                  <div class="row gap">
                    <div class="avatar sm">{{ initialsOf(u.firstName + ' ' + u.lastName) }}</div>
                    <b>{{ u.firstName }} {{ u.lastName }}</b>
                  </div>
                </td>
                <td class="muted">{{ u.email }}</td>
                <td><app-role-badge [value]="u.role" /></td>
                <td class="muted">{{ u.createdAt | date: 'd MMM y' }}</td>
                <td>
                  <span class="chip" [class.st-RESOLU]="u.active" [class.st-CLOTURE]="!u.active"><i></i>{{ u.active ? 'Actif' : 'Désactivé' }}</span>
                </td>
                <td style="text-align:right">
                  @if (auth.hasRole('ADMIN') && u.id !== auth.user()?.id) {
                    <button class="btn btn-ghost btn-sm" (click)="toggle(u)">{{ u.active ? 'Désactiver' : 'Réactiver' }}</button>
                  }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="6"><div class="empty">Aucun utilisateur.</div></td></tr>
            }
          </tbody>
        </table>
      </div>
    </section>

    @if (showForm()) {
      <div class="modal-bg" (click)="showForm.set(false)">
        <form class="modal stack" (click)="$event.stopPropagation()" (ngSubmit)="create()" #f="ngForm">
          <div class="row between">
            <h3>Nouvel utilisateur</h3>
            <button type="button" class="icon-btn" (click)="showForm.set(false)"><app-icon name="x" [size]="16" /></button>
          </div>
          <div class="field-grid">
            <div><label class="label">Prénom</label><input class="input" name="fn" [(ngModel)]="form.firstName" required /></div>
            <div><label class="label">Nom</label><input class="input" name="ln" [(ngModel)]="form.lastName" required /></div>
          </div>
          <div><label class="label">E-mail</label><input class="input" type="email" name="em" [(ngModel)]="form.email" required /></div>
          <div class="field-grid">
            <div><label class="label">Mot de passe</label><input class="input" type="password" name="pw" [(ngModel)]="form.password" required minlength="8" /></div>
            <div>
              <label class="label">Rôle</label>
              <select class="select" name="role" [(ngModel)]="form.role">
                @for (r of roles; track r) { <option [ngValue]="r">{{ roleLabels[r] }}</option> }
              </select>
            </div>
          </div>
          @if (error()) { <div class="alert">{{ error() }}</div> }
          <div class="row between">
            <button type="button" class="btn btn-ghost" (click)="showForm.set(false)">Annuler</button>
            <button class="btn btn-primary" type="submit" [disabled]="f.invalid">Créer le compte</button>
          </div>
        </form>
      </div>
    }`
})
export class UsersComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(UserService);
  private toast = inject(ToastService);

  users = signal<User[]>([]);
  showForm = signal(false);
  error = signal('');
  roleFilter: Role | null = null;
  form = { firstName: '', lastName: '', email: '', password: '', role: 'AGENT' as Role };

  readonly roles = ROLES;
  readonly roleLabels = ROLE_LABELS;
  initialsOf = initials;

  ngOnInit(): void { this.load(); }

  load(): void { this.api.list(this.roleFilter).subscribe(u => this.users.set(u)); }

  toggle(u: User): void {
    this.api.setActive(u.id, !u.active).subscribe({
      next: () => { this.toast.success(u.active ? 'Compte désactivé' : 'Compte réactivé'); this.load(); },
      error: e => this.toast.error(errMsg(e))
    });
  }

  create(): void {
    this.error.set('');
    this.api.create(this.form).subscribe({
      next: () => {
        this.toast.success('Compte créé');
        this.showForm.set(false);
        this.form = { firstName: '', lastName: '', email: '', password: '', role: 'AGENT' };
        this.load();
      },
      error: e => this.error.set(errMsg(e))
    });
  }
}
