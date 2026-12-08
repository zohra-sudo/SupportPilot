import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../core/services';
import { ToastService } from '../core/toast.service';
import { Category, errMsg } from '../core/models';
import { IconComponent } from '../shared/icon.component';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    <div class="page-head"><div><h1>Catégories</h1><p>Organisez les réclamations par type de problème.</p></div></div>

    <section class="card" style="margin-bottom:20px">
      <h3 class="card-title">Ajouter une catégorie</h3>
      <form class="row gap" (ngSubmit)="add()">
        <input class="input" name="name" [(ngModel)]="newName" placeholder="Ex. : Problème d'installation" required />
        <button class="btn btn-primary" type="submit" [disabled]="!newName.trim()"><app-icon name="plus" [size]="16" /> Ajouter</button>
      </form>
      @if (error()) { <div class="alert" style="margin-top:12px">{{ error() }}</div> }
    </section>

    <section class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Nom</th><th>Statut</th><th></th></tr></thead>
          <tbody>
            @for (c of categories(); track c.id) {
              <tr>
                <td>
                  @if (editingId() === c.id) {
                    <input class="input" [(ngModel)]="editName" (keyup.enter)="saveEdit(c)" />
                  } @else { <b>{{ c.name }}</b> }
                </td>
                <td>
                  <span class="chip" [class.st-RESOLU]="c.active" [class.st-CLOTURE]="!c.active"><i></i>{{ c.active ? 'Active' : 'Désactivée' }}</span>
                </td>
                <td style="text-align:right">
                  <div class="row gap" style="justify-content:flex-end">
                    @if (editingId() === c.id) {
                      <button class="btn btn-primary btn-sm" (click)="saveEdit(c)">Enregistrer</button>
                      <button class="btn btn-ghost btn-sm" (click)="editingId.set(null)">Annuler</button>
                    } @else {
                      <button class="btn btn-ghost btn-sm" (click)="startEdit(c)"><app-icon name="edit" [size]="14" /> Renommer</button>
                      <button class="btn btn-ghost btn-sm" (click)="toggle(c)">{{ c.active ? 'Désactiver' : 'Activer' }}</button>
                    }
                  </div>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="3"><div class="empty">Aucune catégorie.</div></td></tr>
            }
          </tbody>
        </table>
      </div>
    </section>`
})
export class CategoriesComponent implements OnInit {
  private api = inject(CategoryService);
  private toast = inject(ToastService);

  categories = signal<Category[]>([]);
  editingId = signal<number | null>(null);
  error = signal('');
  newName = '';
  editName = '';

  ngOnInit(): void { this.load(); }

  load(): void { this.api.list(false).subscribe(c => this.categories.set(c)); }

  add(): void {
    this.error.set('');
    this.api.create(this.newName).subscribe({
      next: () => { this.newName = ''; this.toast.success('Catégorie ajoutée'); this.load(); },
      error: e => this.error.set(errMsg(e))
    });
  }

  startEdit(c: Category): void { this.editingId.set(c.id); this.editName = c.name; }

  saveEdit(c: Category): void {
    this.api.update(c.id, this.editName, c.active).subscribe({
      next: () => { this.editingId.set(null); this.toast.success('Catégorie renommée'); this.load(); },
      error: e => this.toast.error(errMsg(e))
    });
  }

  toggle(c: Category): void {
    this.api.update(c.id, c.name, !c.active).subscribe({
      next: () => this.load(),
      error: e => this.toast.error(errMsg(e))
    });
  }
}
