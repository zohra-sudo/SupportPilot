export type Role = 'ADMIN' | 'MANAGER' | 'AGENT' | 'CLIENT';
export type TicketStatus = 'NOUVEAU' | 'OUVERT' | 'EN_COURS' | 'EN_ATTENTE_CLIENT' | 'ESCALADE' | 'RESOLU' | 'CLOTURE';
export type Priority = 'FAIBLE' | 'MOYENNE' | 'ELEVEE' | 'CRITIQUE';

export interface User {
  id: number; email: string; firstName: string; lastName: string;
  phone?: string; role: Role; active: boolean; createdAt: string;
}
export interface AuthResponse { token: string; user: User; }
export interface Category { id: number; name: string; active: boolean; }
export interface Ticket {
  id: number; reference: string; title: string; description: string;
  status: TicketStatus; priority: Priority;
  categoryId: number | null; categoryName: string | null;
  clientId: number; clientName: string; agentId: number | null; agentName: string | null;
  createdAt: string; updatedAt: string; dueAt: string | null; resolvedAt: string | null;
  rating: number | null; ratingComment: string | null;
}
export interface Message {
  id: number; ticketId: number; authorId: number; authorName: string;
  content: string; internal: boolean; sentAt: string;
}
export interface TicketHistory {
  id: number; action: string; oldValue: string | null; newValue: string | null;
  changedByName: string; changedAt: string;
}
export interface AppNotification {
  id: number; ticketId: number | null; content: string; read: boolean; createdAt: string;
}
export interface PageResponse<T> {
  content: T[]; page: number; size: number; totalElements: number; totalPages: number;
}
export interface Dashboard {
  total: number; open: number; resolved: number; overdue: number; unassigned: number;
  averageRating: number | null;
  byStatus: Record<string, number>; byPriority: Record<string, number>;
  byCategory: Record<string, number>; byAgent: Record<string, number>;
  recent: Ticket[];
}

export const STATUSES: TicketStatus[] = ['NOUVEAU', 'OUVERT', 'EN_COURS', 'EN_ATTENTE_CLIENT', 'ESCALADE', 'RESOLU', 'CLOTURE'];
export const PRIORITIES: Priority[] = ['FAIBLE', 'MOYENNE', 'ELEVEE', 'CRITIQUE'];
export const ROLES: Role[] = ['ADMIN', 'MANAGER', 'AGENT', 'CLIENT'];

export const STATUS_LABELS: Record<TicketStatus, string> = {
  NOUVEAU: 'Nouveau', OUVERT: 'Ouvert', EN_COURS: 'En cours',
  EN_ATTENTE_CLIENT: 'En attente du client', ESCALADE: 'Escaladé', RESOLU: 'Résolu', CLOTURE: 'Clôturé'
};
export const PRIORITY_LABELS: Record<Priority, string> = {
  FAIBLE: 'Faible', MOYENNE: 'Moyenne', ELEVEE: 'Élevée', CRITIQUE: 'Critique'
};
export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Administrateur', MANAGER: 'Responsable', AGENT: 'Agent support', CLIENT: 'Client'
};
export const STATUS_COLORS: Record<string, string> = {
  NOUVEAU: '#7C5CFF', OUVERT: '#3D5AFE', EN_COURS: '#00BFA6', EN_ATTENTE_CLIENT: '#FFB020',
  ESCALADE: '#FF5C7A', RESOLU: '#22A06B', CLOTURE: '#8A93AB'
};
export const PRIORITY_COLORS: Record<string, string> = {
  FAIBLE: '#8A93AB', MOYENNE: '#3D5AFE', ELEVEE: '#FFB020', CRITIQUE: '#FF5C7A'
};

/** Même graphe de transitions que le backend (TicketServiceImpl). */
export const STATUS_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  NOUVEAU: ['OUVERT', 'EN_COURS'],
  OUVERT: ['EN_COURS', 'EN_ATTENTE_CLIENT', 'ESCALADE', 'RESOLU'],
  EN_COURS: ['EN_ATTENTE_CLIENT', 'ESCALADE', 'RESOLU'],
  EN_ATTENTE_CLIENT: ['EN_COURS', 'RESOLU'],
  ESCALADE: ['EN_COURS', 'RESOLU'],
  RESOLU: ['CLOTURE', 'EN_COURS'],
  CLOTURE: []
};

export function initials(name: string | null | undefined): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase();
}

export function isOverdue(t: Ticket): boolean {
  return !!t.dueAt && new Date(t.dueAt).getTime() < Date.now()
    && t.status !== 'RESOLU' && t.status !== 'CLOTURE';
}

export function errMsg(err: any): string {
  return err?.error?.message ?? (err?.status === 0 ? 'Impossible de joindre le serveur' : 'Une erreur est survenue');
}
