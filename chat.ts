
import type { Language } from '../data/hrPolicies';

export interface LeaveRequestDraft {
  requestDate: string;
  leaveStartDate: string;
  daysNotice: number;
  requiredDays: number;
  eligible: boolean;
  status: 'pending' | 'confirmed' | 'cancelled';
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  isError?: boolean;
  leaveRequest?: LeaveRequestDraft;
}

export interface Conversation {
  id: string;
  title: string;
  language: Language;
  messages: Message[];
  updatedAt: string;
  createdAt: string;
}
