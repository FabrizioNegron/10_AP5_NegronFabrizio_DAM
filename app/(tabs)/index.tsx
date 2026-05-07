import { AppAlert, useAppAlert } from '@/components/app-alert';
import { DatePickerField } from '@/components/date-picker-field';
import { useAppointments } from '@/context/appointments-context';
import { useAppointmentForm } from '@/hooks/use-appointment-form';
import React, { useEffect, useRef } from 'react';
import {
    Animated,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function FormScreen() {
  const { addAppointment, updateAppointment, editingAppointment, setEditingAppointment } =
    useAppointments();
  const { form, errors, handleChange, validate, resetForm, loadAppointment } =
    useAppointmentForm();
  const { showAlert, alertProps } = useAppAlert();

  const isEditing = editingAppointment !== null;

  // Shake animation for error feedback
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (editingAppointment) {
      loadAppointment(editingAppointment);
    }
  }, [editingAppointment]);

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleSubmit = () => {
    if (!validate()) {
      triggerShake();
      return;
    }

    const data = {
      name: form.name.trim(),
      date: form.date.trim(),
      time: form.time.trim(),
      reason: form.reason.trim(),
    };

    if (isEditing && editingAppointment) {
      updateAppointment(editingAppointment.id, data);
      setEditingAppointment(null);
      showAlert('Cita actualizada', `La cita de ${data.name} fue actualizada correctamente.`);
    } else {
      addAppointment(data);
      showAlert('Cita registrada', `La cita de ${data.name} fue registrada correctamente.`);
    }

    resetForm();
  };

  const handleCancel = () => {
    setEditingAppointment(null);
    resetForm();
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            {isEditing ? 'Editar Cita' : 'Nueva Cita'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {isEditing
              ? 'Modifica los datos de la cita'
              : 'Completa el formulario para registrar una cita'}
          </Text>
        </View>

        <Animated.View style={{ transform: [{ translateX: shakeAnim }] }}>
          {/* Nombre */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>
              Nombre del cliente <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, errors.name ? styles.inputError : null]}
              placeholder="Ej: Juan Pérez"
              placeholderTextColor="#aaa"
              value={form.name}
              onChangeText={(v) => handleChange('name', v)}
              returnKeyType="next"
              autoCapitalize="words"
              keyboardType="default"
              accessibilityLabel="Nombre del cliente"
            />
            <Text style={styles.fieldHint}>Solo se permiten letras y espacios.</Text>
            {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}
          </View>

          {/* Fecha */}
          <View style={styles.fieldGroup}>
            <DatePickerField
              label="Fecha"
              value={form.date}
              onChange={(v) => handleChange('date', v)}
              error={errors.date}
            />
          </View>

          {/* Hora */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>
              Hora <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, errors.time ? styles.inputError : null]}
              placeholder="Ej: 10:00"
              placeholderTextColor="#aaa"
              value={form.time}
              onChangeText={(v) => handleChange('time', v)}
              keyboardType="numbers-and-punctuation"
              returnKeyType="next"
              accessibilityLabel="Hora de la cita"
            />
            {errors.time ? <Text style={styles.errorText}>{errors.time}</Text> : null}
          </View>

          {/* Motivo */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>
              Motivo <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, styles.textArea, errors.reason ? styles.inputError : null]}
              placeholder="Describe el motivo de la cita (mín. 5 caracteres)"
              placeholderTextColor="#aaa"
              value={form.reason}
              onChangeText={(v) => handleChange('reason', v)}
              multiline
              numberOfLines={3}
              returnKeyType="done"
              accessibilityLabel="Motivo de la cita"
            />
            <Text style={[styles.charCount, form.reason.length < 5 && form.reason.length > 0 ? styles.charCountWarn : null]}>
              {form.reason.length} caracteres {form.reason.length < 5 ? `(faltan ${5 - form.reason.length})` : '(ok)'}
            </Text>
            {errors.reason ? <Text style={styles.errorText}>{errors.reason}</Text> : null}
          </View>
        </Animated.View>

        {/* Buttons */}
        <View style={styles.buttonRow}>
          {isEditing && (
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={handleCancel}
              accessibilityRole="button"
              accessibilityLabel="Cancelar edición"
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.button, styles.submitButton, isEditing && styles.buttonFlex]}
            onPress={handleSubmit}
            accessibilityRole="button"
            accessibilityLabel={isEditing ? 'Guardar cambios' : 'Registrar cita'}
          >
            <Text style={styles.submitButtonText}>
              {isEditing ? 'Guardar cambios' : 'Registrar cita'}
            </Text>
          </TouchableOpacity>
        </View>

        {isEditing && (
          <TouchableOpacity onPress={handleCancel} style={styles.cancelLink}>
            <Text style={styles.cancelLinkText}>Cancelar y volver al formulario vacío</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
      <AppAlert {...alertProps} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: '#f0f4f8',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
    paddingVertical: 20,
    paddingHorizontal: 16,
    backgroundColor: '#0a7ea4',
    borderRadius: 16,
    shadowColor: '#0a7ea4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
  },
  fieldGroup: {
    marginBottom: 16,
  },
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
    fontSize: 15,
    color: '#111',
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
  textArea: {
    height: 90,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  charCount: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'right',
    marginTop: 4,
  },
  charCountWarn: {
    color: '#d97706',
  },
  errorText: {
    color: '#e53e3e',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 2,
  },
  fieldHint: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 4,
    marginLeft: 2,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  button: {
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonFlex: {
    flex: 1,
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#0a7ea4',
    shadowColor: '#0a7ea4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 5,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#d1d5db',
    paddingHorizontal: 20,
  },
  cancelButtonText: {
    color: '#555',
    fontSize: 15,
    fontWeight: '600',
  },
  cancelLink: {
    marginTop: 14,
    alignItems: 'center',
  },
  cancelLinkText: {
    color: '#0a7ea4',
    fontSize: 13,
  },
});
