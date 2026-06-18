export type UserRole = 'admin' | 'nurse' | 'family';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  phone: string;
  avatar?: string;
  relatedElderIds?: string[];
}

export type DietaryRestrictionType = 'allergy' | 'dislike' | 'medical';
export type DietarySeverity = 'mild' | 'severe';

export interface DietaryRestriction {
  type: DietaryRestrictionType;
  food: string;
  severity: DietarySeverity;
}

export type MedicationTime = 'morning' | 'noon' | 'evening' | 'night';

export interface Medication {
  id: string;
  elderId: string;
  name: string;
  dosage: string;
  frequency: string;
  timeOfDay: MedicationTime;
}

export interface Elder {
  id: string;
  name: string;
  gender: 'male' | 'female';
  age: number;
  idCard: string;
  phone: string;
  address: string;
  photoUrl: string;
  admissionDate: string;
  healthStatus: string;
  chronicDiseases: string[];
  dietaryRestrictions: DietaryRestriction[];
  medications: Medication[];
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelation: string;
  familyUserId?: string;
  status: 'active' | 'suspended' | 'discharged';
}

export type CheckinStatus = 'present' | 'absent' | 'leave';

export interface Checkin {
  id: string;
  elderId: string;
  date: string;
  checkinTime?: string;
  checkoutTime?: string;
  status: CheckinStatus;
  verifiedBy: string;
  note?: string;
}

export type MealLevel = 'good' | 'normal' | 'poor';
export type MoodLevel = 'happy' | 'normal' | 'sad' | 'irritable';

export interface CareRecord {
  id: string;
  elderId: string;
  date: string;
  mealBreakfast: MealLevel;
  mealLunch: MealLevel;
  mealDinner: MealLevel;
  medicationTaken: boolean;
  mood: MoodLevel;
  bloodPressure?: string;
  heartRate?: number;
  activities: string[];
  notes?: string;
  recordedBy: string;
  recordedAt: string;
}

export type AlertType = 'blood_pressure' | 'mood' | 'medication' | 'health';
export type AlertSeverity = 'high' | 'medium' | 'low';
export type AlertStatus = 'pending' | 'processing' | 'resolved';

export interface HealthAlert {
  id: string;
  elderId: string;
  type: AlertType;
  severity: AlertSeverity;
  description: string;
  detectedDate: string;
  status: AlertStatus;
  handledBy?: string;
  handleNotes?: string;
  handledAt?: string;
}

export interface Activity {
  id: string;
  name: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  description: string;
  participantIds: string[];
  category: 'exercise' | 'game' | 'education' | 'social' | 'therapy';
  notifyFamily: boolean;
}

export type BillStatus = 'unpaid' | 'paid' | 'overdue';
export type BillItemType = 'attendance' | 'activity' | 'other';

export interface BillItem {
  date: string;
  type: BillItemType;
  description: string;
  amount: number;
}

export interface Bill {
  id: string;
  elderId: string;
  month: string;
  attendanceDays: number;
  dailyRate: number;
  subtotal: number;
  activityFee: number;
  discount: number;
  totalAmount: number;
  status: BillStatus;
  paymentDate?: string;
  paymentMethod?: string;
  items: BillItem[];
}

export interface PersonalTip {
  id: string;
  elderId: string;
  category: 'medication' | 'dietary' | 'health' | 'activity' | 'emotion';
  priority: 'high' | 'medium' | 'low';
  content: string;
  icon: string;
}
