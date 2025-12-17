export enum Role {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  mobile: string;
  email: string;
  password?: string;
  age: number;
  role: Role;
  registeredAt: string;
}

export type CategoryKey = 'spirituality' | 'work' | 'health' | 'social' | 'family' | 'individual';

export interface WheelScores {
  spirituality: number;
  work: number;
  health: number;
  social: number;
  family: number;
  individual: number;
}

export interface WheelEntry {
  id: string;
  userId: string;
  date: string;
  scores: WheelScores;
  feedback?: string;
}

export interface AdminSettings {
  introText: string;
  feedbackTemplates: {
    balanced: string;
    unbalanced: string;
    critical: string;
  };
}

export interface Notification {
  id: string;
  userId: string;
  type: 'sms' | 'email' | 'whatsapp' | 'push';
  message: string;
  link?: string; // New field for links
  isRead: boolean; // New field for read status
  date: string;
}