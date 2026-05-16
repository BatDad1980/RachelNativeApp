import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Bell, Plus, Trash2, Clock, Sparkles } from 'lucide-react-native';

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function Reminders() {
  const [reminders, setReminders] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [newReminder, setNewReminder] = useState({ title: "", time: "09:00", enabled: true, days: [...WEEK_DAYS] });

  useEffect(() => {
    loadReminders();
  }, []);

  const loadReminders = async () => {
    try {
      const stored = await AsyncStorage.getItem('@reminders');
      if (stored) setReminders(JSON.parse(stored));
    } catch (e) { console.error(e); }
  };

  const saveReminders = async (data) => {
    try {
      await AsyncStorage.setItem('@reminders', JSON.stringify(data));
      setReminders(data);
    } catch (e) { console.error(e); }
  };

  const addReminder = () => {
    if (!newReminder.title.trim()) return;
    const entry = { id: Date.now().toString(), ...newReminder };
    saveReminders([...reminders, entry]);
    setNewReminder({ title: "", time: "09:00", enabled: true, days: [...WEEK_DAYS] });
    setShowForm(false);
  };

  const toggleReminder = (id) => {
    const updated = reminders.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r);
    saveReminders(updated);
  };

  const deleteReminder = (id) => {
    const updated = reminders.filter(r => r.id !== id);
    saveReminders(updated);
  };

  const toggleDay = (day) => {
    const days = newReminder.days.includes(day)
      ? newReminder.days.filter(d => d !== day)
      : [...newReminder.days, day];
    setNewReminder({ ...newReminder, days });
  };

  const formatTime = (time) => {
    const [h, m] = time.split(':');
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    return `${hour % 12 || 12}:${m} ${ampm}`;
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Reminders</Text>
        <Text style={styles.subtitle}>Stay connected with your wellbeing, Rachel.</Text>
      </View>

      {!showForm && (
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowForm(true)}>
          <Plus color="#fff" size={20} />
          <Text style={styles.addBtnText}>Add New Reminder</Text>
        </TouchableOpacity>
      )}

      {showForm && (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>New Reminder</Text>
          <Text style={styles.label}>Title</Text>
          <TextInput 
            style={styles.input} 
            placeholder="e.g., Morning Mood Check" 
            placeholderTextColor="#64748b"
            value={newReminder.title}
            onChangeText={t => setNewReminder({...newReminder, title: t})}
          />
          <Text style={styles.label}>Time (HH:MM)</Text>
          <TextInput 
            style={styles.input} 
            placeholder="09:00" 
            placeholderTextColor="#64748b"
            value={newReminder.time}
            onChangeText={t => setNewReminder({...newReminder, time: t})}
          />
          <Text style={styles.label}>Days</Text>
          <View style={styles.daysRow}>
            {WEEK_DAYS.map(d => (
              <TouchableOpacity 
                key={d} 
                style={[styles.dayBtn, newReminder.days.includes(d) && styles.dayBtnActive]}
                onPress={() => toggleDay(d)}
              >
                <Text style={[styles.dayText, newReminder.days.includes(d) && {color: '#fff'}]}>{d}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={{flexDirection: 'row', gap: 10, marginTop: 10}}>
            <TouchableOpacity style={styles.saveBtn} onPress={addReminder}>
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowForm(false)}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 15, marginTop: 10}}>
        <Bell color="#f59e0b" size={20} />
        <Text style={styles.listTitle}>Your Reminders</Text>
      </View>

      {reminders.length === 0 ? (
        <View style={styles.emptyCard}>
          <Bell color="#475569" size={40} style={{marginBottom: 10}} />
          <Text style={{color: '#64748b'}}>No reminders yet. Create one to stay on track!</Text>
        </View>
      ) : (
        reminders.map((r, i) => (
          <View key={r.id} style={styles.reminderCard}>
            <View style={{flexDirection: 'row', alignItems: 'center', flex: 1}}>
              <View style={[styles.iconBox, r.enabled && {backgroundColor: '#f59e0b30'}]}>
                <Clock color={r.enabled ? "#f59e0b" : "#64748b"} size={20} />
              </View>
              <View style={{flex: 1, marginLeft: 15}}>
                <Text style={[styles.rTitle, !r.enabled && {color: '#64748b'}]}>{r.title}</Text>
                <Text style={styles.rSubtitle}>
                  <Text style={[r.enabled && {color: '#f59e0b'}]}>{formatTime(r.time)}</Text> • {r.days.length === 7 ? 'Every day' : r.days.join(', ')}
                </Text>
              </View>
            </View>
            <Switch 
              value={r.enabled} 
              onValueChange={() => toggleReminder(r.id)} 
              trackColor={{ false: "#1e293b", true: "#f59e0b" }}
            />
            <TouchableOpacity onPress={() => deleteReminder(r.id)} style={{marginLeft: 10, padding: 5}}>
              <Trash2 color="#ef4444" size={18} />
            </TouchableOpacity>
          </View>
        ))
      )}

      <View style={styles.infoCard}>
        <Text style={styles.infoText}><Text style={{fontWeight: 'bold'}}>Note:</Text> This native app can be securely hooked into Apple/Android local push notifications (Zero-Cloud) to trigger these alerts natively!</Text>
      </View>
      <View style={{height: 50}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617', padding: 20 },
  header: { marginTop: 40, marginBottom: 20 },
  title: { color: '#f59e0b', fontSize: 32, fontWeight: 'bold' },
  subtitle: { color: '#94a3b8', fontSize: 16, marginTop: 5 },
  addBtn: { backgroundColor: '#f59e0b', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 12, marginBottom: 20 },
  addBtnText: { color: '#fff', fontWeight: 'bold', marginLeft: 10, fontSize: 16 },
  formCard: { backgroundColor: '#0f172a', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#1e293b', marginBottom: 20 },
  formTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  label: { color: '#94a3b8', marginBottom: 5, fontSize: 12 },
  input: { backgroundColor: '#020617', color: '#fff', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#1e293b', marginBottom: 15 },
  daysRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 15 },
  dayBtn: { backgroundColor: '#1e293b', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, marginRight: 5, marginBottom: 5 },
  dayBtnActive: { backgroundColor: '#f59e0b' },
  dayText: { color: '#94a3b8', fontSize: 12 },
  saveBtn: { flex: 1, backgroundColor: '#f59e0b', padding: 12, borderRadius: 8, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: 'bold' },
  cancelBtn: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center' },
  cancelBtnText: { color: '#94a3b8' },
  listTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginLeft: 10 },
  emptyCard: { backgroundColor: '#0f172a', padding: 30, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: '#1e293b' },
  reminderCard: { backgroundColor: '#0f172a', flexDirection: 'row', alignItems: 'center', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#1e293b', marginBottom: 10 },
  iconBox: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#1e293b', alignItems: 'center', justifyContent: 'center' },
  rTitle: { color: '#fff', fontWeight: '600', fontSize: 16 },
  rSubtitle: { color: '#64748b', fontSize: 12, marginTop: 2 },
  infoCard: { backgroundColor: '#f59e0b10', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#f59e0b30', marginTop: 20 },
  infoText: { color: '#fcd34d', fontSize: 12, lineHeight: 18 }
});
