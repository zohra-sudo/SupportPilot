import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards';
import { ShellComponent } from './layout/shell.component';
import { LoginComponent } from './pages/login.component';
import { RegisterComponent } from './pages/register.component';
import { DashboardComponent } from './pages/dashboard.component';
import { TicketListComponent } from './pages/ticket-list.component';
import { TicketCreateComponent } from './pages/ticket-create.component';
import { TicketDetailComponent } from './pages/ticket-detail.component';
import { UsersComponent } from './pages/users.component';
import { CategoriesComponent } from './pages/categories.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'tickets', component: TicketListComponent },
      { path: 'tickets/new', component: TicketCreateComponent, canActivate: [roleGuard('CLIENT')] },
      { path: 'tickets/:id', component: TicketDetailComponent },
      { path: 'users', component: UsersComponent, canActivate: [roleGuard('ADMIN', 'MANAGER')] },
      { path: 'categories', component: CategoriesComponent, canActivate: [roleGuard('ADMIN')] }
    ]
  },
  { path: '**', redirectTo: '' }
];
