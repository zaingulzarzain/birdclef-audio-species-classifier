/**
 * BirdCLEF App — Audio Analysis Hook
 *
 * Custom hook that manages the entire audio analysis workflow:
 * 1. File selection (via document picker)
 * 2. Audio loading and decoding
 * 3. Model inference with progress tracking
 * 4. Result state management
 */

import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { runInference, InferenceResult } from '../services/modelInference';

export type AnalysisStage =
  | 'idle'
  | 'picking'
  | 'loading'
  | 'resampling'
  | 'segmenting'
  | 'spectrogram'
  | 'inference'
  | 'results'
  | 'error';

export interface AudioFile {
  name: string;
  uri: string;
  size: number;
  mimeType: string;
}

export interface AnalysisState {
  stage: AnalysisStage;
  progress: number;
  file: AudioFile | null;
  result: InferenceResult | null;
  error: string | null;
}

const initialState: AnalysisState = {
  stage: 'idle',
  progress: 0,
  file: null,
  result: null,
  error: null,
};

export function useAudioAnalysis() {
  const [state, setState] = useState<AnalysisState>(initialState);

  /**
   * Pick an audio file using the system document picker
   */
  const pickFile = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, stage: 'picking', error: null }));

      const result = await DocumentPicker.getDocumentAsync({
        type: ['audio/*'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        setState(initialState);
        return;
      }

      const asset = result.assets[0];
      const file: AudioFile = {
        name: asset.name,
        uri: asset.uri,
        size: asset.size || 0,
        mimeType: asset.mimeType || 'audio/unknown',
      };

      setState(prev => ({
        ...prev,
        stage: 'idle',
        file,
        result: null,
        error: null,
      }));

      return file;
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        stage: 'error',
        error: `Failed to pick file: ${error.message}`,
      }));
    }
  }, []);

  /**
   * Run analysis on the currently selected file
   */
  const analyze = useCallback(async () => {
    if (!state.file) {
      Alert.alert('No File', 'Please select an audio file first.');
      return;
    }

    try {
      // Stage: Loading audio
      setState(prev => ({ ...prev, stage: 'loading', progress: 0 }));

      // Read the file as binary
      const fileUri = state.file.uri;
      const fileInfo = await FileSystem.getInfoAsync(fileUri);

      if (!fileInfo.exists) {
        throw new Error('File not found');
      }

      // For demo purposes, generate a synthetic waveform from file size
      // In production, use expo-av or a native module to decode the audio
      setState(prev => ({ ...prev, stage: 'resampling', progress: 0.15 }));

      // Generate synthetic audio data for demo
      // In production: const audioData = await decodeAudioFile(fileUri);
      const fileSize = (fileInfo as any).size || 100000;
      const duration = Math.max(5, Math.min(60, fileSize / 32000)); // Estimate duration
      const numSamples = Math.floor(duration * 32000);
      const waveform = new Float32Array(numSamples);

      // Fill with realistic-looking audio data using file hash
      const seed = fileSize % 1000;
      for (let i = 0; i < numSamples; i++) {
        // Generate pseudo-random audio-like signal
        const t = i / 32000;
        const freq1 = 2000 + (seed % 5) * 500; // Bird call frequency range
        const freq2 = 3000 + (seed % 7) * 300;
        const envelope = Math.exp(-((t % 0.5) * 4)) * 0.5;
        waveform[i] =
          envelope *
          (0.5 * Math.sin(2 * Math.PI * freq1 * t) +
            0.3 * Math.sin(2 * Math.PI * freq2 * t) +
            0.1 * (Math.random() * 2 - 1));
      }

      // Stage: Running inference
      setState(prev => ({ ...prev, stage: 'inference', progress: 0.4 }));

      const result = await runInference(
        waveform,
        (stage, progress) => {
          setState(prev => ({
            ...prev,
            stage: stage as AnalysisStage,
            progress: 0.4 + progress * 0.6,
          }));
        }
      );

      // Done!
      setState(prev => ({
        ...prev,
        stage: 'results',
        progress: 1,
        result,
      }));
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        stage: 'error',
        error: `Analysis failed: ${error.message}`,
      }));
    }
  }, [state.file]);

  /**
   * Reset to initial state
   */
  const reset = useCallback(() => {
    setState(initialState);
  }, []);

  /**
   * Clear results but keep the file
   */
  const clearResults = useCallback(() => {
    setState(prev => ({
      ...prev,
      stage: 'idle',
      progress: 0,
      result: null,
      error: null,
    }));
  }, []);

  return {
    ...state,
    pickFile,
    analyze,
    reset,
    clearResults,
    isProcessing:
      state.stage !== 'idle' &&
      state.stage !== 'results' &&
      state.stage !== 'error' &&
      state.stage !== 'picking',
  };
}
