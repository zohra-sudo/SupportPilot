import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { errMsg } from '../core/models';
import { AuthFrameComponent } from '../shared/auth-frame.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, AuthFrameComponent],
  template: `
    <app-auth-frame>
      <h1 class="auth-title">Bon retour parmi nous</h1>
      <p class="auth-sub">Connectez-vous pour accéder à votre espace SupportPilot.</p>

      <form class="stack" (ngSubmit)="submit()" #f="ngForm">
        <div>
          <label class="label">Adresse e-mail</label>
          <input class="input" type="email" name="email" [(ngModel)]="email" required
                 autocomplete="username" placeholder="vous@entreprise.com" />
        </div>
        <div>
          <label class="label">Mot de passe</label>
          <input class="input" type="password" name="password" [(ngModel)]="password" required
                 autocomplete="current-password" placeholder="••••••••" />
        </div>
        @if (error()) { <div class="alert">{{ error() }}</div> }
        <button class="btn btn-primary btn-lg" type="submit" [disabled]="loading() || f.invalid">
          {{ loading() ? 'Connexion…' : 'Se connecter' }}
        </button>
      </form>

      <p class="auth-switch">Pas encore de compte ? <a routerLink="/register">Créer un compte client</a></p>

      <div class="demo">
        <span>Comptes de démonstration (développement)</span>
        <div class="demo-chips">
          @for (d of demos; track d.label) {
            <button type="button" class="chip-btn" (click)="fill(d)">{{ d.label }}</button>
          }
        </div>
      </div>
    </app-auth-frame>`
})
export class LoginComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  loading = signal(false);
  error = signal('');

  demos = [
    { label: 'Admin', email: 'admin@supportpilot.com', password: 'Admin123!' },
    { label: 'Responsable', email: 'manager@supportpilot.com', password: 'Manager123!' },
    { label: 'Agent', email: 'agent@supportpilot.com', password: 'Agent123!' },
    { label: 'Client', email: 'client@supportpilot.com', password: 'Client123!' }
  ];

  ngOnInit(): void {
    if (this.auth.isAuthenticated()) this.router.navigateByUrl('/dashboard');
  }

  fill(d: { email: string; password: string }): void {
    this.email = d.email;
    this.password = d.password;
  }

  submit(): void {
    this.loading.set(true);
    this.error.set('');
    this.auth.login(this.email, this.password).subscribe({
      next: () => this.router.navigateByUrl('/dashboard'),
      error: e => { this.error.set(errMsg(e)); this.loading.set(false); }
    });
  }
}
