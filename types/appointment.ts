export interface Appointment {
  id: string;
  name: string;
  date: string;
  time: string;
  reason: string;
  deletedAt: string | null; // ISO string when cancelled, null if active
}

export interface FormErrors {
  name?: string;
  date?: string;
  time?: string;
  reason?: string;
}
