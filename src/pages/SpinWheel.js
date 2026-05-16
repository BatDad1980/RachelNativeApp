import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import { Dices } from 'lucide-react-native';
import Svg, { Path, G, Text as SvgText } from 'react-native-svg';

const PRESETS = {
  food: { name: "Eat", color: "#FF6B6B", options: ["Pizza", "Sushi", "Tacos", "Burgers", "Thai", "Chinese", "Salad", "BBQ"] },
  funNight: { name: "Fun Night", color: "#FF0080", options: ["Movie", "Cook", "Stargaze", "Picnic", "Games", "Dance", "Spa", "Drive"] },
  selfcare: { name: "Care", color: "#7000FF", options: ["Face Mask", "Bath", "Meditate", "Journal", "Stretch", "Music", "Walk", "Tea"] },
  superhero: { name: "Hero", color: "#F59E0B", options: ["Spider-Man", "Batman", "Iron Man", "Wonder Woman", "Thor", "Superman", "Flash", "Wolverine"] },
  movie: { name: "Movie", color: "#3B82F6", options: ["Action", "Comedy", "Romance", "Horror", "Sci-Fi", "Drama", "Animation", "Thriller"] }
};

const WHEEL_COLORS = ["#FF6B6B", "#4ECDC4", "#FFE66D", "#95E1D3", "#F38181", "#AA96DA", "#FCBAD3", "#A8D8EA"];

const polarToCartesian = (cx, cy, r, angle) => {
  const rad = (angle - 90) * Math.PI / 180.0;
  return { x: cx + (r * Math.cos(rad)), y: cy + (r * Math.sin(rad)) };
};

const createPiePath = (cx, cy, r, startAngle, endAngle) => {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
};

export default function SpinWheel() {
  const [selectedPreset, setSelectedPreset] = useState("food");
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState(null);
  
  const spinAnim = useRef(new Animated.Value(0)).current;
  const currentRotation = useRef(0);

  const preset = PRESETS[selectedPreset] || PRESETS["food"];
  const options = preset.options;
  const anglePerSlice = 360 / options.length;

  const spinWheel = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setResult(null);

    const extraSpins = 5 + Math.random() * 5; 
    let targetRotation = currentRotation.current + (extraSpins * 360) + (Math.random() * 360);
    
    // Unfair Batman Weighting (60% chance to force Batman)
    if (selectedPreset === 'superhero' && Math.random() < 0.60) {
       let normalized, index;
       const batmanIndex = options.indexOf("Batman");
       do {
         targetRotation = currentRotation.current + (extraSpins * 360) + (Math.random() * 360);
         normalized = targetRotation % 360;
         index = Math.round((360 - normalized) / anglePerSlice) % options.length;
       } while (index !== batmanIndex);
    }
    
    currentRotation.current = targetRotation;

    Animated.timing(spinAnim, {
      toValue: targetRotation,
      duration: 3500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true
    }).start(() => {
      setIsSpinning(false);
      const normalized = targetRotation % 360;
      // Calculate which slice landed under the top pointer
      const index = Math.round((360 - normalized) / anglePerSlice) % options.length;
      setResult(options[index]);
    });
  };

  const spinInterpolate = spinAnim.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg']
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Can't Decide?</Text>
        <Text style={styles.subtitle}>Let the wheel decide for you!</Text>
      </View>

      <View style={styles.presetSelector}>
        {Object.keys(PRESETS).map(key => (
          <TouchableOpacity 
            key={key} 
            style={[styles.presetBtn, selectedPreset === key && {backgroundColor: PRESETS[key].color}]}
            onPress={() => setSelectedPreset(key)}
          >
            <Text style={[styles.presetText, selectedPreset === key && {color: '#fff', fontWeight: 'bold'}]}>
              {PRESETS[key].name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.wheelContainer}>
        <View style={[styles.pointer, {borderTopColor: preset.color}]} />
        
        <Animated.View style={{ transform: [{ rotate: spinInterpolate }] }}>
          <Svg width="280" height="280" viewBox="0 0 280 280">
            <G transform="translate(140, 140)">
              {options.map((opt, i) => {
                // Offset by half a slice so the pointer (0 deg) hits the center of slice 0 when rotation is 0
                const startAngle = (i * anglePerSlice) - (anglePerSlice / 2);
                const endAngle = ((i + 1) * anglePerSlice) - (anglePerSlice / 2);
                
                // Text remains perfectly centered at the mathematical angle
                const textAngle = i * anglePerSlice;
                const textPos = polarToCartesian(0, 0, 85, textAngle);
                
                // Radial text reading from center outwards
                const rotation = textAngle - 90;
                
                return (
                  <G key={i}>
                    <Path 
                      d={createPiePath(0, 0, 140, startAngle, endAngle)} 
                      fill={WHEEL_COLORS[i % WHEEL_COLORS.length]} 
                      stroke={preset.color}
                      strokeWidth="2"
                    />
                    <SvgText
                      x={textPos.x}
                      y={textPos.y}
                      fill="#1e293b"
                      fontSize={opt.length > 10 ? "12" : "14"}
                      fontWeight="bold"
                      textAnchor="middle"
                      alignmentBaseline="middle"
                      transform={`rotate(${rotation}, ${textPos.x}, ${textPos.y})`}
                    >
                      {opt}
                    </SvgText>
                  </G>
                );
              })}
            </G>
          </Svg>
          <View style={[styles.centerCircle, {backgroundColor: preset.color}]}>
            <Dices color="#fff" size={24} />
          </View>
        </Animated.View>
      </View>

      {result ? (
        <View style={[styles.resultBox, { borderColor: preset.color }]}>
          <Text style={styles.resultLabel}>The wheel says...</Text>
          <Text style={[styles.resultText, { color: preset.color }]}>{result}</Text>
        </View>
      ) : (
        <View style={styles.resultBoxEmpty} />
      )}

      <TouchableOpacity 
        style={[styles.spinBtn, { backgroundColor: preset.color }]} 
        onPress={spinWheel}
        disabled={isSpinning}
      >
        <Dices color="#fff" size={24} />
        <Text style={styles.spinBtnText}>{isSpinning ? "SPINNING..." : "SPIN!"}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617', alignItems: 'center' },
  header: { marginTop: 20, alignItems: 'center' },
  title: { color: '#f8fafc', fontSize: 28, fontWeight: 'bold' },
  subtitle: { color: '#94a3b8', marginTop: 5 },
  presetSelector: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginVertical: 20 },
  presetBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#334155', margin: 6 },
  presetText: { color: '#cbd5e1', fontSize: 14 },
  wheelContainer: { width: 300, height: 300, marginTop: 10, alignItems: 'center', justifyContent: 'center' },
  pointer: { position: 'absolute', top: -10, zIndex: 10, width: 0, height: 0, borderLeftWidth: 15, borderRightWidth: 15, borderTopWidth: 25, borderStyle: 'solid', backgroundColor: 'transparent', borderLeftColor: 'transparent', borderRightColor: 'transparent' },
  centerCircle: { position: 'absolute', width: 60, height: 60, borderRadius: 30, top: 110, left: 110, alignItems: 'center', justifyContent: 'center', elevation: 5 },
  resultBox: { marginTop: 20, padding: 15, borderRadius: 16, borderWidth: 1, alignItems: 'center', width: '80%', backgroundColor: '#0f172a' },
  resultBoxEmpty: { marginTop: 20, height: 75 },
  resultLabel: { color: '#94a3b8', fontSize: 12, marginBottom: 4 },
  resultText: { fontSize: 24, fontWeight: 'bold' },
  spinBtn: { flexDirection: 'row', alignItems: 'center', marginTop: 20, paddingHorizontal: 40, paddingVertical: 16, borderRadius: 30 },
  spinBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginLeft: 10 }
});
