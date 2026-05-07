import { AppAlert, useAppAlert } from '@/components/app-alert';
import { useAppointments } from '@/context/appointments-context';
import { Appointment } from '@/types/appointment';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function ListScreen() {
  const {
    appointments,
    cancelledAppointments,
    deleteAppointment,
    restoreAppointment,
    setEditingAppointment,
  } = useAppointments();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [showCancelled, setShowCancelled] = useState(false);
  const { showAlert, alertProps } = useAppAlert();

  const filtered = appointments.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.date.includes(search) ||
      a.reason.toLowerCase().includes(search.toLowerCase())
  );

  const handleEdit = (appointment: Appointment) => {
    setEditingAppointment(appointment);
    router.push('/(tabs)');
  };

  const handleDelete = (appointment: Appointment) => {
    showAlert(
      'Cancelar cita',
      `¿Deseas cancelar la cita de ${appointment.name}? Podrás restaurarla después.`,
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Sí, cancelar',
          style: 'destructive',
          onPress: () => deleteAppointment(appointment.id),
        },
      ]
    );
  };

  const handleRestore = (appointment: Appointment) => {
    showAlert(
      'Restaurar cita',
      `¿Deseas restaurar la cita de ${appointment.name}?`,
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Sí, restaurar',
          onPress: () => restoreAppointment(appointment.id),
        },
      ]
    );
  };

  const formatCancelledDate = (iso: string) => {
    const d = new Date(iso);
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const renderActiveItem = ({ item, index }: { item: Appointment; index: number }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardIndex}>
          <Text style={styles.cardIndexText}>{index + 1}</Text>
        </View>
        <View style={styles.cardTitleBlock}>
          <Text style={styles.cardName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.cardDateTime}>
            {item.date}  —  {item.time}
          </Text>
        </View>
      </View>

      <View style={styles.cardDivider} />

      <View style={styles.cardBody}>
        <Text style={styles.cardReasonLabel}>Motivo:</Text>
        <Text style={styles.cardReason}>{item.reason}</Text>
      </View>

      <View style={styles.cardActions}>
        <TouchableOpacity
          style={[styles.actionBtn, styles.editBtn]}
          onPress={() => handleEdit(item)}
          accessibilityRole="button"
          accessibilityLabel={`Editar cita de ${item.name}`}
        >
          <Text style={styles.editBtnText}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, styles.deleteBtn]}
          onPress={() => handleDelete(item)}
          accessibilityRole="button"
          accessibilityLabel={`Cancelar cita de ${item.name}`}
        >
          <Text style={styles.deleteBtnText}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderCancelledItem = ({ item }: { item: Appointment }) => (
    <View style={[styles.card, styles.cardCancelled]}>
      <View style={styles.cardHeader}>
        <View style={[styles.cardIndex, styles.cardIndexCancelled]}>
          <Text style={styles.cardIndexTextCancelled}>✕</Text>
        </View>
        <View style={styles.cardTitleBlock}>
          <Text style={[styles.cardName, styles.cardNameCancelled]} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.cardDateTime}>
            {item.date}  —  {item.time}
          </Text>
        </View>
        <View style={styles.cancelledBadge}>
          <Text style={styles.cancelledBadgeText}>Cancelada</Text>
        </View>
      </View>

      <View style={styles.cardDivider} />

      <View style={styles.cardBody}>
        <Text style={styles.cardReasonLabel}>Motivo:</Text>
        <Text style={[styles.cardReason, styles.cardReasonCancelled]}>{item.reason}</Text>
      </View>

      <Text style={styles.cancelledDate}>
        Cancelada el {formatCancelledDate(item.deletedAt!)}
      </Text>

      <TouchableOpacity
        style={[styles.actionBtn, styles.restoreBtn]}
        onPress={() => handleRestore(item)}
        accessibilityRole="button"
        accessibilityLabel={`Restaurar cita de ${item.name}`}
      >
        <Text style={styles.restoreBtnText}>Restaurar cita</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Citas registradas</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{appointments.length}</Text>
        </View>
      </View>

      {/* Search */}
      {appointments.length > 0 && (
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por nombre, fecha o motivo..."
            placeholderTextColor="#aaa"
            value={search}
            onChangeText={setSearch}
            accessibilityLabel="Buscar citas"
          />
        </View>
      )}

      {/* Active list */}
      {filtered.length === 0 ? (
        <View style={styles.emptyState}>
          {appointments.length === 0 ? (
            <>
              <Text style={styles.emptyTitle}>Sin citas registradas</Text>
              <Text style={styles.emptySubtitle}>
                Ve a la pestaña "Formulario" para agregar tu primera cita.
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.emptyTitle}>Sin resultados</Text>
              <Text style={styles.emptySubtitle}>
                No se encontraron citas que coincidan con "{search}".
              </Text>
            </>
          )}
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={renderActiveItem}
          scrollEnabled={false}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Cancelled section */}
      {cancelledAppointments.length > 0 && (
        <View style={styles.cancelledSection}>
          <TouchableOpacity
            style={styles.cancelledToggle}
            onPress={() => setShowCancelled((v) => !v)}
            accessibilityRole="button"
          >
            <View style={styles.cancelledToggleLeft}>
              <Text style={styles.cancelledToggleTitle}>Citas canceladas</Text>
              <View style={styles.cancelledCountBadge}>
                <Text style={styles.cancelledCountText}>{cancelledAppointments.length}</Text>
              </View>
            </View>
            <Text style={styles.cancelledToggleChevron}>
              {showCancelled ? '▲' : '▼'}
            </Text>
          </TouchableOpacity>

          {showCancelled && (
            <FlatList
              data={cancelledAppointments}
              keyExtractor={(item) => item.id}
              renderItem={renderCancelledItem}
              scrollEnabled={false}
              contentContainerStyle={styles.cancelledList}
            />
          )}
        </View>
      )}
    </ScrollView>
    <AppAlert {...alertProps} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f8',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0a7ea4',
    paddingHorizontal: 20,
    paddingVertical: 18,
    paddingTop: 24,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 20,
    minWidth: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  badgeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchInput: {
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111',
  },
  listContent: {
    padding: 16,
    paddingBottom: 8,
    gap: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingTop: 60,
    paddingBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  // Active card
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  cardCancelled: {
    backgroundColor: '#fafafa',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowOpacity: 0.03,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardIndex: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#e0f2fe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIndexCancelled: {
    backgroundColor: '#fee2e2',
  },
  cardIndexText: {
    color: '#0a7ea4',
    fontWeight: '700',
    fontSize: 14,
  },
  cardIndexTextCancelled: {
    color: '#dc2626',
    fontWeight: '700',
    fontSize: 14,
  },
  cardTitleBlock: {
    flex: 1,
  },
  cardName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 2,
  },
  cardNameCancelled: {
    color: '#6b7280',
    textDecorationLine: 'line-through',
  },
  cardDateTime: {
    fontSize: 13,
    color: '#6b7280',
  },
  cancelledBadge: {
    backgroundColor: '#fee2e2',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  cancelledBadgeText: {
    color: '#dc2626',
    fontSize: 11,
    fontWeight: '600',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#f3f4f6',
    marginVertical: 12,
  },
  cardBody: {
    marginBottom: 12,
  },
  cardReasonLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  cardReason: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  cardReasonCancelled: {
    color: '#9ca3af',
  },
  cancelledDate: {
    fontSize: 11,
    color: '#9ca3af',
    marginBottom: 12,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBtn: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  editBtnText: {
    color: '#1d4ed8',
    fontWeight: '600',
    fontSize: 14,
  },
  deleteBtn: {
    backgroundColor: '#fff5f5',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  deleteBtnText: {
    color: '#dc2626',
    fontWeight: '600',
    fontSize: 14,
  },
  restoreBtn: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  restoreBtnText: {
    color: '#16a34a',
    fontWeight: '600',
    fontSize: 14,
  },
  // Cancelled section
  cancelledSection: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#fff',
  },
  cancelledToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  cancelledToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cancelledToggleTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
  },
  cancelledCountBadge: {
    backgroundColor: '#fee2e2',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 7,
  },
  cancelledCountText: {
    color: '#dc2626',
    fontSize: 12,
    fontWeight: '700',
  },
  cancelledToggleChevron: {
    fontSize: 11,
    color: '#6b7280',
  },
  cancelledList: {
    padding: 12,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
});
