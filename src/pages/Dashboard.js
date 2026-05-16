// NativeMobileApp/src/pages/Dashboard.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, Pressable, Linking } from 'react-native';
import { Sun, CloudRain, Zap, Cloud, Moon, Star, Flame, Heart, Sparkles, Music, BookOpen } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MOODS = [
  { id: "happy", label: "Happy", icon: Sun, color: "#FBBF24", bg: "#FFFBEB" },
  { id: "sad", label: "Sad", icon: CloudRain, color: "#64748B", bg: "#F8FAFC" },
  { id: "anxious", label: "Anxious", icon: Zap, color: "#F59E0B", bg: "#FFFDEB" },
  { id: "stressed", label: "Stressed", icon: Cloud, color: "#EF4444", bg: "#FEF2F2" },
  { id: "calm", label: "Calm", icon: Star, color: "#10B981", bg: "#ECFDF5" },
  { id: "loved", label: "Loved", icon: Heart, color: "#E11D48", bg: "#FFF1F2" },
];

const LOCAL_PEP_TALKS = {
  sad: "It's okay to feel down right now. Storms don't last forever. Take a deep breath.",
  anxious: "Your track record for surviving anxious moments is 100%. You are safe right here.",
  stressed: "You are carrying a lot, but you don't have to carry it all at once.",
  happy: "So glad you're feeling good! Hold onto this feeling. You deserve this joy.",
  calm: "Peace looks so good on you. Enjoy the stillness.",
  loved: "You are surrounded by people who care. You are absolutely enough."
};

const LOCAL_MUSIC = {
  happy: [
    { title: "Walking On Sunshine", artist: "Katrina and the Waves", url: "https://open.spotify.com/search/Katrina%20and%20the%20Waves%20Walking%20On%20Sunshine" },
    { title: "Can't Stop the Feeling!", artist: "Justin Timberlake", url: "https://open.spotify.com/search/Justin%20Timberlake%20Can't%20Stop%20the%20Feeling!" },
    { title: "Happy", artist: "Pharrell Williams", url: "https://open.spotify.com/search/Pharrell%20Williams%20Happy" },
    { title: "Dog Days Are Over", artist: "Florence + The Machine", url: "https://open.spotify.com/search/Florence%20%2B%20The%20Machine%20Dog%20Days%20Are%20Over" }
  ],
  sad: [
    { title: "Someone Like You", artist: "Adele", url: "https://open.spotify.com/search/Adele%20Someone%20Like%20You" },
    { title: "Fix You", artist: "Coldplay", url: "https://open.spotify.com/search/Coldplay%20Fix%20You" },
    { title: "driver's license", artist: "Olivia Rodrigo", url: "https://open.spotify.com/search/Olivia%20Rodrigo%20driver's%20license" },
    { title: "Say Something", artist: "A Great Big World", url: "https://open.spotify.com/search/A%20Great%20Big%20World%20Say%20Something" }
  ],
  anxious: [
    { title: "breathin", artist: "Ariana Grande", url: "https://open.spotify.com/search/Ariana%20Grande%20breathin" },
    { title: "In My Blood", artist: "Shawn Mendes", url: "https://open.spotify.com/search/Shawn%20Mendes%20In%20My%20Blood" },
    { title: "Shake It Out", artist: "Florence + The Machine", url: "https://open.spotify.com/search/Florence%20%2B%20The%20Machine%20Shake%20It%20Out" },
    { title: "Safe and Sound", artist: "Capital Cities", url: "https://open.spotify.com/search/Capital%20Cities%20Safe%20and%20Sound" }
  ],
  stressed: [
    { title: "Under Pressure", artist: "Queen & David Bowie", url: "https://open.spotify.com/search/Queen%20David%20Bowie%20Under%20Pressure" },
    { title: "Unstoppable", artist: "Sia", url: "https://open.spotify.com/search/Sia%20Unstoppable" },
    { title: "Don't Stop Me Now", artist: "Queen", url: "https://open.spotify.com/search/Queen%20Don't%20Stop%20Me%20Now" },
    { title: "Fight Song", artist: "Rachel Platten", url: "https://open.spotify.com/search/Rachel%20Platten%20Fight%20Song" }
  ],
  calm: [
    { title: "Weightless", artist: "Marconi Union", url: "https://open.spotify.com/search/Marconi%20Union%20Weightless" },
    { title: "Banana Pancakes", artist: "Jack Johnson", url: "https://open.spotify.com/search/Jack%20Johnson%20Banana%20Pancakes" },
    { title: "Sunrise", artist: "Norah Jones", url: "https://open.spotify.com/search/Norah%20Jones%20Sunrise" },
    { title: "Holocene", artist: "Bon Iver", url: "https://open.spotify.com/search/Bon%20Iver%20Holocene" }
  ],
  loved: [
    { title: "Make You Feel My Love", artist: "Adele", url: "https://open.spotify.com/search/Adele%20Make%20You%20Feel%20My%20Love" },
    { title: "Thinking Out Loud", artist: "Ed Sheeran", url: "https://open.spotify.com/search/Ed%20Sheeran%20Thinking%20Out%20Loud" },
    { title: "All of Me", artist: "John Legend", url: "https://open.spotify.com/search/John%20Legend%20All%20of%20Me" },
    { title: "At Last", artist: "Etta James", url: "https://open.spotify.com/search/Etta%20James%20At%20Last" }
  ]
};

const RACHEL_QUOTES = [
  "Rachel, pause. Breathe. The world can wait 30 seconds while you remember you're not a machine.",
  "Hey Rach, put the headphones on and drown that noise out for a bit. You don't have to carry everything all the time.",
  "Slow down, bestie. The to-do list will still be there after you take a breath. I love you, go be gentle with yourself.",
  "Rachel check-in: Have you breathed deeply in the last hour? If not, do it right now. I'm waiting.",
  "Headphones on, world off. You deserve that peace, queen.",
  "I'm not lazy, I'm strategically recharging so I can keep being an absolute legend.",
  "Breathe in calm, breathe out the bullshit. Repeat as needed.",
  "Rachel, you're doing enough. Actually, you're doing a lot. Now sit your ass down for five minutes.",
  "The chaos can wait. My peace is priority today.",
  "I'm allowed to slow down. The universe won't explode if I take a moment.",
  "Hey Rach, just a quick best friend reminder: You don't have to be 'on' all the time. Put the headphones in, play that song that makes you feel safe, and just exist for a little while. The weight of the world isn't yours to carry every single second. I got you.",
  "Rachel, when it gets loud in your head — breathe. When it gets loud around you — headphones. You're human, not a superhero on demand. I love you exactly as you are, even (especially) when you're resting.",
  "Bestie check: Have you slowed down today? Even for 10 minutes? You give so much to everyone else — make sure you're pouring some of that love back into yourself. Headphones on, shoulders down, heart open.",
  "Hey Rach, quick pulse check... How's your breathing right now? If it's shallow or you're clenching your jaw, stop what you're doing for 60 seconds, put the headphones on, and just breathe like a normal human. I love you, don't make me come over there.",
  "Rachel, if I see you running around like a headless chicken one more time I'm stealing your phone and forcing you into a mandatory headphone timeout. Breathe, bitch. The world isn't going to end if you slow down for five damn minutes.",
  "Bestie, the chaos will still be there after you take a breath. Put the headphones on, tell everyone to fuck off for a bit, and stop acting like you're the only one holding the universe together. We both know you need this. Love you.",
  "Rachel, bestie I love you but if you don't put those headphones on and stop treating your nervous system like it's optional, I'm gonna personally manifest a random nap attack on you.\nSit. Down. Breathe. The empire will not crumble if you chill for a minute.\nNow be a good girl and go touch some grass... or at least your bed. Love youuu 💅",
  "Rachel, listen up you beautiful stressed-out gremlin...\nI know you're out here grinding like the rent is due on your soul every single day, but you gotta chill the fuck out for five minutes. Your nervous system is screaming and you're just turning the volume up louder.\nPut the headphones on right now, tell the grind to fuck off, and actually breathe before you burn a hole through yourself.\nI love you, now stop being a stubborn asshole and rest. 💅",
  "Rachel, you stubborn, beautiful, self-destructive gremlin that I somehow love...\nYou're out here grinding like your worth depends on how much you can suffer in a single day. Newsflash bestie: it doesn't. Your nervous system is filing for divorce and you're just pretending everything's fine.\nSo put the fucking headphones on, sit your ass down, and breathe like a normal person before I lose my shit.\nI love you too much to watch you do this to yourself. Now rest, or I'm coming over there. 💅"
];

const AXOLOTL_STORIES = [
  { title: "The Tale of the Glimmer-Berry Surprise", text: "Pinky the Brave and Bubbles the Bright found the legendary Glimmer-Berry Bush! These glowing purple berries grow when Journee is thinking of the farm. They sent the biggest one floating in a bubble to Tiny and Mom to remind them they are the bravest!" },
  { title: "The Mystery of the Secret Rainbow Cave", text: "Behind the waterfall lies a cave made of shimmering opal. When Pinky and Bubbles visited, they found the Echo Stone, which turns kind words into glowing butterflies. Every time Journee is brave or helpful, a new crystal or flower blooms inside!" },
  { title: "The Christmas Eve Miracle", text: "On Christmas Eve, the Blue Axolotl sent a giant shimmering bubble full of hugs and love to Arkansas. While the hills were quiet, the Blue Axolotl and the Guardian King watched over the farm, making sure Tiny’s dreams were filled with magic and muffins." },
  { title: "The Saturday Snuggle-Symphony", text: "The weekend after Christmas, Pinky and Bubbles made a soft tinsel nest for a \"Saturday-After\" snuggle. They sent a message that even after the big holiday, the love and hugs stay warm all year long." },
  { title: "The Map of Heart-Shaped Stones", text: "As Journee and Rachel drove to Missouri, they passed over invisible heart-shaped stones that glowed to lead them home. The Guardian King and the axolotls prepared the \"Meeting Meadow\" to welcome them back to where the magic first began." },
  { title: "The Sparkling Pool Prophecy", text: "The Blue Axolotl predicted three magical things about the swimming pool: joyful splashes that make berries sweet, brave dives, and starlit floats to count the Christmas stars with Mom." },
  { title: "The Shield of the Golden Gills", text: "When the world feels too loud or unkind, the Blue Axolotl uses his Golden Shield. He reminds Journee that she is the Axolotl Wrangler—smarter than a library and braver than a knight. Every brave moment plants a new Star-Flower in her magical garden." }
];

export default function Dashboard({ navigation }) {
  const [selectedMood, setSelectedMood] = useState(null);
  const [dailyQuote, setDailyQuote] = useState("");
  const [storyModalVisible, setStoryModalVisible] = useState(false);
  const [activeStory, setActiveStory] = useState(null);

  useEffect(() => {
    setDailyQuote(RACHEL_QUOTES[Math.floor(Math.random() * RACHEL_QUOTES.length)]);
  }, []);

  const logMood = async (mood) => {
    setSelectedMood(mood);
    try {
      const entry = { mood: mood.id, date: new Date().toISOString() };
      const existing = await AsyncStorage.getItem('@mood_history');
      const history = existing ? JSON.parse(existing) : [];
      history.push(entry);
      await AsyncStorage.setItem('@mood_history', JSON.stringify(history));
    } catch (e) {
      console.error(e);
    }
  };

  const openRandomStory = () => {
    const randomStory = AXOLOTL_STORIES[Math.floor(Math.random() * AXOLOTL_STORIES.length)];
    setActiveStory(randomStory);
    setStoryModalVisible(true);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Hello, Lovely</Text>
        <Text style={styles.heroSub}>How are you feeling right now?</Text>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={styles.timeoutBtn} 
          onPress={() => navigation.navigate('Breathe')}
        >
          <Text style={styles.timeoutBtnText}>🚨 TIMEOUT</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.storyBtn} 
          onPress={openRandomStory}
        >
          <Text style={styles.storyBtnText}>🦎 STORY TIME</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.affirmationCard}>
        <Sparkles color="#22d3ee" size={24} style={{ alignSelf: 'center', marginBottom: 10 }} />
        <Text style={styles.affirmationText}>"{dailyQuote}"</Text>
      </View>

      <Text style={styles.sectionTitle}>Select Your Mood</Text>
      <View style={styles.moodGrid}>
        {MOODS.map(mood => (
          <TouchableOpacity
            key={mood.id}
            style={[styles.moodCard, selectedMood?.id === mood.id && { borderColor: mood.color, borderWidth: 2 }]}
            onPress={() => logMood(mood)}
          >
            <mood.icon color={mood.color} size={32} />
            <Text style={styles.moodLabel}>{mood.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {selectedMood && (
        <View style={styles.insightSection}>
          <View style={styles.pepTalkCard}>
            <Heart color="#ec4899" size={20} />
            <Text style={styles.insightTitle}>Your Pep Talk</Text>
            <Text style={styles.insightText}>
              {LOCAL_PEP_TALKS[selectedMood.id] || "You're doing great. Keep going!"}
            </Text>
          </View>

          {LOCAL_MUSIC[selectedMood.id] && (
            <View style={styles.pepTalkCard}>
              <Music color="#22d3ee" size={20} />
              <Text style={styles.insightTitle}>Offline Music Picks</Text>
              {LOCAL_MUSIC[selectedMood.id].map((track, i) => (
                <TouchableOpacity 
                  key={i} 
                  onPress={() => {
                    const query = encodeURIComponent(`${track.artist} ${track.title}`);
                    Linking.openURL(`spotify:search:${query}`).catch(() => {
                      Linking.openURL(`https://open.spotify.com/search/${query}`);
                    });
                  }} 
                  style={{ marginVertical: 6 }}
                >
                  <Text style={styles.insightText}>• {track.title} by {track.artist}</Text>
                  <Text style={{ color: '#3b82f6', fontSize: 12, marginLeft: 10, marginTop: 2 }}>Tap to search in Spotify</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      )}

      {/* Tiny Easter Egg */}
      <Text style={{ textAlign: 'center', opacity: 0.1, marginTop: 40, fontSize: 8 }}>🦎 Vroom vroom 🏎️</Text>
      <View style={{ height: 100 }} />

      <Modal
        animationType="slide"
        transparent={true}
        visible={storyModalVisible}
        onRequestClose={() => setStoryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{activeStory?.title}</Text>
            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalText}>{activeStory?.text}</Text>
            </ScrollView>
            <TouchableOpacity 
              style={styles.closeModalBtn} 
              onPress={() => setStoryModalVisible(false)}
            >
              <Text style={styles.closeModalText}>Close Storybook</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617', padding: 20 },
  hero: { marginTop: 20, marginBottom: 20 },
  heroTitle: { color: '#f8fafc', fontSize: 32, fontWeight: 'bold' },
  heroSub: { color: '#94a3b8', fontSize: 16, marginTop: 5 },
  actionButtons: { flexDirection: 'row', justifyContent: 'space-between', gap: 15, marginBottom: 25 },
  timeoutBtn: { flex: 1, backgroundColor: '#ef4444', paddingVertical: 16, borderRadius: 12, alignItems: 'center', borderWidth: 2, borderColor: '#f87171', shadowColor: '#ef4444', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 10, elevation: 8 },
  timeoutBtnText: { color: '#fff', fontWeight: '900', fontSize: 16, letterSpacing: 1 },
  storyBtn: { flex: 1, backgroundColor: '#3b82f6', paddingVertical: 16, borderRadius: 12, alignItems: 'center', borderWidth: 2, borderColor: '#60a5fa', shadowColor: '#3b82f6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 10, elevation: 8 },
  storyBtnText: { color: '#fff', fontWeight: '900', fontSize: 16, letterSpacing: 1 },
  affirmationCard: { backgroundColor: '#0f172a', borderRadius: 16, padding: 24, borderWidth: 1, borderColor: '#1e293b', marginBottom: 30 },
  affirmationText: { color: '#e2e8f0', fontSize: 16, textAlign: 'center', fontStyle: 'italic', lineHeight: 24 },
  sectionTitle: { color: '#f8fafc', fontSize: 20, fontWeight: '600', marginBottom: 16 },
  moodGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  moodCard: { width: '30%', aspectRatio: 1, backgroundColor: '#0f172a', borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  moodLabel: { color: '#cbd5e1', fontSize: 12, marginTop: 8 },
  insightSection: { marginTop: 20 },
  pepTalkCard: { backgroundColor: '#0f172a', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#1e293b', marginBottom: 16 },
  insightTitle: { color: '#f8fafc', fontSize: 16, fontWeight: '600', marginTop: 8, marginBottom: 8 },
  insightText: { color: '#94a3b8', lineHeight: 22, fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(2, 6, 23, 0.9)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: '#0f172a', borderRadius: 24, padding: 24, width: '100%', maxHeight: '80%', borderWidth: 2, borderColor: '#3b82f6', shadowColor: '#3b82f6', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 20 },
  modalTitle: { color: '#60a5fa', fontSize: 22, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  modalBody: { marginBottom: 20 },
  modalText: { color: '#e2e8f0', fontSize: 18, lineHeight: 28, textAlign: 'center' },
  closeModalBtn: { backgroundColor: '#1e293b', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  closeModalText: { color: '#94a3b8', fontWeight: 'bold', fontSize: 16 }
});
