import { Appointment } from '@/types/appointment';
import React, { createContext, ReactNode, useContext, useState } from 'react';

interface AppointmentsContextType {
  // Active (not deleted) appointments
  appointments: Appointment[];
  // Logically deleted appointments
  cancelledAppointments: Appointment[];
  addAppointment: (data: Omit<Appointment, 'id' | 'deletedAt'>) => void;
  // Soft delete: marks deletedAt instead of removing
  deleteAppointment: (id: string) => void;
  // Restore a cancelled appointment back to active
  restoreAppointment: (id: string) => void;
  updateAppointment: (id: string, data: Omit<Appointment, 'id' | 'deletedAt'>) => void;
  editingAppointment: Appointment | null;
  setEditingAppointment: (appointment: Appointment | null) => void;
}

const AppointmentsContext = createContext<AppointmentsContextType | undefined>(undefined);

export function AppointmentsProvider({ children }: { children: ReactNode }) {
  const [allAppointments, setAllAppointments] = useState<Appointment[]>([]);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);

  const appointments = allAppointments.filter((a) => a.deletedAt === null);
  const cancelledAppointments = allAppointments.filter((a) => a.deletedAt !== null);

  const addAppointment = (data: Omit<Appointment, 'id' | 'deletedAt'>) => {
    const newAppointment: Appointment = {
      ...data,
      id: Date.now().toString(),
      deletedAt: null,
    };
    setAllAppointments((prev) => [newAppointment, ...prev]);
  };

  const deleteAppointment = (id: string) => {
    setAllAppointments((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, deletedAt: new Date().toISOString() } : a
      )
    );
  };

  const restoreAppointment = (id: string) => {
    setAllAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, deletedAt: null } : a))
    );
  };

  const updateAppointment = (id: string, data: Omit<Appointment, 'id' | 'deletedAt'>) => {
    setAllAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...data } : a))
    );
  };

  return (
    <AppointmentsContext.Provider
      value={{
        appointments,
        cancelledAppointments,
        addAppointment,
        deleteAppointment,
        restoreAppointment,
        updateAppointment,
        editingAppointment,
        setEditingAppointment,
      }}
    >
      {children}
    </AppointmentsContext.Provider>
  );
}

export function useAppointments() {
  const context = useContext(AppointmentsContext);
  if (!context) {
    throw new Error('useAppointments must be used within AppointmentsProvider');
  }
  return context;
}
