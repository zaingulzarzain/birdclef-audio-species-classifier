# BirdCLEF Audio Bird Species Classifier

A mixed machine learning and Expo mobile/web app project for identifying bird species from audio recordings.

## Project overview

- `BirdCLEF/` contains the Expo app, UI components, and audio inference code.
- Root files include ML artifacts, model checkpoints, analysis notebooks, and evaluation outputs.
- The app is designed to load audio, detect bird sound events, and show species predictions with confidence.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the Expo app:
   ```bash
   npx expo start
   ```

## Notes

- Large ML model artifacts (`*.pt`, `*.npy`, `*.db`) are excluded from Git by `.gitignore`.
- Add a GitHub remote after repository creation to push this commit.
