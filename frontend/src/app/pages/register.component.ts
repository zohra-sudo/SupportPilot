import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { errMsg } from '../core/models';
import { AuthFrameComponent } from '../shared/auth-frame.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink, AuthFrameComponent],
  template: `
    <app-auth-frame>
      <h1 class="auth-title">Créer un compte client</h1>
      <p class="auth-sub">Déposez vos réclamations et suivez leur traitement en temps réel.</p>

      <form class="stack" (ngSubmit)="submit()" #f="ngForm">
        <div class="field-grid">
          <div>
            <label class="label">Prénom</label>
            <input class="input" name="firstName" [(ngModel)]="firstName" required />
          </div>
          <div>
            <label class="label">Nom</label>
            <input class="input" name="lastName" [(ngModel)]="lastName" required />
          </div>
        </div>
        <div>
          <label class="label">Adresse e-mail</label>
          <input class="input" type="email" name="email" [(ngModel)]="email" required />
        </div>
        <div>
          <label class="label">Téléphone (facultatif)</label>
          <input class="input" name="phone" [(ngModel)]="phone" />
        </div>
        <div>
          <label class="label">Mot de passe (8 caractères minimum)</label>
          <input class="input" type="password" name="password" [(ngModel)]="password" required minlength="8" />
        </div>
        @if (error()) { <div class="alert">{{ error() }}</div> }
        <button class="btn btn-primary btn-lg" type="submit" [disabled]="loading() || f.invalid">
          {{ loading() ? 'Création…' : 'Créer mon compte' }}
        </button>
      </form>
      <p class="auth-switch">Déjà inscrit ? <a routerLink="/login">Se connecter</a></p>
    </app-auth-frame>`
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  firstName = ''; lastName = ''; email = ''; phone = ''; password = '';
  loading = signal(false);
  error = signal('');

  submit(): void {
    this.loading.set(true);
    this.error.set('');
    this.auth.register({
      email: this.email, password: this.password,
      firstName: this.firstName, lastName: this.lastName, phone: this.phone || undefined
    }).subscribe({
      next: () => this.router.navigateByUrl('/dashboard'),
      error: e => { this.error.set(errMsg(e)); this.loading.set(false); }
    });
  }
}
