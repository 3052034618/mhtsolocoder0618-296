import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  User,
  Elder,
  Checkin,
  CareRecord,
  HealthAlert,
  Activity,
  Bill,
  PersonalTip,
  UserRole,
} from '@/types';
import {
  mockUsers,
  mockElders,
  mockCheckins,
  mockCareRecords,
  mockAlerts,
  mockActivities,
  mockBills,
} from '@/data/mockData';
import { generatePersonalTips } from '@/utils/tips';
import { detectHealthAlerts } from '@/utils/alert';

interface AppState {
  currentUser: User | null;
  users: User[];
  elders: Elder[];
  checkins: Checkin[];
  careRecords: CareRecord[];
  alerts: HealthAlert[];
  activities: Activity[];
  bills: Bill[];
  personalTips: PersonalTip[];

  login: (role: UserRole, phone?: string) => void;
  logout: () => void;
  switchRole: (role: UserRole) => void;

  addElder: (elder: Omit<Elder, 'id'>) => void;
  updateElder: (id: string, data: Partial<Elder>) => void;

  addCheckin: (checkin: Omit<Checkin, 'id'>) => void;
  updateCheckin: (id: string, data: Partial<Checkin>) => void;

  addCareRecord: (record: Omit<CareRecord, 'id'>) => void;
  updateAlert: (id: string, data: Partial<HealthAlert>) => void;

  addActivity: (activity: Omit<Activity, 'id'>) => void;
  updateActivity: (id: string, data: Partial<Activity>) => void;
  deleteActivity: (id: string) => void;

  payBill: (billId: string, method: string) => void;

  regenerateAlerts: () => void;
}

const initialState = {
  currentUser: null as User | null,
  users: mockUsers,
  elders: mockElders,
  checkins: mockCheckins,
  careRecords: mockCareRecords,
  alerts: mockAlerts,
  activities: mockActivities,
  bills: mockBills,
  personalTips: [] as PersonalTip[],
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState,

      login: (role: UserRole, phone?: string) => {
        const users = get().users;
        let user = users.find((u) => u.role === role);
        if (phone) {
          user = users.find((u) => u.phone === phone) || user;
        }
        if (user) {
          const tips = generatePersonalTips(get().elders);
          const newAlerts = detectHealthAlerts(get().careRecords, get().elders);
          set({ currentUser: user, personalTips: tips, alerts: newAlerts });
        }
      },

      logout: () => set({ currentUser: null }),

      switchRole: (role: UserRole) => {
        const user = get().users.find((u) => u.role === role);
        if (user) set({ currentUser: user });
      },

      addElder: (elder) => {
        const id = `e${Date.now().toString().slice(-6)}`;
        const newElder = { ...elder, id };
        set({ elders: [...get().elders, newElder] });
      },

      updateElder: (id, data) => {
        set({
          elders: get().elders.map((e) => (e.id === id ? { ...e, ...data } : e)),
        });
      },

      addCheckin: (checkin) => {
        const id = `c${Date.now()}`;
        set({ checkins: [...get().checkins, { ...checkin, id }] });
      },

      updateCheckin: (id, data) => {
        set({
          checkins: get().checkins.map((c) => (c.id === id ? { ...c, ...data } : c)),
        });
      },

      addCareRecord: (record) => {
        const id = `cr${Date.now()}`;
        const newRecords = [...get().careRecords, { ...record, id }];
        const newAlerts = detectHealthAlerts(newRecords, get().elders);
        set({ careRecords: newRecords, alerts: newAlerts });
      },

      updateAlert: (id, data) => {
        set({
          alerts: get().alerts.map((a) => (a.id === id ? { ...a, ...data } : a)),
        });
      },

      addActivity: (activity) => {
        const id = `act${Date.now()}`;
        set({ activities: [...get().activities, { ...activity, id }] });
      },

      updateActivity: (id, data) => {
        set({
          activities: get().activities.map((a) => (a.id === id ? { ...a, ...data } : a)),
        });
      },

      deleteActivity: (id) => {
        set({ activities: get().activities.filter((a) => a.id !== id) });
      },

      payBill: (billId, method) => {
        const today = new Date().toISOString().slice(0, 10);
        set({
          bills: get().bills.map((b) =>
            b.id === billId
              ? { ...b, status: 'paid' as const, paymentDate: today, paymentMethod: method }
              : b,
          ),
        });
      },

      regenerateAlerts: () => {
        const newAlerts = detectHealthAlerts(get().careRecords, get().elders);
        set({ alerts: newAlerts });
      },
    }),
    {
      name: 'elderly-care-storage',
      partialize: (state) => ({
        currentUser: state.currentUser,
        elders: state.elders,
        checkins: state.checkins,
        careRecords: state.careRecords,
        alerts: state.alerts,
        activities: state.activities,
        bills: state.bills,
      }),
    },
  ),
);
