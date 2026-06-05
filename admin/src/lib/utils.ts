import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('pt-BR', options).format(new Date(date));
}

export function formatPoints(points: number): string {
  return new Intl.NumberFormat('pt-BR').format(points) + ' pts';
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    ACTIVE: 'Ativo',
    EXPIRED: 'Expirado',
    CANCELLED: 'Cancelado',
    PENDING_RENEWAL: 'Renovação Pendente',
    PENDING: 'Pendente',
    APPROVED: 'Aprovado',
    REJECTED: 'Recusado',
    COMPLETED: 'Concluído',
  };
  return labels[status] ?? status;
}

export function getStatusClass(status: string): string {
  const classes: Record<string, string> = {
    ACTIVE: 'badge-active',
    APPROVED: 'badge-active',
    COMPLETED: 'badge-active',
    EXPIRED: 'badge-expired',
    CANCELLED: 'badge-cancelled',
    REJECTED: 'badge-expired',
    PENDING: 'badge-pending',
    PENDING_RENEWAL: 'badge-pending',
  };
  return classes[status] ?? 'badge-cancelled';
}

export function getSpeciesEmoji(species: string): string {
  const map: Record<string, string> = {
    DOG: '🐕',
    CAT: '🐈',
    BIRD: '🦜',
    RABBIT: '🐇',
    RODENT: '🐹',
    REPTILE: '🦎',
    OTHER: '🐾',
  };
  return map[species] ?? '🐾';
}
