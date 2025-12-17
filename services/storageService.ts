import { User, Role, WheelEntry, AdminSettings, Notification } from "../types";
import { ADMIN_CREDENTIALS, DEFAULT_INTRO, DEFAULT_FEEDBACK_TEMPLATES } from "../constants";

const KEYS = {
  USERS: 'wol_users',
  SESSION: 'wol_session',
  ENTRIES_PREFIX: 'wol_entries_',
  SETTINGS: 'wol_settings',
  NOTIFICATIONS: 'wol_notifications',
  THEME: 'wol_theme'
};

const init = () => {
  const usersStr = localStorage.getItem(KEYS.USERS);
  let users: User[] = usersStr ? JSON.parse(usersStr) : [];
  
  const adminExists = users.find(u => u.role === Role.ADMIN);
  if (!adminExists) {
    const adminUser: User = {
      id: 'admin-1',
      firstName: 'Admin',
      lastName: 'Manager',
      mobile: '0000000000',
      email: ADMIN_CREDENTIALS.email,
      password: ADMIN_CREDENTIALS.password,
      age: 30,
      role: Role.ADMIN,
      registeredAt: new Date().toISOString()
    };
    users.push(adminUser);
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  }

  if (!localStorage.getItem(KEYS.SETTINGS)) {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify({ 
      introText: DEFAULT_INTRO,
      feedbackTemplates: DEFAULT_FEEDBACK_TEMPLATES
    }));
  }
};

init();

export const storageService = {
  getTheme: () => localStorage.getItem(KEYS.THEME) || 'light',
  setTheme: (theme: 'light' | 'dark') => localStorage.setItem(KEYS.THEME, theme),

  login: (identifier: string, pass: string): User | null => {
    if (identifier === ADMIN_CREDENTIALS.username && pass === ADMIN_CREDENTIALS.password) {
      const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
      const admin = users.find((u: User) => u.role === Role.ADMIN);
      if (admin) {
        localStorage.setItem(KEYS.SESSION, JSON.stringify(admin));
        return admin;
      }
    }

    const users: User[] = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
    const user = users.find(u => (u.email === identifier || u.mobile === identifier) && u.password === pass);
    
    if (user) {
      localStorage.setItem(KEYS.SESSION, JSON.stringify(user));
      return user;
    }
    return null;
  },

  register: (data: Omit<User, 'id' | 'role' | 'registeredAt'>): User => {
    const users: User[] = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
    const newUser: User = {
      ...data,
      id: Date.now().toString(),
      role: Role.USER,
      registeredAt: new Date().toISOString()
    };
    users.push(newUser);
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
    localStorage.setItem(KEYS.SESSION, JSON.stringify(newUser));
    return newUser;
  },

  updatePassword: (userId: string, newPass: string) => {
    const users: User[] = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
    const idx = users.findIndex(u => u.id === userId);
    if (idx !== -1) {
      users[idx].password = newPass;
      localStorage.setItem(KEYS.USERS, JSON.stringify(users));
      const session = storageService.getCurrentUser();
      if (session && session.id === userId) {
        session.password = newPass;
        localStorage.setItem(KEYS.SESSION, JSON.stringify(session));
      }
    }
  },

  logout: () => {
    localStorage.removeItem(KEYS.SESSION);
  },

  getCurrentUser: (): User | null => {
    const s = localStorage.getItem(KEYS.SESSION);
    return s ? JSON.parse(s) : null;
  },

  getSettings: (): AdminSettings => {
    return JSON.parse(localStorage.getItem(KEYS.SETTINGS) || JSON.stringify({ 
      introText: DEFAULT_INTRO, 
      feedbackTemplates: DEFAULT_FEEDBACK_TEMPLATES 
    }));
  },

  updateSettings: (settings: AdminSettings) => {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  },

  saveEntry: (entry: Omit<WheelEntry, 'id'>) => {
    const key = `${KEYS.ENTRIES_PREFIX}${entry.userId}`;
    const entries: WheelEntry[] = JSON.parse(localStorage.getItem(key) || '[]');
    const newEntry: WheelEntry = { ...entry, id: Date.now().toString() };
    entries.push(newEntry);
    localStorage.setItem(key, JSON.stringify(entries));
  },

  getUserEntries: (userId: string): WheelEntry[] => {
    const key = `${KEYS.ENTRIES_PREFIX}${userId}`;
    const entries: WheelEntry[] = JSON.parse(localStorage.getItem(key) || '[]');
    return entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  getAllEntries: (): WheelEntry[] => {
    const users: User[] = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
    let all: WheelEntry[] = [];
    users.forEach(u => {
      const uEntries = storageService.getUserEntries(u.id);
      all = [...all, ...uEntries];
    });
    return all;
  },

  getAllUsers: (): User[] => {
    return JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
  },

  sendNotification: (notif: Omit<Notification, 'id' | 'date' | 'isRead'>) => {
    const list: Notification[] = JSON.parse(localStorage.getItem(KEYS.NOTIFICATIONS) || '[]');
    list.push({ ...notif, id: Date.now().toString(), date: new Date().toISOString(), isRead: false });
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(list));
  },

  getUserNotifications: (userId: string): Notification[] => {
    const list: Notification[] = JSON.parse(localStorage.getItem(KEYS.NOTIFICATIONS) || '[]');
    return list.filter(n => n.userId === userId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  markNotificationAsRead: (notifId: string) => {
    const list: Notification[] = JSON.parse(localStorage.getItem(KEYS.NOTIFICATIONS) || '[]');
    const idx = list.findIndex(n => n.id === notifId);
    if (idx !== -1) {
      list[idx].isRead = true;
      localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(list));
    }
  }
};