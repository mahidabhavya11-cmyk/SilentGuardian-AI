import { VoiceSoundId } from '../types/guardian';

let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioContext) {
    sharedAudioContext = new AudioCtx();
  }
  if (sharedAudioContext.state === 'suspended') {
    void sharedAudioContext.resume();
  }
  return sharedAudioContext;
}

function scheduleTone(
  ctx: AudioContext,
  frequency: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.22
) {
  const startTime = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export function playCountdownTick(secondsLeft: number): boolean {
  const ctx = getAudioContext();
  if (!ctx) return false;
  const freq = secondsLeft <= 2 ? 880 : 660;
  scheduleTone(ctx, freq, 0, 0.14, 'triangle', 0.14);
  return true;
}

export function playEmergencySound(soundId: VoiceSoundId): boolean {
  const ctx = getAudioContext();
  if (!ctx) return false;

  switch (soundId) {
    case 'guardian_pulse': {
      scheduleTone(ctx, 784, 0, 0.22, 'sine', 0.22);
      scheduleTone(ctx, 1046.5, 0.18, 0.28, 'sine', 0.22);
      scheduleTone(ctx, 784, 0.52, 0.22, 'sine', 0.2);
      scheduleTone(ctx, 1046.5, 0.7, 0.34, 'sine', 0.24);
      return true;
    }
    case 'siren_beacon': {
      scheduleTone(ctx, 920, 0, 0.28, 'sawtooth', 0.11);
      scheduleTone(ctx, 640, 0.3, 0.28, 'sawtooth', 0.11);
      scheduleTone(ctx, 920, 0.62, 0.28, 'sawtooth', 0.11);
      scheduleTone(ctx, 640, 0.92, 0.35, 'sawtooth', 0.11);
      return true;
    }
    case 'chime_escalation': {
      scheduleTone(ctx, 587.33, 0, 0.2, 'triangle', 0.22);
      scheduleTone(ctx, 783.99, 0.2, 0.2, 'triangle', 0.24);
      scheduleTone(ctx, 1174.66, 0.4, 0.42, 'triangle', 0.26);
      scheduleTone(ctx, 1174.66, 0.9, 0.35, 'sine', 0.22);
      return true;
    }
    case 'gentle_checkin': {
      scheduleTone(ctx, 523.25, 0, 0.35, 'sine', 0.18);
      scheduleTone(ctx, 659.25, 0.22, 0.45, 'sine', 0.18);
      return true;
    }
    default:
      return false;
  }
}

export interface VoicePlaybackResult {
  soundPlayed: boolean;
  speechSupported: boolean;
  spokenText: string;
}

export function stopVoiceAlert() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function playVoiceAlertPreview(options: {
  soundId: VoiceSoundId;
  senderName: string;
  voiceEnabled: boolean;
  rate?: number;
  customPhrase?: string;
  onSpeechStart?: () => void;
  onSpeechEnd?: () => void;
}): VoicePlaybackResult {
  const {
    soundId,
    senderName,
    voiceEnabled,
    rate = 1,
    customPhrase,
    onSpeechStart,
    onSpeechEnd,
  } = options;

  const cleanName = senderName.trim() || 'Trusted Contact';
  const spokenText = customPhrase || `Emergency alert from ${cleanName}.`;
  const soundPlayed = playEmergencySound(soundId);
  const speechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  if (voiceEnabled && speechSupported) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.rate = Math.min(1.3, Math.max(0.75, rate));
    utterance.pitch = 1.02;
    utterance.volume = 1;

    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang.startsWith('en') && v.localService) ||
      voices.find((v) => v.lang.startsWith('en'));
    if (preferred) {
      utterance.voice = preferred;
    }

    utterance.onstart = () => onSpeechStart?.();
    utterance.onend = () => onSpeechEnd?.();
    utterance.onerror = () => onSpeechEnd?.();

    // Delay speech slightly so the emergency chime plays cleanly first
    window.setTimeout(() => {
      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        onSpeechEnd?.();
      }
    }, 850);
  } else {
    onSpeechEnd?.();
  }

  return {
    soundPlayed,
    speechSupported,
    spokenText,
  };
}
