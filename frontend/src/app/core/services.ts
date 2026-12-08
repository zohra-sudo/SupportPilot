import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import {
  AppNotification, Category, Dashboard, Message, PageResponse, Priority,
  Role, Ticket, TicketHistory, TicketStatus, User
} from './models';

@Injectable({ providedIn: 'root' })
export class TicketService {
  private http = inject(HttpClient);
  private url = '/api/tickets';

  search(f: { status?: TicketStatus | null; priority?: Priority | null; categoryId?: number | null;
              keyword?: string; page: number; size: number }) {
    let params = new HttpParams().set('page', String(f.page)).set('size', String(f.size));
    if (f.status) params = params.set('status', f.status);
    if (f.priority) params = params.set('priority', f.priority);
    if (f.categoryId) params = params.set('categoryId', String(f.categoryId));
    if (f.keyword && f.keyword.trim()) params = params.set('keyword', f.keyword.trim());
    return this.http.get<PageResponse<Ticket>>(this.url, { params });
  }
  get(id: number) { return this.http.get<Ticket>(`${this.url}/${id}`); }
  create(body: { title: string; description: string; categoryId: number | null }) {
    return this.http.post<Ticket>(this.url, body);
  }
  assign(id: number, agentId: number) { return this.http.patch<Ticket>(`${this.url}/${id}/assign`, { agentId }); }
  updateStatus(id: number, status: TicketStatus) { return this.http.patch<Ticket>(`${this.url}/${id}/status`, { status }); }
  updatePriority(id: number, priority: Priority) { return this.http.patch<Ticket>(`${this.url}/${id}/priority`, { priority }); }
  rate(id: number, rating: number, comment: string) {
    return this.http.post<Ticket>(`${this.url}/${id}/rating`, { rating, comment });
  }
  history(id: number) { return this.http.get<TicketHistory[]>(`${this.url}/${id}/history`); }
  messages(id: number) { return this.http.get<Message[]>(`${this.url}/${id}/messages`); }
  addMessage(id: number, content: string, internal: boolean) {
    return this.http.post<Message>(`${this.url}/${id}/messages`, { content, internal });
  }
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  list(role?: Role | null) {
    let params = new HttpParams();
    if (role) params = params.set('role', role);
    return this.http.get<User[]>('/api/users', { params });
  }
  create(body: { email: string; password: string; firstName: string; lastName: string; phone?: string; role: Role }) {
    return this.http.post<User>('/api/users', body);
  }
  setActive(id: number, active: boolean) {
    return this.http.patch<User>(`/api/users/${id}/active`, null, { params: { active: String(active) } });
  }
}

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private http = inject(HttpClient);
  list(activeOnly = true) {
    return this.http.get<Category[]>('/api/categories', { params: { activeOnly: String(activeOnly) } });
  }
  create(name: string) { return this.http.post<Category>('/api/categories', { name, active: true }); }
  update(id: number, name: string, active: boolean) {
    return this.http.put<Category>(`/api/categories/${id}`, { name, active });
  }
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private http = inject(HttpClient);
  list() { return this.http.get<AppNotification[]>('/api/notifications'); }
  unreadCount() { return this.http.get<{ count: number }>('/api/notifications/unread-count'); }
  markRead(id: number) { return this.http.patch<void>(`/api/notifications/${id}/read`, null); }
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  get() { return this.http.get<Dashboard>('/api/dashboard'); }
}
