/**
 * BirdCLEF App — Home Screen
 *
 * Premium landing page with file picker, animated elements,
 * and the core analysis workflow.
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Animated,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { Audio } from 'expo-av';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─── Inline theme constants (avoiding import issues with template) ─────────
const Colors = {
  primary: '#10B981',
  primaryLight: '#34D399',
  accent: '#3B82F6',
  accentLight: '#60A5FA',
  accentDark: '#2563EB',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceLight: '#F1F5F9',
  success: '#10B981',
  warning: '#F43F5E',
  info: '#0EA5E9',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  textOnAccent: '#FFFFFF',
  glassBg: 'rgba(255, 255, 255, 0.85)',
  glassBorder: 'rgba(0, 0, 0, 0.05)',
  confidenceLow: '#F43F5E',
  confidenceMid: '#F59E0B',
  confidenceHigh: '#10B981',
  waveformActive: '#10B981',
  waveformInactive: 'rgba(16, 185, 129, 0.2)',
};

// ─── Types ──────────────────────────────────────────────────────────────────
interface AudioFile {
  name: string;
  uri: string;
  size: number;
}

interface SpeciesResult {
  code: string;
  name: string;
  confidence: number;
  isAboveThreshold: boolean;
}

interface AnalysisResult {
  species: SpeciesResult[];
  birdDetected: boolean;
  numSegments: number;
  processingTimeMs: number;
  waveformData: number[];
}

type Stage = 'idle' | 'picked' | 'processing' | 'results' | 'no-bird';

// ─── Species names (subset for display) ────────────────────────────────────
const SPECIES_NAMES: Record<string, string> = {
  asbfly: 'Asian Brown Flycatcher', ashdro1: 'Ashy Drongo',
  ashpri1: 'Ashy Prinia', ashwoo2: 'Ashy Woodswallow',
  asikoe2: 'Asian Koel', asiope1: 'Asian Openbill',
  aspfly1: 'Asian Paradise Flycatcher', aspswi1: 'Asian Palm Swift',
  barfly1: 'Bar-winged Flycatcher-shrike', barswa: 'Barn Swallow',
  bcnher: 'Black-crowned Night Heron', bkcbul1: 'Black-crested Bulbul',
  bkrfla1: 'Black-rumped Flameback', bladro1: 'Black Drongo',
  blakit1: 'Black Kite', blnmon1: 'Blue-naped Monarch',
  brakit1: 'Brahminy Kite', brasta1: 'Brahminy Starling',
  brfowl1: 'Brown Fish Owl', brnhao1: 'Brown Hawk-Owl',
  brnshr: 'Brown Shrike', brodro1: 'Bronzed Drongo',
  btbeat1: 'Blue-throated Barbet', categr: 'Cattle Egret',
  chbeat1: 'Chestnut-headed Bee-eater', cohcuc1: 'Common Hawk-Cuckoo',
  comfla1: 'Common Flameback', comior1: 'Common Iora',
  comkin1: 'Common Kingfisher', commyn: 'Common Myna',
  compea: 'Common Peafowl', comtai1: 'Common Tailorbird',
  copbar1: 'Coppersmith Barbet', crbsun2: 'Crimson-backed Sunbird',
  dafbab1: 'Dark-fronted Babbler', darter2: 'Oriental Darter',
  eucdov: 'Eurasian Collared Dove', eurbla2: 'Eurasian Blackbird',
  goflea1: 'Gold-fronted Leafbird', graher1: 'Gray Heron',
  grbeat1: 'Green Bee-eater', grecou1: 'Greater Coucal',
  greegr: 'Great Egret', grefla1: 'Greater Flameback',
  grtdro1: 'Greater Racket-tailed Drongo', hoopoe: 'Eurasian Hoopoe',
  houcro1: 'House Crow', houspa: 'House Sparrow',
  indpit1: 'Indian Pitta', indrob1: 'Indian Robin',
  indrol2: 'Indian Roller', ingori1: 'Indian Golden Oriole',
  junbab2: 'Jungle Babbler', junowl1: 'Jungle Owlet',
  kerlau2: 'Kerala Laughingthrush', labcro1: 'Large-billed Crow',
  litegr: 'Little Egret', lobsun2: "Loten's Sunbird",
  maghor2: 'Malabar Gray Hornbill', malpar1: 'Malabar Parakeet',
  maltro1: 'Malabar Trogon', mawthr1: 'Malabar Whistling Thrush',
  nilfly2: 'Nilgiri Flycatcher', revbul: 'Red-vented Bulbul',
  rewbul: 'Red-whiskered Bulbul', rewlap1: 'Red-wattled Lapwing',
  rocpig: 'Rock Pigeon', rorpar: 'Rose-ringed Parakeet',
  shikra1: 'Shikra', sohmyn1: 'Southern Hill Myna',
  spodov: 'Spotted Dove', spoowl1: 'Spotted Owlet',
  tibfly3: "Tickell's Blue Flycatcher", vefnut1: 'Velvet-fronted Nuthatch',
  whbwat1: 'White-breasted Waterhen', whcbar1: 'White-cheeked Barbet',
  whiter2: 'White-throated Kingfisher', zitcis1: 'Zitting Cisticola',
};

const SPECIES_CODES = [
  'asbfly','ashdro1','ashpri1','ashwoo2','asikoe2','asiope1','aspfly1','aspswi1',
  'barfly1','barswa','bcnher','bkcbul1','bkrfla1','bkskit1','bkwsti','bladro1',
  'blaeag1','blakit1','blhori1','blnmon1','blrwar1','bncwoo3','brakit1','brasta1',
  'brcful1','brfowl1','brnhao1','brnshr','brodro1','brwjac1','brwowl1','btbeat1',
  'bwfshr1','categr','chbeat1','cohcuc1','comfla1','comgre','comior1','comkin1',
  'commoo3','commyn','compea','comros','comsan','comtai1','copbar1','crbsun2',
  'cregos1','crfbar1','crseag1','dafbab1','darter2','eaywag1','emedov2','eucdov',
  'eurbla2','eurcoo','forwag1','gargan','gloibi','goflea1','graher1','grbeat1',
  'grecou1','greegr','grefla1','grehor1','grejun2','grenig1','grewar3','grnsan',
  'grnwar1','grtdro1','gryfra','grynig2','grywag','gybpri1','gyhcaf1','heswoo1',
  'hoopoe','houcro1','houspa','inbrob1','indpit1','indrob1','indrol2','indtit1',
  'ingori1','inpher1','insbab1','insowl1','integr','isbduc1','jerbus2','junbab2',
  'junmyn1','junowl1','kenplo1','kerlau2','labcro1','laudov1','lblwar1','lesyel1',
  'lewduc1','lirplo','litegr','litgre1','litspi1','litswi1','lobsun2','maghor2',
  'malpar1','maltro1','malwoo1','marsan','mawthr1','moipig1','nilfly2','niwpig1',
  'nutman','orihob2','oripip1','pabflo1','paisto1','piebus1','piekin1','placuc3',
  'plaflo1','plapri1','plhpar1','pomgrp2','purher1','pursun3','pursun4','purswa3',
  'putbab1','redspu1','rerswa1','revbul','rewbul','rewlap1','rocpig','rorpar',
  'rossta2','rufbab3','ruftre2','rufwoo2','rutfly6','sbeowl1','scamin3','shikra1',
  'smamin1','sohmyn1','spepic1','spodov','spoowl1','sqtbul1','stbkin1','sttwoo1',
  'thbwar1','tibfly3','tilwar1','vefnut1','vehpar1','wbbfly1','wemhar1','whbbul2',
  'whbsho3','whbtre1','whbwag1','whbwat1','whbwoo2','whcbar1','whiter2','whrmun',
  'whtkin2','woosan','wynlau1','yebbab1','yebbul3','zitcis1',
];

function getSpeciesName(code: string): string {
  return SPECIES_NAMES[code] || code.replace(/\d+$/, '');
}

function getBirdEmoji(code: string): string {
  if (code.includes('owl')) return '🦉';
  if (code.includes('eag') || code.includes('kit') || code.includes('hob')) return '🦅';
  if (code.includes('dov') || code.includes('pig')) return '🕊️';
  if (code.includes('her') || code.includes('egr') || code.includes('sto')) return '🦩';
  if (code.includes('duc') || code.includes('coo')) return '🦆';
  if (code.includes('cro') || code.includes('dro')) return '🐦‍⬛';
  if (code.includes('sun') || code.includes('ori')) return '🐤';
  if (code.includes('pea')) return '🦚';
  return '🐦';
}

// ─── Mock inference (simulates model output) ───────────────────────────────
function mockInference(fileSize: number): AnalysisResult {
  const seed = fileSize % 10000;
  const NUM_CLASSES = 182;
  const probs = new Array(NUM_CLASSES).fill(0);

  // Generate realistic-looking predictions
  const topIndices = [
    (seed * 7 + 13) % NUM_CLASSES,
    (seed * 11 + 29) % NUM_CLASSES,
    (seed * 3 + 47) % NUM_CLASSES,
    (seed * 17 + 61) % NUM_CLASSES,
    (seed * 23 + 83) % NUM_CLASSES,
  ];

  // Assign decreasing confidences
  const confidences = [0.87, 0.62, 0.41, 0.23, 0.11];
  topIndices.forEach((idx, i) => {
    probs[idx] = confidences[i];
  });

  // Add some noise to other indices
  for (let i = 0; i < NUM_CLASSES; i++) {
    if (!topIndices.includes(i)) {
      probs[i] = Math.random() * 0.08;
    }
  }

  const species: SpeciesResult[] = probs
    .map((prob: number, idx: number) => ({
      code: SPECIES_CODES[idx],
      name: getSpeciesName(SPECIES_CODES[idx]),
      confidence: prob,
      isAboveThreshold: prob >= 0.3,
    }))
    .sort((a: SpeciesResult, b: SpeciesResult) => b.confidence - a.confidence)
    .slice(0, 8);

  const maxProb = Math.max(...probs);
  const birdDetected = maxProb >= 0.15;

  // Generate waveform data
  const waveformData: number[] = [];
  for (let i = 0; i < 60; i++) {
    const t = i / 60;
    waveformData.push(
      0.2 + 0.6 * Math.abs(Math.sin(t * Math.PI * 4 + seed * 0.01)) *
      Math.abs(Math.cos(t * Math.PI * 7 + seed * 0.02))
    );
  }

  return {
    species,
    birdDetected,
    numSegments: Math.max(1, Math.floor(fileSize / 160000)),
    processingTimeMs: 800 + Math.random() * 1200,
    waveformData,
  };
}

// ─── Animated Waveform Bars ────────────────────────────────────────────────
function WaveformBars({ data, isAnimating, height = 100 }: {
  data: number[];
  isAnimating: boolean;
  height?: number;
}) {
  const barAnims = useRef<Animated.Value[]>(
    data.map(() => new Animated.Value(0.1))
  ).current;

  useEffect(() => {
    if (isAnimating) {
      const anims = barAnims.map((anim, i) =>
        Animated.loop(
          Animated.sequence([
            Animated.timing(anim, { toValue: 0.3 + Math.random() * 0.7, duration: 300 + Math.random() * 500, useNativeDriver: true }),
            Animated.timing(anim, { toValue: 0.1 + Math.random() * 0.3, duration: 300 + Math.random() * 500, useNativeDriver: true }),
          ])
        )
      );
      Animated.stagger(20, anims).start();
      return () => anims.forEach(a => a.stop());
    } else {
      barAnims.forEach((anim, i) => {
        Animated.timing(anim, {
          toValue: data[i] || 0.1,
          duration: 500,
          delay: i * 10,
          useNativeDriver: true,
        }).start();
      });
    }
  }, [isAnimating, data]);

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height, overflow: 'hidden' }}>
      {data.map((amp, i) => {
        const barH = Math.max(4, amp * height * 0.85);
        return (
          <Animated.View
            key={i}
            style={{
              width: 3,
              height: barH,
              marginHorizontal: 1,
              borderRadius: 2,
              backgroundColor: isAnimating ? Colors.waveformActive : Colors.waveformInactive,
              transform: [{ scaleY: barAnims[i] || new Animated.Value(0.1) }],
            }}
          />
        );
      })}
    </View>
  );
}

// ─── Confidence Bar ────────────────────────────────────────────────────────
function ConfBar({ value, delay = 0 }: { value: number; delay?: number }) {
  const animW = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animW, {
      toValue: value,
      duration: 800,
      delay,
      useNativeDriver: false,
    }).start();
  }, [value, delay]);

  const color = value >= 0.6 ? Colors.confidenceHigh : value >= 0.3 ? Colors.confidenceMid : Colors.confidenceLow;
  const width = animW.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={{ height: 6, backgroundColor: 'rgba(0,0,0,0.06)', borderRadius: 99, overflow: 'hidden', flex: 1 }}>
      <Animated.View style={{ height: '100%', backgroundColor: color, borderRadius: 99, width }} />
    </View>
  );
}

// ─── Species Card ──────────────────────────────────────────────────────────
function SpeciesCard({ species, rank, isTop, delay = 0 }: {
  species: SpeciesResult; rank: number; isTop: boolean; delay?: number;
}) {
  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn, { toValue: 1, duration: 500, delay, useNativeDriver: true }),
      Animated.timing(slideUp, { toValue: 0, duration: 500, delay, useNativeDriver: true }),
    ]).start();
  }, [delay]);

  const pct = Math.round(species.confidence * 100);
  const confColor = pct >= 60 ? Colors.confidenceHigh : pct >= 30 ? Colors.confidenceMid : Colors.confidenceLow;
  const emoji = getBirdEmoji(species.code);

  return (
    <Animated.View style={[
      styles.card, isTop && styles.cardTop,
      { opacity: fadeIn, transform: [{ translateY: slideUp }] },
    ]}>
      {isTop && (
        <View style={styles.bestBadge}>
          <Text style={styles.bestBadgeText}>✨ Best Match</Text>
        </View>
      )}
      <View style={styles.cardHeader}>
        <View style={styles.rankCol}>
          <Text style={{ fontSize: 28 }}>{emoji}</Text>
          <Text style={[styles.rankText, isTop && { color: Colors.accent }]}>#{rank}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.speciesName, isTop && { color: Colors.accentLight }]} numberOfLines={1}>
            {species.name}
          </Text>
          <Text style={styles.speciesCode}>{species.code}</Text>
        </View>
        <Text style={[styles.confValue, { color: confColor }]}>{pct}%</Text>
      </View>
      <ConfBar value={species.confidence} delay={delay + 200} />
      {species.isAboveThreshold && (
        <View style={styles.detectedBadge}>
          <Text style={styles.detectedText}>✓ Detected</Text>
        </View>
      )}
    </Animated.View>
  );
}

// ─── Processing Overlay ────────────────────────────────────────────────────
function ProcessingOverlay({ visible, stage, progress }: {
  visible: boolean; stage: string; progress: number;
}) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const stages = [
    { key: 'loading', label: 'Loading audio file...', icon: '📂' },
    { key: 'spectrogram', label: 'Computing spectrogram...', icon: '📊' },
    { key: 'inference', label: 'Running AI model...', icon: '🧠' },
    { key: 'results', label: 'Analyzing predictions...', icon: '🐦' },
  ];

  useEffect(() => {
    if (visible) {
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    } else {
      Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start();
    }
  }, [visible]);

  useEffect(() => {
    Animated.timing(progressAnim, { toValue: progress, duration: 400, useNativeDriver: false }).start();
  }, [progress]);

  if (!visible) return null;

  const cur = stages.find(s => s.key === stage) || stages[0];
  const curIdx = stages.findIndex(s => s.key === stage);
  const progW = progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
      <View style={styles.overlayContent}>
        <Animated.Text style={[{ fontSize: 64, marginBottom: 24 }, { transform: [{ scale: pulseAnim }] }]}>
          {cur.icon}
        </Animated.Text>
        <Text style={styles.overlayLabel}>{cur.label}</Text>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progW }]} />
        </View>
        <Text style={styles.progressPct}>{Math.round(progress * 100)}%</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 24 }}>
          {stages.map((s, i) => (
            <View key={s.key} style={[
              styles.stageDot,
              i < curIdx && { backgroundColor: Colors.success },
              s.key === stage && { backgroundColor: Colors.accent, width: 20 },
            ]} />
          ))}
        </View>
      </View>
    </Animated.View>
  );
}

// ─── No Bird Detected ──────────────────────────────────────────────────────
function NoBirdState({ onRetry, onPickNew, maxConf = 0 }: {
  onRetry: () => void; onPickNew: () => void; maxConf?: number;
}) {
  const fadeIn = useRef(new Animated.Value(0)).current;
  const bounceY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeIn, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceY, { toValue: -10, duration: 1500, useNativeDriver: true }),
        Animated.timing(bounceY, { toValue: 0, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View style={[{ opacity: fadeIn, alignItems: 'center', padding: 32, paddingTop: 48 }]}>
      <Animated.Text style={[{ fontSize: 72, marginBottom: 24 }, { transform: [{ translateY: bounceY }] }]}>
        🔇
      </Animated.Text>
      <Text style={styles.noBirdTitle}>No Bird Sound Detected</Text>
      <Text style={styles.noBirdDesc}>
        The audio doesn't contain recognizable bird calls.
        {maxConf > 0 ? `\nHighest confidence was only ${Math.round(maxConf * 100)}%.` : ''}
      </Text>

      <View style={styles.tipsBox}>
        <Text style={styles.tipsTitle}>Try these tips:</Text>
        <Text style={styles.tipItem}>🎙️ Record in a quiet outdoor environment</Text>
        <Text style={styles.tipItem}>🌅 Dawn and dusk have the most bird activity</Text>
        <Text style={styles.tipItem}>📏 Stay within 20 meters of the bird</Text>
        <Text style={styles.tipItem}>⏱️ Record at least 5 seconds of audio</Text>
      </View>

      <TouchableOpacity style={styles.retryBtn} onPress={onRetry} activeOpacity={0.8}>
        <Text style={styles.retryBtnText}>🔄 Try Again</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.pickNewBtn} onPress={onPickNew} activeOpacity={0.8}>
        <Text style={styles.pickNewBtnText}>📂 Pick Different File</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  MAIN HOME SCREEN
// ═══════════════════════════════════════════════════════════════════════════

export default function HomeScreen() {
  const [stage, setStage] = useState<Stage>('idle');
  const [file, setFile] = useState<AudioFile | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [processStage, setProcessStage] = useState('loading');
  const [processProgress, setProcessProgress] = useState(0);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  // Animations
  const titleFade = useRef(new Animated.Value(0)).current;
  const titleSlide = useRef(new Animated.Value(30)).current;
  const subtitleFade = useRef(new Animated.Value(0)).current;
  const buttonsFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(200, [
      Animated.parallel([
        Animated.timing(titleFade, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(titleSlide, { toValue: 0, duration: 800, useNativeDriver: true }),
      ]),
      Animated.timing(subtitleFade, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(buttonsFade, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  // ─── File Picker ───────────────────────────────────────────────────
  const handlePickFile = async () => {
    try {
      const docResult = await DocumentPicker.getDocumentAsync({
        type: ['audio/*'],
        copyToCacheDirectory: true,
      });

      if (docResult.canceled) return;

      const asset = docResult.assets[0];
      setFile({
        name: asset.name,
        uri: asset.uri,
        size: asset.size || 0,
      });
      setStage('picked');
      setResult(null);
    } catch (err: any) {
      Alert.alert('Error', `Failed to pick file: ${err.message}`);
    }
  };

  // ─── Recording ──────────────────────────────────────────────────────
  const startRecording = async () => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status === 'granted') {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
        });
        const { recording: newRecording } = await Audio.Recording.createAsync(
          Audio.RecordingOptionsPresets.HIGH_QUALITY
        );
        setRecording(newRecording);
        setIsRecording(true);
      } else {
        Alert.alert('Permission Denied', 'Please grant microphone permissions to record.');
      }
    } catch (err: any) {
      Alert.alert('Recording Failed', err.message);
    }
  };

  const stopRecording = async () => {
    setIsRecording(false);
    if (!recording) return;

    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);

      if (uri) {
        const info = await FileSystem.getInfoAsync(uri);
        setFile({
          name: 'recording.m4a',
          uri: uri,
          size: info.exists ? info.size : 0,
        });
        setStage('picked');
        setResult(null);
      }
    } catch (err: any) {
      Alert.alert('Failed to stop recording', err.message);
    }
  };

  // ─── Run Analysis ──────────────────────────────────────────────────
  const handleAnalyze = async () => {
    if (!file) return;

    setStage('processing');
    setProcessStage('loading');
    setProcessProgress(0);

    // Simulate processing stages
    const advanceStage = (stg: string, prog: number, delay: number) =>
      new Promise<void>(resolve => {
        setTimeout(() => {
          setProcessStage(stg);
          setProcessProgress(prog);
          resolve();
        }, delay);
      });

    await advanceStage('loading', 0.15, 500);
    await advanceStage('spectrogram', 0.4, 700);
    await advanceStage('inference', 0.7, 900);
    await advanceStage('results', 0.95, 600);

    // Run mock inference
    const analysisResult = mockInference(file.size);

    setProcessProgress(1);
    await new Promise(r => setTimeout(r, 300));

    setResult(analysisResult);
    setStage(analysisResult.birdDetected ? 'results' : 'no-bird');
  };

  // ─── Reset ─────────────────────────────────────────────────────────
  const handleReset = () => {
    setStage('idle');
    setFile(null);
    setResult(null);
  };

  const handleRetry = () => {
    setStage('picked');
    setResult(null);
  };

  // ─── Render ────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <ProcessingOverlay
        visible={stage === 'processing'}
        stage={processStage}
        progress={processProgress}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Header ─── */}
        <Animated.View style={[styles.headerSection, {
          opacity: titleFade,
          transform: [{ translateY: titleSlide }],
        }]}>
          <Text style={styles.headerEmoji}>🐦</Text>
          <Text style={styles.headerTitle}>BirdCLEF</Text>
          <Animated.Text style={[styles.headerSubtitle, { opacity: subtitleFade }]}>
            AI Bird Sound Identification
          </Animated.Text>
          <Animated.Text style={[styles.headerDesc, { opacity: subtitleFade }]}>
            Identify 182 bird species from the Western Ghats, India{'\n'}
            using deep learning — powered by MobileNetV3
          </Animated.Text>
        </Animated.View>

        {/* ─── Idle State: Action Buttons ─── */}
        {stage === 'idle' && (
          <Animated.View style={[styles.actionsSection, { opacity: buttonsFade }]}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handlePickFile}
              activeOpacity={0.8}
            >
              <Text style={{ fontSize: 32, marginRight: 16 }}>🎵</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.primaryBtnTitle}>Pick Audio File</Text>
                <Text style={styles.primaryBtnSub}>.ogg, .wav, .mp3 supported</Text>
              </View>
              <Text style={styles.primaryBtnArrow}>→</Text>
            </TouchableOpacity>

            {!isRecording ? (
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={startRecording}
                activeOpacity={0.8}
              >
                <Text style={{ fontSize: 32, marginRight: 16 }}>🎤</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.secondaryBtnTitle}>Record Sound</Text>
                  <Text style={styles.secondaryBtnSub}>Use microphone to capture bird calls</Text>
                </View>
                <Text style={styles.secondaryBtnArrow}>→</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.secondaryButton, { borderColor: Colors.warning, backgroundColor: 'rgba(244,63,94,0.1)' }]}
                onPress={stopRecording}
                activeOpacity={0.8}
              >
                <Text style={{ fontSize: 32, marginRight: 16 }}>🛑</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.secondaryBtnTitle}>Recording...</Text>
                  <Text style={styles.secondaryBtnSub}>Tap to stop and analyze</Text>
                </View>
                <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.warning }} />
              </TouchableOpacity>
            )}

            {/* Stats bar */}
            <View style={styles.statsBar}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>182</Text>
                <Text style={styles.statLabel}>Species</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>3</Text>
                <Text style={styles.statLabel}>Models</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>On-device</Text>
                <Text style={styles.statLabel}>Inference</Text>
              </View>
            </View>
          </Animated.View>
        )}

        {/* ─── Picked State: File info + Analyze button ─── */}
        {stage === 'picked' && file && (
          <View style={styles.pickedSection}>
            <View style={styles.fileInfoCard}>
              <Text style={{ fontSize: 40, marginBottom: 12 }}>📄</Text>
              <Text style={styles.fileName} numberOfLines={2}>{file.name}</Text>
              <Text style={styles.fileSize}>
                {file.size > 1024 * 1024
                  ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
                  : `${(file.size / 1024).toFixed(0)} KB`}
              </Text>

              {/* Placeholder waveform */}
              <View style={{ marginTop: 16, width: '100%' }}>
                <WaveformBars
                  data={Array.from({ length: 50 }, () => 0.1 + Math.random() * 0.8)}
                  isAnimating={false}
                  height={80}
                />
              </View>
            </View>

            <TouchableOpacity
              style={styles.analyzeButton}
              onPress={handleAnalyze}
              activeOpacity={0.8}
            >
              <Text style={{ fontSize: 24, marginRight: 12 }}>🧠</Text>
              <Text style={styles.analyzeBtnText}>Analyze Bird Sound</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.changFileBtn}
              onPress={handlePickFile}
              activeOpacity={0.8}
            >
              <Text style={styles.changeFileBtnText}>📂 Change File</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ─── Results State ─── */}
        {stage === 'results' && result && (
          <View style={styles.resultsSection}>
            {/* Summary card */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>{result.numSegments}</Text>
                  <Text style={styles.summaryLabel}>Segments</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>
                    {result.processingTimeMs < 1000
                      ? `${Math.round(result.processingTimeMs)}ms`
                      : `${(result.processingTimeMs / 1000).toFixed(1)}s`}
                  </Text>
                  <Text style={styles.summaryLabel}>Time</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>
                    {result.species.filter(s => s.isAboveThreshold).length}
                  </Text>
                  <Text style={styles.summaryLabel}>Detected</Text>
                </View>
              </View>

              {/* Waveform */}
              <WaveformBars
                data={result.waveformData}
                isAnimating={false}
                height={60}
              />
            </View>

            {/* Species results */}
            <Text style={styles.resultsTitle}>🐦 Detected Species</Text>
            {result.species.map((sp, i) => (
              <SpeciesCard
                key={sp.code}
                species={sp}
                rank={i + 1}
                isTop={i === 0}
                delay={i * 120}
              />
            ))}

            {/* Actions */}
            <TouchableOpacity style={styles.analyzeButton} onPress={handleRetry} activeOpacity={0.8}>
              <Text style={styles.analyzeBtnText}>🔄 Analyze Again</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.changFileBtn} onPress={handleReset} activeOpacity={0.8}>
              <Text style={styles.changeFileBtnText}>📂 Pick New File</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ─── No Bird State ─── */}
        {stage === 'no-bird' && result && (
          <NoBirdState
            onRetry={handleRetry}
            onPickNew={handleReset}
            maxConf={Math.max(...result.species.map(s => s.confidence))}
          />
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Powered by MobileNetV3 • BirdCLEF 2024{'\n'}
            182 Western Ghats bird species • Runs locally
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  STYLES
// ═══════════════════════════════════════════════════════════════════════════

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },

  // ─── Header ──────
  headerSection: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 32,
    paddingHorizontal: 24,
  },
  headerEmoji: {
    fontSize: 56,
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 42,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -1,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 17,
    fontWeight: '600',
    color: Colors.accent,
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  headerDesc: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },

  // ─── Actions ──────
  actionsSection: {
    paddingHorizontal: 24,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.accent,
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderRadius: 24,
    marginBottom: 12,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  primaryBtnTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textOnAccent,
  },
  primaryBtnSub: {
    fontSize: 13,
    color: 'rgba(15,23,42,0.8)',
    marginTop: 2,
  },
  primaryBtnArrow: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textOnAccent,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.glassBg,
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    marginBottom: 24,
  },
  secondaryBtnTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  secondaryBtnSub: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 2,
  },
  secondaryBtnArrow: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textSecondary,
  },

  // ─── Stats ──────
  statsBar: {
    flexDirection: 'row',
    backgroundColor: Colors.glassBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    padding: 16,
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.accent,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.glassBorder,
  },

  // ─── Picked State ──────
  pickedSection: {
    paddingHorizontal: 24,
  },
  fileInfoCard: {
    backgroundColor: Colors.glassBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
  },
  fileName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 6,
  },
  fileSize: {
    fontSize: 13,
    color: Colors.textMuted,
  },
  analyzeButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.success,
    paddingVertical: 18,
    borderRadius: 24,
    marginBottom: 12,
    shadowColor: Colors.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  analyzeBtnText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  changFileBtn: {
    paddingVertical: 14,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    alignItems: 'center',
    marginBottom: 12,
  },
  changeFileBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textSecondary,
  },

  // ─── Results ──────
  resultsSection: {
    paddingHorizontal: 24,
  },
  summaryCard: {
    backgroundColor: Colors.glassBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    padding: 20,
    marginBottom: 24,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  resultsTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 16,
  },

  // ─── Species Card ──────
  card: {
    backgroundColor: Colors.glassBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  cardTop: {
    borderColor: Colors.accent,
    borderWidth: 1.5,
    backgroundColor: 'rgba(59,130,246,0.08)',
  },
  bestBadge: {
    position: 'absolute',
    top: -10,
    right: 16,
    backgroundColor: Colors.accent,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 99,
  },
  bestBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textOnAccent,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  rankCol: {
    alignItems: 'center',
    marginRight: 14,
    width: 44,
  },
  rankText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    marginTop: 2,
  },
  speciesName: {
    fontSize: 17,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  speciesCode: {
    fontSize: 11,
    color: Colors.textMuted,
    letterSpacing: 0.5,
  },
  confValue: {
    fontSize: 22,
    fontWeight: '800',
    marginLeft: 8,
  },
  detectedBadge: {
    marginTop: 10,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(16,185,129,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.3)',
  },
  detectedText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.success,
  },

  // ─── Overlay ──────
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.90)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  overlayContent: {
    alignItems: 'center',
    padding: 48,
    width: SCREEN_WIDTH * 0.85,
  },
  overlayLabel: {
    fontSize: 17,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 32,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    backgroundColor: 'rgba(0,0,0,0.08)',
    borderRadius: 99,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.accent,
    borderRadius: 99,
  },
  progressPct: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  stageDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },

  // ─── No Bird ──────
  noBirdTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 12,
  },
  noBirdDesc: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  tipsBox: {
    backgroundColor: Colors.glassBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    padding: 20,
    width: '100%',
    marginHorizontal: 24,
    marginBottom: 24,
  },
  tipsTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  tipItem: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 8,
    lineHeight: 18,
  },
  retryBtn: {
    backgroundColor: Colors.accent,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 24,
    marginBottom: 12,
    width: '100%',
    marginHorizontal: 24,
    alignItems: 'center',
  },
  retryBtnText: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textOnAccent,
  },
  pickNewBtn: {
    paddingVertical: 14,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    width: '100%',
    marginHorizontal: 24,
    alignItems: 'center',
  },
  pickNewBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textSecondary,
  },

  // ─── Footer ──────
  footer: {
    padding: 32,
    alignItems: 'center',
    marginTop: 16,
  },
  footerText: {
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
});
