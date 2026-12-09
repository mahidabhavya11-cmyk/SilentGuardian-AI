export type AppTab = 'home' | 'checkin' | 'inbox' | 'contacts' | 'settings';

export type VoiceSoundId = 'guardian_pulse' | 'siren_beacon' | 'chime_escalation' | 'gentle_checkin';

export type AlertType = 'sos' | 'missed_checkin' | 'checkin_safe';

export type AlertStatus = 'delivered' | 'received' | 'acknowledged' | 'resolved';

export interface TrustedContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  isPrimary: boolean;
  notifyOnSos: boolean;
  notifyOnCheckIn: boolean;
}

export interface AlertItem {
  id: string;
  type: AlertType;
  senderName: string;
  recipientNames: string[];
  createdAt: string; // ISO string
  status: AlertStatus;
  locationText: string | null;
  note: string;
  acknowledgedAt?: string;
  acknowledgedBy?: string;
  resolvedAt?: string;
  isSimulated: boolean;
}

export type CheckInPhase = 'idle' | 'active' | 'missed_verification' | 'alert_sent';

export interface CheckInSession {
  id: string;
  contactId: string;
  contactName: string;
  durationSeconds: number;
  remainingSeconds: number;
  verificationRemainingSeconds: number;
  note: string;
  phase: CheckInPhase;
  startedAt: string;
}

export interface UserProfile {
  fullName: string;
  handle: string;
  safetyNote: string;
}

export interface GuardianSettings {
  sosCountdownSeconds: number;
  selectedSound: VoiceSoundId;
  voiceAnnouncementEnabled: boolean;
  voiceRate: number;
  autoPlayReceiverAudio: boolean;
  shareLocationWithPermission: boolean;
  demoLocationLabel: string;
}

export interface SoundPreset {
  id: VoiceSoundId;
  label: string;
  description: string;
  cadenceLabel: string;
}
