import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Heart, Plus, Trash2, Sparkles, Calendar } from 'lucide-react-native';

const PROMPTS = [
  "What made you smile today?",
  "Who are you grateful for?",
  "What's a small joy you experienced?",
  "What about yourself are you proud of?",
  "What beauty did you notice today?",
];

export default function GratitudeJournal() {
  const [entries, setEntries] = useState([]);
  const [newEntry, setNewEntry] = useState('');
  const [randomPrompt, setRandomPrompt] = useState(PROMPTS[0]);

  useEffect(() => {
    loadEntries();
    setRandomPrompt(PROMPTS[Math.floor(Math.random() * PROMPTS.length)]);
  }, []);

  const loadEntries = async () => {
    try {
      const stored = await AsyncStorage.getItem('@gratitude_entries');
      if (stored) setEntries(JSON.parse(stored));
    } catch (e) {
      console.error(e);
    }
  };

  const saveEntry = async () => {
    if (!newEntry.trim()) return;
    const entry = { id: Date.now().toString(), content: newEntry.trim(), timestamp: new Date().toISOString() };
    const updated = [entry, ...entries];
    
    try {
      await AsyncStorage.setItem('@gratitude_entries', JSON.stringify(updated));
      setEntries(updated);
      setNewEntry('');
      setRandomPrompt(PROMPTS[Math.floor(Math.random() * PROMPTS.length)]);
    } catch (e) {
      console.error(e);
    }
  };

  const deleteEntry = async (id) => {
    Alert.alert('Delete', 'Remove this entry?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
          const updated = entries.filter(e => e.id !== id);
          try {
            await AsyncStorage.setItem('@gratitude_entries', JSON.stringify(updated));
            setEntries(updated);
          } catch (e) {
            console.error(e);
          }
      }}
    ]);
  };

  const formatDate = (dateString) => {
    const d = new Date(dateString);
    return `${d.toLocaleDateString()} at ${d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Gratitude Journal</Text>
        <Text style={styles.subtitle}>Capture the beautiful moments.</Text>
      </View>

      <View style={styles.formCard}>
        <View style={styles.promptRow}>
          <Sparkles color="#f472b6" size={20} />
          <Text style={styles.promptText}>{randomPrompt}</Text>
        </View>
        <TextInput 
          style={styles.input}
          placeholder="I'm grateful for..."
          placeholderTextColor="#475569"
          multiline
          value={newEntry}
          onChangeText={setNewEntry}
        />
        <TouchableOpacity style={styles.submitBtn} onPress={saveEntry}>
          <Plus color="#fff" size={20} />
          <Text style={styles.submitText}>Add Gratitude</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.listHeader}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <Heart color="#f472b6" size={20} />
          <Text style={styles.listTitle}>Your Gratitudes</Text>
        </View>
        <Text style={styles.countText}>{entries.length} entries</Text>
      </View>

      <ScrollView style={styles.list}>
        {entries.map(entry => (
          <View key={entry.id} style={styles.entryCard}>
            <View style={styles.entryHeader}>
              <View style={styles.dateRow}>
                <Calendar color="#64748b" size={14} />
                <Text style={styles.dateText}>{formatDate(entry.timestamp)}</Text>
              </View>
              <TouchableOpacity onPress={() => deleteEntry(entry.id)}>
                <Trash2 color="#ef4444" size={18} />
              </TouchableOpacity>
            </View>
            <Text style={styles.entryContent}>{entry.content}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617', padding: 20 },
  header: { marginTop: 40, marginBottom: 20 },
  title: { color: '#f472b6', fontSize: 32, fontWeight: 'bold' },
  subtitle: { color: '#94a3b8', fontSize: 16, marginTop: 5 },
  formCard: { backgroundColor: '#0f172a', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#1e293b', marginBottom: 20 },
  promptRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  promptText: { color: '#cbd5e1', fontStyle: 'italic', marginLeft: 10, flex: 1 },
  input: { backgroundColor: '#020617', color: '#f8fafc', borderRadius: 8, padding: 15, height: 100, textAlignVertical: 'top', borderWidth: 1, borderColor: '#1e293b', marginBottom: 15 },
  submitBtn: { backgroundColor: '#ec4899', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 15, borderRadius: 8 },
  submitText: { color: '#fff', fontWeight: 'bold', marginLeft: 8 },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  listTitle: { color: '#f8fafc', fontSize: 18, fontWeight: 'bold', marginLeft: 8 },
  countText: { color: '#475569', fontSize: 14 },
  list: { flex: 1 },
  entryCard: { backgroundColor: '#0f172a', borderRadius: 12, padding: 15, borderWidth: 1, borderColor: '#1e293b', marginBottom: 15 },
  entryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  dateRow: { flexDirection: 'row', alignItems: 'center' },
  dateText: { color: '#64748b', fontSize: 12, marginLeft: 5 },
  entryContent: { color: '#e2e8f0', fontSize: 16, lineHeight: 22 }
});
