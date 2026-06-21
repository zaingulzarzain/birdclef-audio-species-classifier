/**
 * BirdCLEF App — Model & Audio Configuration
 * Must match the training pipeline parameters exactly.
 */

export const ModelConfig = {
  // Audio parameters (match CFG from training notebook)
  SR: 32000,                // Sample rate in Hz
  SEGMENT_SECS: 5,          // Segment duration in seconds
  N_FFT: 1024,              // FFT window size
  HOP_LENGTH: 320,          // Hop length in samples
  N_MELS: 64,               // Number of mel bands
  FMIN: 20,                 // Minimum frequency (Hz)
  FMAX: 16000,              // Maximum frequency (Hz)
  POWER: 2.0,               // Power for mel spectrogram
  TOP_DB: 80.0,             // Top decibel for amplitude to DB

  // Derived
  SEGMENT_SAMPLES: 32000 * 5,  // = 160,000
  TIME_FRAMES: Math.floor((32000 * 5) / 320) + 1,  // = 501

  // Model
  NUM_CLASSES: 182,          // Number of bird species
  NUM_FOLDS: 3,              // Number of fold models

  // Inference
  DEFAULT_THRESHOLD: 0.5,    // Default confidence threshold
  NO_BIRD_THRESHOLD: 0.15,   // Below this = "no bird detected"
  TOP_K_RESULTS: 10,         // Max species to show in results

  // Model file names
  MODEL_FILES: [
    'model_fold0.onnx',
    'model_fold1.onnx',
    'model_fold2.onnx',
  ],

  THRESHOLDS_FILE: 'thresholds.json',
  SPECIES_FILE: 'species_labels.json',
} as const;

/**
 * Processing stages for the loading overlay
 */
export const ProcessingStages = [
  { key: 'loading', label: 'Loading audio file...', icon: '📂' },
  { key: 'resampling', label: 'Resampling to 32kHz...', icon: '🔄' },
  { key: 'segmenting', label: 'Splitting into 5s segments...', icon: '✂️' },
  { key: 'spectrogram', label: 'Computing mel spectrogram...', icon: '📊' },
  { key: 'inference', label: 'Running AI model...', icon: '🧠' },
  { key: 'results', label: 'Analyzing predictions...', icon: '🐦' },
] as const;
