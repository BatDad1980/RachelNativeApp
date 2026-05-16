import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import { Play, Pause, RotateCcw, Wind, Clock } from 'lucide-react-native';

const PATTERNS = [
  { name: "Calm", inhale: 4, hold: 4, exhale: 4, color: "#00F0FF" },
  { name: "Relax", inhale: 4, hold: 7, exhale: 8, color: "#7000FF" },
  { name: "Energize", inhale: 6, hold: 0, exhale: 2, color: "#FF0080" },
  { name: "Focus", inhale: 4, hold: 4, exhale: 6, color: "#10B981" },
];

export default function BreathingExercise() {
  const [pattern, setPattern] = useState(PATTERNS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [phase, setPhase] = useState("Ready"); 
  const [timer, setTimer] = useState(0);
  const [cycles, setCycles] = useState(0);
  
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const timerRef = useRef(null);

  const isPlayingRef = useRef(false);
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const cycleLoop = () => {
     if (!isPlayingRef.current) return;
     setPhase("Breathe In");
     setTimer(pattern.inhale);
     Animated.timing(scaleAnim, { toValue: 1.8, duration: pattern.inhale * 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }).start();
     
     let t = pattern.inhale;
     timerRef.current = setInterval(() => {
        if (!isPlayingRef.current) return clearInterval(timerRef.current);
        t--; setTimer(t);
        if (t <= 0) {
          clearInterval(timerRef.current);
          if (pattern.hold > 0) {
             setPhase("Hold");
             t = pattern.hold;
             setTimer(t);
             timerRef.current = setInterval(() => {
                if (!isPlayingRef.current) return clearInterval(timerRef.current);
                t--; setTimer(t);
                if (t <= 0) {
                   clearInterval(timerRef.current);
                   startExhale();
                }
             }, 1000);
          } else {
             startExhale();
          }
        }
     }, 1000);
  };

  const startExhale = () => {
     setPhase("Breathe Out");
     let t = pattern.exhale;
     setTimer(t);
     Animated.timing(scaleAnim, { toValue: 1, duration: pattern.exhale * 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }).start();
     timerRef.current = setInterval(() => {
        if (!isPlayingRef.current) return clearInterval(timerRef.current);
        t--; setTimer(t);
        if (t <= 0) {
           clearInterval(timerRef.current);
           setCycles(c => c + 1);
           cycleLoop();
        }
     }, 1000);
  };

  const play = () => {
    setIsPlaying(true);
    isPlayingRef.current = true;
    if (cycles === 0) setCycles(0);
    cycleLoop();
  };

  const stop = () => {
    setIsPlaying(false);
    isPlayingRef.current = false;
    clearInterval(timerRef.current);
    setPhase("Ready");
    setTimer(0);
    Animated.timing(scaleAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  };

  const reset = () => {
    stop();
    setCycles(0);
  };

  useEffect(() => {
    return () => clearInterval(timerRef.current);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Breathe</Text>
        <Text style={styles.subtitle}>Take a moment to find your center.</Text>
      </View>

      <View style={styles.patternGrid}>
        {PATTERNS.map(p => (
          <TouchableOpacity 
            key={p.name} 
            style={[styles.patternBtn, pattern.name === p.name && {borderColor: p.color}]}
            onPress={() => !isPlaying && setPattern(p)}
          >
            <Text style={styles.patternName}>{p.name}</Text>
            <Text style={styles.patternDesc}>{p.inhale}-{p.hold}-{p.exhale}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.orbContainer}>
        <Animated.View style={[styles.orbGlow, { backgroundColor: pattern.color, transform: [{scale: scaleAnim}] }]} />
        <Animated.View style={[styles.orb, { backgroundColor: pattern.color, transform: [{scale: scaleAnim}] }]} />
        {isPlaying && <Text style={styles.timerText}>{timer}</Text>}
      </View>
      <Text style={styles.phaseText}>{phase}</Text>

      <View style={styles.controls}>
        {!isPlaying ? (
          <TouchableOpacity style={[styles.controlBtn, {backgroundColor: pattern.color}]} onPress={play}>
            <Play color="#fff" size={24} />
            <Text style={styles.controlText}>Start</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.controlBtn, {backgroundColor: 'transparent', borderWidth: 2, borderColor: '#ef4444'}]} onPress={stop}>
            <Pause color="#ef4444" size={24} />
            <Text style={[styles.controlText, {color: '#ef4444'}]}>Stop</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.resetBtn} onPress={reset}>
           <RotateCcw color="#64748b" size={24} />
        </TouchableOpacity>
      </View>

      <View style={styles.stats}>
        <View style={styles.statCard}>
          <Wind color="#22d3ee" size={24} />
          <Text style={styles.statValue}>{cycles}</Text>
          <Text style={styles.statLabel}>Cycles Completed</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617', alignItems: 'center', padding: 20 },
  header: { marginTop: 40, alignItems: 'center', marginBottom: 20 },
  title: { color: '#a855f7', fontSize: 32, fontWeight: 'bold' },
  subtitle: { color: '#94a3b8', fontSize: 16, marginTop: 5 },
  patternGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginBottom: 40 },
  patternBtn: { backgroundColor: '#0f172a', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#1e293b', width: '40%', margin: '2.5%', alignItems: 'center' },
  patternName: { color: '#f8fafc', fontWeight: 'bold', fontSize: 16, marginBottom: 5 },
  patternDesc: { color: '#64748b', fontSize: 12 },
  orbContainer: { width: 220, height: 220, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  orbGlow: { width: 100, height: 100, borderRadius: 50, position: 'absolute', opacity: 0.3 },
  orb: { width: 80, height: 80, borderRadius: 40, position: 'absolute', opacity: 0.9 },
  timerText: { fontSize: 36, fontWeight: 'bold', color: '#fff', position: 'absolute' },
  phaseText: { fontSize: 24, color: '#f8fafc', fontWeight: 'bold', marginBottom: 40 },
  controls: { flexDirection: 'row', alignItems: 'center', marginBottom: 40 },
  controlBtn: { flexDirection: 'row', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 30, alignItems: 'center', justifyContent: 'center', width: 150 },
  controlText: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginLeft: 10 },
  resetBtn: { marginLeft: 20, padding: 10 },
  stats: { flexDirection: 'row' },
  statCard: { backgroundColor: '#0f172a', padding: 20, borderRadius: 16, alignItems: 'center', minWidth: 150, borderWidth: 1, borderColor: '#1e293b' },
  statValue: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginTop: 10 },
  statLabel: { color: '#64748b', fontSize: 12, marginTop: 5 }
});
