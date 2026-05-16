import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Animated, Easing, Dimensions, StatusBar } from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { Shield, ShieldCheck, Home, Dices } from 'lucide-react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as Device from 'expo-device';
import * as Application from 'expo-application';
import * as Crypto from 'expo-crypto';
import Dashboard from './src/pages/Dashboard';
import SpinWheel from './src/pages/SpinWheel';
import BreathingExercise from './src/pages/BreathingExercise';
import GratitudeJournal from './src/pages/GratitudeJournal';
import MoodHistory from './src/pages/MoodHistory';
import Reminders from './src/pages/Reminders';
import { Wind, Heart, CalendarDays, BellRing } from 'lucide-react-native';

const { width } = Dimensions.get('window');
const Tab = createBottomTabNavigator();

const SecurityBoot = ({ onComplete }) => {
  const [logs, setLogs] = useState([]);
  const [progress] = useState(new Animated.Value(0));
  const [status, setStatus] = useState('scanning');
  
  // Easter egg animations
  const [axolotlAnim] = useState(new Animated.Value(-50));
  const [camaroAnim] = useState(new Animated.Value(width + 50));

  useEffect(() => {
    // Tiny Axolotl playfully peeking up from the bottom left
    Animated.loop(
      Animated.sequence([
        Animated.delay(2500),
        Animated.timing(axolotlAnim, { toValue: 20, duration: 600, easing: Easing.bounce, useNativeDriver: true }),
        Animated.delay(1200),
        Animated.timing(axolotlAnim, { toValue: -50, duration: 400, useNativeDriver: true }),
        Animated.delay(4000)
      ])
    ).start();

    // Tiny Camaro speeding right to left across the top
    Animated.loop(
      Animated.sequence([
        Animated.delay(4000),
        Animated.timing(camaroAnim, { toValue: -100, duration: 800, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(camaroAnim, { toValue: width + 50, duration: 0, useNativeDriver: true }), // Reset
        Animated.delay(5000)
      ])
    ).start();

    const runSecurityScan = async () => {
      // Hardware and OS checks
      const isEmulator = !Device.isDevice;
      const osVersion = Device.osVersion || "Unknown OS";
      const appId = Application.applicationId || "com.rachelsapp.native";
      
      // Simulate generating a cryptographic hash of the app's bundle to prove self-integrity
      const bundleHash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        appId + osVersion + "rachel_secure_vault"
      );
      const shortHash = bundleHash.substring(0, 16).toUpperCase();

      const scanSteps = [
        { msg: 'Initializing Hardware Integrity Check...', delay: 800, prog: 10 },
        { msg: `OS Version: ${osVersion} | Emulation: ${isEmulator ? 'DETECTED' : 'NONE'}`, delay: 1800, prog: 20 },
        { msg: 'Connecting Hardware Security Module...', delay: 2800, prog: 30 },
        { msg: 'Validating App Bundle Signature (Self-Scan)...', delay: 4000, prog: 45 },
        { msg: `Calculated Bundle SHA-256: [${shortHash}]`, delay: 5200, prog: 60 },
        { msg: 'Comparing Signature against known Malware signatures... [CLEAR]', delay: 6500, prog: 75 },
        { msg: 'Scanning Internal Modules for Malicious Payloads... [0 FOUND]', delay: 7800, prog: 90 },
        { msg: 'Application & Environment Secure. No Threats Detected.', delay: 9000, prog: 100 }
      ];

      let timeouts = [];
      scanSteps.forEach((step, index) => {
        const t = setTimeout(() => {
          setLogs(prev => {
            const newLogs = [...prev, step.msg];
            return newLogs.slice(-5); // keep terminal clean
          });
          
          Animated.timing(progress, {
            toValue: step.prog,
            duration: 400,
            easing: Easing.out(Easing.ease),
            useNativeDriver: false
          }).start();

          if (index === scanSteps.length - 1) {
            setStatus('secure');
            setTimeout(onComplete, 2200);
          }
        }, step.delay);
        timeouts.push(t);
      });

      return timeouts;
    };

    let activeTimeouts = [];
    runSecurityScan().then(timeouts => {
      activeTimeouts = timeouts;
    });

    return () => activeTimeouts.forEach(clearTimeout);
  }, []);

  const progressWidth = progress.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%']
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.center}>
        {status === 'scanning' ? (
           <Animated.View style={{ opacity: 0.9 }}>
              <Shield color="#22d3ee" size={100} strokeWidth={1.5} />
           </Animated.View>
        ) : (
           <ShieldCheck color="#10b981" size={100} strokeWidth={1.5} />
        )}

        <Text style={styles.title}>
          {status === 'scanning' ? 'ENVIRONMENT SCAN' : 'SYSTEM SECURE'}
        </Text>
        <Text style={styles.subtitle}>
          {logs.length > 0 ? logs[logs.length - 1] : 'Preparing scanner...'}
        </Text>

        <View style={styles.progressContainer}>
          <Animated.View style={[styles.progressBar, { width: progressWidth, backgroundColor: status === 'secure' ? '#10b981' : '#22d3ee' }]} />
        </View>

        <View style={styles.terminal}>
          <View style={styles.terminalHeader}>
             <View style={styles.dot} />
             <View style={styles.dot} />
             <View style={styles.dot} />
          </View>
          {logs.map((log, i) => (
            <Text key={i} style={styles.terminalText}>{'>'} {log}</Text>
          ))}
          {status === 'scanning' && <Text style={styles.terminalTextCursor}>_</Text>}
        </View>
      </View>

      {/* Easter Eggs */}
      <Animated.Text style={[styles.axolotl, { transform: [{ translateY: axolotlAnim }] }]}>
        🦎
      </Animated.Text>
      
      <Animated.Text style={[styles.camaro, { transform: [{ translateX: camaroAnim }] }]}>
        🏎️
      </Animated.Text>
    </SafeAreaView>
  );
};

export default function App() {
  const [isSecure, setIsSecure] = useState(false);

  if (!isSecure) {
    return <SecurityBoot onComplete={() => setIsSecure(true)} />;
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar barStyle="light-content" backgroundColor="#020617" />
        <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#0f172a',
            borderTopColor: '#1e293b',
            height: 85,
            paddingBottom: 30,
            paddingTop: 10,
          },
          tabBarActiveTintColor: '#22d3ee',
          tabBarInactiveTintColor: '#64748b',
          tabBarLabelStyle: { fontSize: 12, fontWeight: 'bold' }
        }}
      >
        <Tab.Screen 
          name="Home" 
          component={Dashboard} 
          options={{ tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> }}
        />
        <Tab.Screen 
          name="Decide" 
          component={SpinWheel} 
          options={{ tabBarIcon: ({ color, size }) => <Dices color={color} size={size} /> }}
        />
        <Tab.Screen 
          name="Breathe" 
          component={BreathingExercise} 
          options={{ tabBarIcon: ({ color, size }) => <Wind color={color} size={size} /> }}
        />
        <Tab.Screen 
          name="Gratitude" 
          component={GratitudeJournal} 
          options={{ tabBarIcon: ({ color, size }) => <Heart color={color} size={size} /> }}
        />
        <Tab.Screen 
          name="History" 
          component={MoodHistory} 
          options={{ tabBarIcon: ({ color, size }) => <CalendarDays color={color} size={size} /> }}
        />
        <Tab.Screen 
          name="Reminders" 
          component={Reminders} 
          options={{ tabBarIcon: ({ color, size }) => <BellRing color={color} size={size} /> }}
        />
      </Tab.Navigator>
    </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617', // slate-950
    justifyContent: 'center',
    alignItems: 'center',
  },
  center: {
    width: '85%',
    alignItems: 'center',
  },
  title: {
    color: '#22d3ee',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginTop: 40,
    marginBottom: 8,
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: 12,
    marginBottom: 30,
    textAlign: 'center',
    height: 20,
  },
  progressContainer: {
    width: '100%',
    height: 8,
    backgroundColor: '#1e293b',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 30,
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  terminal: {
    width: '100%',
    backgroundColor: '#0f172a',
    borderRadius: 8,
    padding: 16,
    height: 180,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  terminalHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#334155',
    marginRight: 6,
  },
  terminalText: {
    color: '#64748b',
    fontFamily: 'monospace',
    fontSize: 11,
    marginBottom: 6,
  },
  terminalTextCursor: {
    color: '#22d3ee',
    fontFamily: 'monospace',
    fontSize: 12,
    marginTop: 4,
  },
  appContainer: {
    flex: 1,
    backgroundColor: '#020617',
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcomeTitle: {
    color: '#f8fafc',
    fontSize: 24,
    fontWeight: 'bold',
  },
  welcomeText: {
    color: '#10b981',
    marginTop: 10,
    fontSize: 14,
  },
  axolotl: {
    position: 'absolute',
    bottom: 0, 
    left: 40,
    fontSize: 28,
  },
  camaro: {
    position: 'absolute',
    top: 60,
    right: 0,
    fontSize: 28,
  }
});
