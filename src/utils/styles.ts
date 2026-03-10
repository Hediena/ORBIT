import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { AgentStatus } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const STATUS_COLORS: Record<AgentStatus, string> = {
  active: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  inactive: 'text-slate-400 bg-slate-400/10 border-slate-400/20',
  processing: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  alert: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
  error: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
  disconnected: 'text-slate-600 bg-slate-800 border-slate-700',
};

export const STATUS_DOT_COLORS: Record<AgentStatus, string> = {
  active: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]',
  inactive: 'bg-slate-400',
  processing: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)] animate-pulse',
  alert: 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.6)]',
  error: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)] animate-ping',
  disconnected: 'bg-slate-600',
};
