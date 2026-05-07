import { formatDate, getMinDate, parseDate } from '@/hooks/use-appointment-form';
import React, { useState } from 'react';
import {
    Modal,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface DatePickerFieldProps {
  value: string; // DD/MM/YYYY
  onChange: (date: string) => void;
  error?: string;
  label: string;
}

// ─── Web fallback ────────────────────────────────────────────────────────────
// On web we use a plain HTML <input type="date"> wrapped in a View.
// It receives/emits dates in YYYY-MM-DD (HTML standard) and we convert.
function WebDateInput({
  value,
  onChange,
  minDate,
}: {
  value: string;
  onChange: (v: string) => void;
  minDate: Date;
}) {
  // Convert DD/MM/YYYY → YYYY-MM-DD for the HTML input
  const toHtml = (ddmmyyyy: string): string => {
    const d = parseDate(ddmmyyyy);
    if (!d) return '';
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  // Convert YYYY-MM-DD → DD/MM/YYYY
  const fromHtml = (yyyymmdd: string): string => {
    if (!yyyymmdd) return '';
    const [y, m, d] = yyyymmdd.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return formatDate(date);
  };

  const minStr = `${minDate.getFullYear()}-${String(minDate.getMonth() + 1).padStart(2, '0')}-${String(minDate.getDate()).padStart(2, '0')}`;

  // We render a native HTML input via dangerouslySetInnerHTML equivalent —
  // on RN web we can use a View with a ref, but the simplest approach is
  // to cast to any and render an <input> element directly.
  const InputWeb = 'input' as any;

  return (
    <InputWeb
      type="date"
      min={minStr}
      value={toHtml(value)}
      onChange={(e: any) => onChange(fromHtml(e.target.value))}
      style={{
        width: '100%',
        padding: '12px 14px',
        fontSize: 15,
        borderRadius: 10,
        border: '1.5px solid #d1d5db',
        backgroundColor: '#fff',
        color: value ? '#111' : '#aaa',
        boxSizing: 'border-box',
        outline: 'none',
        cursor: 'pointer',
      }}
    />
  );
}

// ─── Native picker (iOS / Android) ───────────────────────────────────────────
// Lazy-require so the module is never loaded on web (avoids the crash).
function NativeDatePicker({
  value,
  onChange,
  minDate,
  show,
  onClose,
}: {
  value: string;
  onChange: (v: string) => void;
  minDate: Date;
  show: boolean;
  onClose: () => void;
}) {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const DateTimePicker = require('@react-native-community/datetimepicker').default;

  const pickerDate = value ? (parseDate(value) ?? minDate) : minDate;

  const handleChange = (_: any, selected?: Date) => {
    if (Platform.OS === 'android') {
      onClose();
    }
    if (selected) {
      selected.setHours(0, 0, 0, 0);
      onChange(formatDate(selected));
    }
  };

  if (Platform.OS === 'android') {
    if (!show) return null;
    return (
      <DateTimePicker
        value={pickerDate}
        mode="date"
        display="calendar"
        minimumDate={minDate}
        onChange={handleChange}
      />
    );
  }

  // iOS — modal with spinner
  return (
    <Modal
      visible={show}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={onClose} accessibilityRole="button">
              <Text style={styles.modalCancel}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Seleccionar fecha</Text>
            <TouchableOpacity onPress={onClose} accessibilityRole="button">
              <Text style={styles.modalConfirm}>Confirmar</Text>
            </TouchableOpacity>
          </View>
          <DateTimePicker
            value={pickerDate}
            mode="date"
            display="spinner"
            minimumDate={minDate}
            onChange={handleChange}
            locale="es-ES"
            style={{ height: 200 }}
          />
        </View>
      </View>
    </Modal>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export function DatePickerField({ value, onChange, error, label }: DatePickerFieldProps) {
  const [showPicker, setShowPicker] = useState(false);
  const minDate = getMinDate();

  return (
    <View>
      <Text style={styles.label}>
        {label} <Text style={styles.required}>*</Text>
      </Text>

      {Platform.OS === 'web' ? (
        <WebDateInput value={value} onChange={onChange} minDate={minDate} />
      ) : (
        <>
          <TouchableOpacity
            style={[styles.input, error ? styles.inputError : null]}
            onPress={() => setShowPicker(true)}
            accessibilityRole="button"
            accessibilityLabel={`Seleccionar ${label}`}
            activeOpacity={0.7}
          >
            <Text style={[styles.inputText, !value && styles.placeholder]}>
              {value || 'Seleccionar fecha'}
            </Text>
            <Text style={styles.chevron}>▼</Text>
          </TouchableOpacity>

          <NativeDatePicker
            value={value}
            onChange={onChange}
            minDate={minDate}
            show={showPicker}
            onClose={() => setShowPicker(false)}
          />
        </>
      )}

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  required: {
    color: '#e53e3e',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  inputError: {
    borderColor: '#e53e3e',
    backgroundColor: '#fff5f5',
  },
  inputText: {
    fontSize: 15,
    color: '#111',
  },
  placeholder: {
    color: '#aaa',
  },
  chevron: {
    fontSize: 12,
    color: '#6b7280',
  },
  errorText: {
    color: '#e53e3e',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 30,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111',
  },
  modalCancel: {
    fontSize: 15,
    color: '#6b7280',
  },
  modalConfirm: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0a7ea4',
  },
});
