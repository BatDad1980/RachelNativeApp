import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TrendingUp, Sun, CloudRain, Zap, Cloud, Moon, Star, Flame, Heart, ChevronLeft, ChevronRight } from 'lucide-react-native';

const MOOD_ICONS = {
  happy: Sun, sad: CloudRain, anxious: Zap, stressed: Cloud, 
  tired: Moon, excited: Flame, calm: Star, loved: Heart
};
const MOOD_COLORS = {
  happy: "#FBBF24", sad: "#64748B", anxious: "#F59E0B", stressed: "#EF4444", 
  tired: "#8B5CF6", excited: "#EC4899", calm: "#10B981", loved: "#E11D48"
};

export default function MoodHistory() {
  const [history, setHistory] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const stored = await AsyncStorage.getItem('@mood_history');
      if (stored) setHistory(JSON.parse(stored));
    } catch (e) {
      console.error(e);
    }
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startingDay = new Date(year, month, 1).getDay();
    return { daysInMonth, startingDay };
  };

  const navigateMonth = (direction) => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentMonth(newDate);
  };

  const { daysInMonth, startingDay } = getDaysInMonth(currentMonth);
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Aggregate stats
  const stats = {};
  history.forEach(h => {
    stats[h.mood] = (stats[h.mood] || 0) + 1;
  });
  const sortedStats = Object.entries(stats).sort((a,b) => b[1] - a[1]).slice(0,5);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mood History</Text>
        <Text style={styles.subtitle}>Your emotional journey, Rachel.</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.monthNav}>
          <TouchableOpacity onPress={() => navigateMonth(-1)} style={styles.navBtn}>
            <ChevronLeft color="#94a3b8" size={24} />
          </TouchableOpacity>
          <Text style={styles.monthText}>{currentMonth.toLocaleDateString('en-US', {month: 'long', year: 'numeric'})}</Text>
          <TouchableOpacity onPress={() => navigateMonth(1)} style={styles.navBtn}>
            <ChevronRight color="#94a3b8" size={24} />
          </TouchableOpacity>
        </View>

        <View style={styles.calendarHeader}>
          {weekDays.map(d => <Text key={d} style={styles.weekDayText}>{d}</Text>)}
        </View>
        <View style={styles.calendarGrid}>
          {Array(startingDay).fill(null).map((_, i) => <View key={`empty-${i}`} style={styles.dayCell} />)}
          {Array(daysInMonth).fill(null).map((_, i) => {
            const day = i + 1;
            // Find mood for this day
            const dayStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
            const dayMoods = history.filter(h => h.date && h.date.startsWith(dayStr));
            const mainMood = dayMoods.length > 0 ? dayMoods[dayMoods.length - 1].mood : null;
            const Icon = mainMood ? MOOD_ICONS[mainMood] : null;

            return (
              <View key={day} style={[styles.dayCell, mainMood && {backgroundColor: MOOD_COLORS[mainMood]+'30', borderWidth: 1, borderColor: MOOD_COLORS[mainMood]}]}>
                {Icon ? <Icon color={MOOD_COLORS[mainMood]} size={16} /> : <Text style={styles.dayText}>{day}</Text>}
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.card}>
        <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 15}}>
          <TrendingUp color="#22d3ee" size={20} />
          <Text style={styles.cardTitle}>Your Top Moods</Text>
        </View>
        {sortedStats.length === 0 ? (
          <Text style={styles.emptyText}>Start tracking your moods on the Dashboard!</Text>
        ) : (
          sortedStats.map(([mood, count]) => {
            const Icon = MOOD_ICONS[mood] || Star;
            return (
              <View key={mood} style={styles.statRow}>
                <View style={[styles.statIcon, {backgroundColor: MOOD_COLORS[mood]+'30'}]}>
                  <Icon color={MOOD_COLORS[mood]} size={20} />
                </View>
                <View style={{flex: 1}}>
                  <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
                    <Text style={styles.statName}>{mood}</Text>
                    <Text style={styles.statCount}>{count} times</Text>
                  </View>
                  <View style={styles.barBg}>
                    <View style={[styles.barFill, {width: `${(count / history.length) * 100}%`, backgroundColor: MOOD_COLORS[mood]}]} />
                  </View>
                </View>
              </View>
            );
          })
        )}
      </View>
      <View style={{height: 50}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617', padding: 20 },
  header: { marginTop: 40, marginBottom: 20 },
  title: { color: '#22d3ee', fontSize: 32, fontWeight: 'bold' },
  subtitle: { color: '#94a3b8', fontSize: 16, marginTop: 5 },
  card: { backgroundColor: '#0f172a', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#1e293b', marginBottom: 20 },
  monthNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  monthText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  navBtn: { padding: 5 },
  calendarHeader: { flexDirection: 'row', marginBottom: 10 },
  weekDayText: { flex: 1, textAlign: 'center', color: '#64748b', fontSize: 12 },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.28%', aspectRatio: 1, justifyContent: 'center', alignItems: 'center', borderRadius: 8, marginVertical: 2 },
  dayText: { color: '#64748b', fontSize: 12 },
  cardTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginLeft: 10 },
  emptyText: { color: '#64748b', textAlign: 'center', marginVertical: 20 },
  statRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  statIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 15 },
  statName: { color: '#fff', textTransform: 'capitalize', fontWeight: '500' },
  statCount: { color: '#94a3b8', fontSize: 12 },
  barBg: { height: 6, backgroundColor: '#1e293b', borderRadius: 3, marginTop: 5, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 }
});
