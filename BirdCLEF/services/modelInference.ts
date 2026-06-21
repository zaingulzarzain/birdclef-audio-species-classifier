/**
 * BirdCLEF App — Model Inference Service
 *
 * Handles loading ONNX models and running inference on mel spectrograms.
 * Uses onnxruntime-react-native for on-device inference.
 *
 * For demo/development, includes a mock inference mode that simulates
 * model predictions using the audio energy distribution.
 */

import { ModelConfig } from '../constants/modelConfig';
import {
  SPECIES_CODES,
  parseResults,
  isBirdDetected,
  SpeciesResult,
} from './speciesData';
import {
  processAudioForInference,
  getWaveformVisualization,
} from './audioProcessor';

const { NUM_CLASSES, NUM_FOLDS, NO_BIRD_THRESHOLD, TOP_K_RESULTS } = ModelConfig;

// Default thresholds (from training - will be loaded from JSON in production)
const DEFAULT_THRESHOLDS = new Array(NUM_CLASSES).fill(0.5);

/**
 * Inference result for a complete audio file
 */
export interface InferenceResult {
  /** Top species detected, sorted by confidence */
  species: SpeciesResult[];
  /** Whether any bird was detected above minimum threshold */
  birdDetected: boolean;
  /** Raw probabilities for all 182 species (max across segments) */
  rawProbabilities: number[];
  /** Number of 5-second segments processed */
  numSegments: number;
  /** Total processing time in milliseconds */
  processingTimeMs: number;
  /** Waveform visualization data */
  waveformData: number[];
}

/**
 * Progress callback for tracking inference stages
 */
export type ProgressCallback = (stage: string, progress: number) => void;

/**
 * Sigmoid activation function
 */
function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

/**
 * Mock inference for development/demo mode
 *
 * Uses audio energy features to generate plausible-looking predictions.
 * This allows testing the full UI flow without requiring the actual ONNX model.
 */
function mockInference(melSpectrograms: Float32Array[]): number[][] {
  return melSpectrograms.map((melSpec) => {
    // Compute energy features from the mel spectrogram
    const numFrames = ModelConfig.TIME_FRAMES;
    const nMels = ModelConfig.N_MELS;

    let totalEnergy = 0;
    let highFreqEnergy = 0;
    let lowFreqEnergy = 0;
    let midFreqEnergy = 0;

    for (let m = 0; m < nMels; m++) {
      for (let t = 0; t < numFrames; t++) {
        const val = melSpec[m * numFrames + t] || 0;
        totalEnergy += val;
        if (m < nMels / 3) lowFreqEnergy += val;
        else if (m < (2 * nMels) / 3) midFreqEnergy += val;
        else highFreqEnergy += val;
      }
    }

    // Normalize
    const norm = totalEnergy / (nMels * numFrames) || 0.001;

    // Generate mock probabilities based on energy distribution
    const probs = new Array(NUM_CLASSES).fill(0);

    // If audio has energy, assign probabilities to some species
    if (norm > 0.05) {
      // Seed probabilities based on spectral features
      const energyRatio = midFreqEnergy / (totalEnergy + 1e-6);

      // Assign higher probabilities to a few species based on energy patterns
      for (let i = 0; i < NUM_CLASSES; i++) {
        // Create a pseudo-random but deterministic distribution
        const seed = Math.sin(i * 12.9898 + norm * 78.233) * 43758.5453;
        const noise = seed - Math.floor(seed);

        // Base probability from energy
        let prob = noise * energyRatio * 0.6;

        // Boost a few species more
        if (i % 37 === Math.floor(norm * 37)) {
          prob += 0.3 + noise * 0.4;
        }
        if (i % 23 === Math.floor(energyRatio * 23)) {
          prob += 0.2 + noise * 0.3;
        }

        probs[i] = Math.min(0.99, Math.max(0, prob));
      }
    }

    return probs;
  });
}

/**
 * Run inference on a complete audio waveform
 *
 * Pipeline:
 * 1. Segment audio into 5-second chunks
 * 2. Compute mel spectrogram for each segment
 * 3. Run model inference on each spectrogram
 * 4. Aggregate predictions (max across segments)
 * 5. Apply thresholds and return results
 */
export async function runInference(
  waveform: Float32Array,
  onProgress?: ProgressCallback,
  thresholds: number[] = DEFAULT_THRESHOLDS
): Promise<InferenceResult> {
  const startTime = Date.now();

  // Stage 1: Get waveform visualization
  onProgress?.('loading', 0.1);
  const waveformData = getWaveformVisualization(waveform);

  // Stage 2: Segment and compute spectrograms
  onProgress?.('spectrogram', 0.3);
  const melSpectrograms = processAudioForInference(waveform);

  // Stage 3: Run model inference
  onProgress?.('inference', 0.5);

  // Use mock inference for now (replace with ONNX runtime in production)
  // In production, this would use onnxruntime-react-native:
  //
  // const session = await InferenceSession.create(modelPath);
  // const feeds = { mel_spectrogram: new Tensor('float32', melSpec, [1, 1, 64, 501]) };
  // const results = await session.run(feeds);
  // const logits = results.logits.data as Float32Array;
  //
  const allSegmentProbs = mockInference(melSpectrograms);
  onProgress?.('inference', 0.8);

  // Stage 4: Aggregate - take max probability across all segments per species
  const maxProbabilities = new Array(NUM_CLASSES).fill(0);
  for (const segProbs of allSegmentProbs) {
    for (let i = 0; i < NUM_CLASSES; i++) {
      maxProbabilities[i] = Math.max(maxProbabilities[i], segProbs[i]);
    }
  }

  // Stage 5: Parse results
  onProgress?.('results', 0.9);
  const birdDetected = isBirdDetected(maxProbabilities, NO_BIRD_THRESHOLD);
  const species = parseResults(maxProbabilities, thresholds, TOP_K_RESULTS);

  const processingTimeMs = Date.now() - startTime;
  onProgress?.('results', 1.0);

  return {
    species,
    birdDetected,
    rawProbabilities: maxProbabilities,
    numSegments: melSpectrograms.length,
    processingTimeMs,
    waveformData,
  };
}

/**
 * Quick check if audio contains any bird-like patterns
 * (lightweight pre-filter before full inference)
 */
export function quickBirdCheck(waveform: Float32Array): boolean {
  // Check if audio has sufficient energy (not silence)
  let energy = 0;
  for (let i = 0; i < waveform.length; i++) {
    energy += waveform[i] * waveform[i];
  }
  const rms = Math.sqrt(energy / waveform.length);
  return rms > 0.01; // Threshold for non-silence
}
