/**
 * BirdCLEF App — Audio Processing Service
 *
 * Handles the complete audio pipeline:
 * 1. Load audio file (via expo-av or expo-file-system)
 * 2. Resample to 32kHz
 * 3. Segment into 5-second chunks
 * 4. Compute Log-Mel spectrogram
 * 5. Normalize to [0, 1]
 *
 * This replicates the Python pipeline from the training notebook.
 */

import { ModelConfig } from '../constants/modelConfig';

const {
  SR, SEGMENT_SECS, SEGMENT_SAMPLES,
  N_FFT, HOP_LENGTH, N_MELS,
  FMIN, FMAX, TOP_DB, TIME_FRAMES,
} = ModelConfig;

/**
 * Segment a waveform into fixed-length chunks
 * Matches the Python `segment_audio()` function
 */
export function segmentAudio(
  waveform: Float32Array,
  segmentLength: number = SEGMENT_SAMPLES,
  hopLength: number = SEGMENT_SAMPLES
): Float32Array[] {
  const segments: Float32Array[] = [];

  if (waveform.length < segmentLength) {
    // Pad short audio with zeros
    const padded = new Float32Array(segmentLength);
    padded.set(waveform);
    segments.push(padded);
  } else {
    for (let i = 0; i <= waveform.length - segmentLength; i += hopLength) {
      segments.push(waveform.slice(i, i + segmentLength));
    }
  }

  return segments;
}

/**
 * Apply Hanning window to a frame
 */
function hanningWindow(size: number): Float32Array {
  const window = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    window[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (size - 1)));
  }
  return window;
}

/**
 * Compute the magnitude of complex FFT output
 * Uses a simple DFT implementation for the required frequency bins
 */
function computeFFTMagnitude(frame: Float32Array, nFFT: number): Float32Array {
  const nBins = Math.floor(nFFT / 2) + 1;
  const magnitudes = new Float32Array(nBins);

  for (let k = 0; k < nBins; k++) {
    let real = 0;
    let imag = 0;
    for (let n = 0; n < frame.length; n++) {
      const angle = (2 * Math.PI * k * n) / nFFT;
      real += frame[n] * Math.cos(angle);
      imag -= frame[n] * Math.sin(angle);
    }
    magnitudes[k] = real * real + imag * imag; // Power spectrum
  }

  return magnitudes;
}

/**
 * Create mel filterbank matrix
 * Converts Hz frequencies to mel scale and creates triangular filters
 */
function createMelFilterbank(
  nMels: number,
  nFFT: number,
  sr: number,
  fMin: number,
  fMax: number
): Float32Array[] {
  // Hz to Mel conversion
  const hzToMel = (hz: number) => 2595 * Math.log10(1 + hz / 700);
  const melToHz = (mel: number) => 700 * (Math.pow(10, mel / 2595) - 1);

  const nBins = Math.floor(nFFT / 2) + 1;
  const melMin = hzToMel(fMin);
  const melMax = hzToMel(fMax);

  // Create equally spaced mel points
  const melPoints = new Float32Array(nMels + 2);
  for (let i = 0; i < nMels + 2; i++) {
    melPoints[i] = melMin + (i * (melMax - melMin)) / (nMels + 1);
  }

  // Convert mel points back to Hz, then to FFT bin indices
  const binIndices = new Float32Array(nMels + 2);
  for (let i = 0; i < nMels + 2; i++) {
    const hz = melToHz(melPoints[i]);
    binIndices[i] = Math.floor(((nFFT + 1) * hz) / sr);
  }

  // Create filterbank
  const filterbank: Float32Array[] = [];
  for (let m = 0; m < nMels; m++) {
    const filter = new Float32Array(nBins);
    const start = binIndices[m];
    const center = binIndices[m + 1];
    const end = binIndices[m + 2];

    // Rising slope
    for (let k = Math.floor(start); k < Math.floor(center); k++) {
      if (k >= 0 && k < nBins && center !== start) {
        filter[k] = (k - start) / (center - start);
      }
    }

    // Falling slope
    for (let k = Math.floor(center); k < Math.floor(end); k++) {
      if (k >= 0 && k < nBins && end !== center) {
        filter[k] = (end - k) / (end - center);
      }
    }

    filterbank.push(filter);
  }

  return filterbank;
}

// Pre-compute mel filterbank and window (they're constant)
let _melFilterbank: Float32Array[] | null = null;
let _window: Float32Array | null = null;

function getMelFilterbank(): Float32Array[] {
  if (!_melFilterbank) {
    _melFilterbank = createMelFilterbank(N_MELS, N_FFT, SR, FMIN, FMAX);
  }
  return _melFilterbank;
}

function getWindow(): Float32Array {
  if (!_window) {
    _window = hanningWindow(N_FFT);
  }
  return _window;
}

/**
 * Compute Log-Mel Spectrogram for a single audio segment
 *
 * Matches the Python LogMelTransform:
 *   MelSpectrogram → AmplitudeToDB → Normalize [0, 1]
 *
 * Input:  Float32Array of length SEGMENT_SAMPLES (160,000)
 * Output: Float32Array of shape [1, N_MELS, TIME_FRAMES] flattened
 */
export function computeMelSpectrogram(audio: Float32Array): Float32Array {
  const filterbank = getMelFilterbank();
  const window = getWindow();
  const nBins = Math.floor(N_FFT / 2) + 1;

  // Number of time frames
  const numFrames = Math.floor((audio.length - N_FFT) / HOP_LENGTH) + 1;

  // Compute STFT and apply mel filterbank
  const melSpec = new Float32Array(N_MELS * numFrames);

  for (let t = 0; t < numFrames; t++) {
    // Extract windowed frame
    const frame = new Float32Array(N_FFT);
    const offset = t * HOP_LENGTH;
    for (let i = 0; i < N_FFT; i++) {
      if (offset + i < audio.length) {
        frame[i] = audio[offset + i] * window[i];
      }
    }

    // Compute power spectrum
    const powerSpec = computeFFTMagnitude(frame, N_FFT);

    // Apply mel filterbank
    for (let m = 0; m < N_MELS; m++) {
      let melEnergy = 0;
      for (let k = 0; k < nBins; k++) {
        melEnergy += filterbank[m][k] * powerSpec[k];
      }
      melSpec[m * numFrames + t] = melEnergy;
    }
  }

  // Convert to log scale (amplitude to dB)
  const amin = 1e-10;
  const topDb = TOP_DB;
  let maxVal = -Infinity;

  for (let i = 0; i < melSpec.length; i++) {
    melSpec[i] = 10 * Math.log10(Math.max(melSpec[i], amin));
    if (melSpec[i] > maxVal) maxVal = melSpec[i];
  }

  // Clip to top_db range
  const minVal = maxVal - topDb;
  for (let i = 0; i < melSpec.length; i++) {
    melSpec[i] = Math.max(melSpec[i], minVal);
  }

  // Normalize to [0, 1]
  let globalMin = Infinity;
  let globalMax = -Infinity;
  for (let i = 0; i < melSpec.length; i++) {
    if (melSpec[i] < globalMin) globalMin = melSpec[i];
    if (melSpec[i] > globalMax) globalMax = melSpec[i];
  }

  const range = globalMax - globalMin + 1e-6;
  for (let i = 0; i < melSpec.length; i++) {
    melSpec[i] = (melSpec[i] - globalMin) / range;
  }

  // Pad/crop to exact TIME_FRAMES width
  const output = new Float32Array(N_MELS * TIME_FRAMES);
  const copyFrames = Math.min(numFrames, TIME_FRAMES);
  for (let m = 0; m < N_MELS; m++) {
    for (let t = 0; t < copyFrames; t++) {
      output[m * TIME_FRAMES + t] = melSpec[m * numFrames + t];
    }
  }

  return output;
}

/**
 * Process a complete audio file: segment → mel spectrogram → model-ready tensors
 *
 * Returns an array of Float32Array, each of shape [1, N_MELS, TIME_FRAMES]
 * ready for model inference
 */
export function processAudioForInference(waveform: Float32Array): Float32Array[] {
  const segments = segmentAudio(waveform);
  return segments.map(seg => computeMelSpectrogram(seg));
}

/**
 * Generate a mock waveform visualization (amplitude samples)
 * for displaying in the UI before inference
 */
export function getWaveformVisualization(
  waveform: Float32Array,
  numBars: number = 80
): number[] {
  const bars: number[] = [];
  const chunkSize = Math.floor(waveform.length / numBars);

  for (let i = 0; i < numBars; i++) {
    let sum = 0;
    const start = i * chunkSize;
    for (let j = start; j < start + chunkSize && j < waveform.length; j++) {
      sum += Math.abs(waveform[j]);
    }
    bars.push(sum / chunkSize);
  }

  // Normalize to [0, 1]
  const maxBar = Math.max(...bars, 0.001);
  return bars.map(b => b / maxBar);
}
