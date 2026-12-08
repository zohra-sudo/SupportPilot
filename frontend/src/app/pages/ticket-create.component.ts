import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CategoryService, TicketService } from '../core/services';
import { ToastService } from '../core/toast.service';
import { Category, errMsg } from '../core/models';
import { IconComponent } from '../shared/icon.component';

@Component({
  selector: 'app-ticket-create',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent],
  template: `
    <a class="back" routerLink="/tickets"><app-icon name="arrowLeft" [size]="16" /> Retour</a>
    <div class="page-head"><div><h1>Nouvelle réclamation</h1><p>Décrivez votre problème, nous nous en occupons.</p></div></div>

    <div style="display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:20px;align-items:start" class="create-grid">
      <form class="card stack" (ngSubmit)="submit()" #f="ngForm">
        <div>
          <label class="label">Titre</label>
          <input class="input" name="title" [(ngModel)]="title" required maxlength="255"
                 placeholder="Ex. : Ma commande n'est pas arrivée" />
        </div>
        <div>
          <label class="label">Catégorie</label>
          <select class="select" name="category" [(ngModel)]="categoryId">
            <option [ngValue]="null">Je ne sais pas</option>
            @for (c of categories(); track c.id) { <option [ngValue]="c.id">{{ c.name }}</option> }
          </select>
        </div>
        <div>
          <label class="label">Description détaillée</label>
          <textarea class="textarea" name="description" rows="8" [(ngModel)]="description" required
                    placeholder="Décrivez ce qui s'est passé, depuis quand, et l'impact pour vous…"></textarea>
        </div>
        @if (error()) { <div class="alert">{{ error() }}</div> }
        <div class="row between">
          <a class="btn btn-ghost" routerLink="/tickets">Annuler</a>
          <button class="btn btn-primary" type="submit" [disabled]="loading() || f.invalid">
            <app-icon name="send" [size]="16" /> {{ loading() ? 'Envoi…' : 'Envoyer la réclamation' }}
          </button>
        </div>
      </form>

      <aside class="card" style="background:linear-gradient(160deg,var(--navy-900),var(--navy-800));color:#C6D0EE;border:0">
        <h3 style="color:#fff;margin-bottom:12px"><app-icon name="zap" [size]="16" /> Pour un traitement plus rapide</h3>
        <ul style="padding-left:18px;display:grid;gap:10px">
          <li>Indiquez les références utiles (commande, facture…).</li>
          <li>Précisez la date et le contexte du problème.</li>
          <li>Décrivez ce que vous attendez de notre part.</li>
        </ul>
      </aside>
    </div>`
})
export class TicketCreateComponent implements OnInit {
  private api = inject(TicketService);
  private categoryApi = inject(CategoryService);
  private router = inject(Router);
  private toast = inject(ToastService);

  categories = signal<Category[]>([]);
  title = '';
  description = '';
  categoryId: number | null = null;
  loading = signal(false);
  error = signal('');

  ngOnInit(): void {
    this.categoryApi.list(true).subscribe(c => this.categories.set(c));
  }

  submit(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.create({ title: this.title, description: this.description, categoryId: this.categoryId }).subscribe({
      next: t => {
        this.toast.success('Réclamation ' + t.reference + ' envoyée');
        this.router.navigate(['/tickets', t.id]);
      },
      error: e => { this.error.set(errMsg(e)); this.loading.set(false); }
    });
  }
}
