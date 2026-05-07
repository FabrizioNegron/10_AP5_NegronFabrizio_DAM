import { Appointment, FormErrors } from '@/types/appointment';
import { useState } from 'react';

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** Minimum allowed date: today at midnight (no past dates) */
export function getMinDate(): Date {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

/** Format a Date object to DD/MM/YYYY string */
export function formatDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

/** Parse a DD/MM/YYYY string back to a Date (returns null if invalid) */
export function parseDate(str: string): Date | null {
  const parts = str.split('/');
  if (parts.length !== 3) return null;
  const [day, month, year] = parts.map(Number);
  if (!day || !month || !year) return null;
  const d = new Date(year, month - 1, day);
  d.setHours(0, 0, 0, 0);
  return d;
}

const emptyForm = { name: '', date: '', time: '', reason: '' };

export function useAppointmentForm() {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});

  // Only letters (including accented), spaces, hyphens and apostrophes
  const NAME_ALLOWED = /^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s'\-]*$/;

  const handleChange = (field: keyof typeof emptyForm, value: string) => {
    // For the name field, silently drop any character that is not a letter,
    // space, hyphen or apostrophe — the user simply cannot type them.
    const sanitized = field === 'name' ? value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s'\-]/g, '') : value;
    setForm((prev) => ({ ...prev, [field]: sanitized }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!form.name.trim()) {
      newErrors.name = 'El nombre es obligatorio.';
    } else if (form.name.trim().length < 2) {
      newErrors.name = 'El nombre debe tener al menos 2 caracteres.';
    }

    if (!form.date.trim()) {
      newErrors.date = 'La fecha es obligatoria.';
    } else {
      const selected = parseDate(form.date);
      if (!selected) {
        newErrors.date = 'Fecha inválida.';
      } else if (selected < getMinDate()) {
        newErrors.date = 'No se pueden registrar citas en fechas pasadas.';
      }
    }

    if (!form.time.trim()) {
      newErrors.time = 'La hora es obligatoria.';
    } else if (!TIME_REGEX.test(form.time.trim())) {
      newErrors.time = 'Formato de hora inválido. Usa HH:MM (ej: 10:00).';
    }

    if (!form.reason.trim()) {
      newErrors.reason = 'El motivo es obligatorio.';
    } else if (form.reason.trim().length < 5) {
      newErrors.reason = 'El motivo debe tener al menos 5 caracteres.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setForm(emptyForm);
    setErrors({});
  };

  const loadAppointment = (appointment: Appointment) => {
    setForm({
      name: appointment.name,
      date: appointment.date,
      time: appointment.time,
      reason: appointment.reason,
    });
    setErrors({});
  };

  return { form, errors, handleChange, validate, resetForm, loadAppointment };
}
