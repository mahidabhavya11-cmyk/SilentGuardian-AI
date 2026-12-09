import {
  AlertItem,
  GuardianSettings,
  SoundPreset,
  TrustedContact,
  UserProfile,
} from '../types/guardian';

export const SOUND_PRESETS: SoundPreset[] = [
  {
    id: 'guardian_pulse',
    label: 'Guardian Pulse',
    description: 'Crisp dual-tone cyan attention chime for urgent internal alerts.',
    cadenceLabel: 'Dual Harmonic · 1.2s',
  },
  {
    id: 'siren_beacon',
    label: 'Siren Beacon',
    description: 'High-clarity two-pitch alternating beacon for SOS emergencies.',
    cadenceLabel: 'Alternating Beacon · 1.6s',
  },
  {
    id: 'chime_escalation',
    label: 'Chime Escalation',
    description: 'Rising three-note sequence designed to cut through background noise.',
    cadenceLabel: 'Ascending Triad · 1.4s',
  },
  {
    id: 'gentle_checkin',
    label: 'Gentle Check-In',
    description: 'Calm harmonic bell suited for missed check-in reminders.',
    cadenceLabel: 'Soft Bell · 1.0s',
  },
];

export const DEFAULT_PROFILE: UserProfile = {
  fullName: 'Maya Lin',
  handle: '@maya.lin',
  safetyNote: 'Walking commute · Prefer silent internal alerts first.',
};

export const DEFAULT_SETTINGS: GuardianSettings = {
  sosCountdownSeconds: 5,
  selectedSound: 'guardian_pulse',
  voiceAnnouncementEnabled: true,
  voiceRate: 1.0,
  autoPlayReceiverAudio: true,
  shareLocationWithPermission: true,
  demoLocationLabel: 'Market & 4th Transit Stop · 37.7858° N, 122.4057° W',
};

export const DEFAULT_CONTACTS: TrustedContact[] = [
  {
    id: 'contact-mom',
    name: 'Mom (Elena Lin)',
    relationship: 'Mother',
    phone: '+1 (415) 555-0148',
    isPrimary: true,
    notifyOnSos: true,
    notifyOnCheckIn: true,
  },
  {
    id: 'contact-marcus',
    name: 'Marcus Chen',
    relationship: 'Brother',
    phone: '+1 (415) 555-0192',
    isPrimary: false,
    notifyOnSos: true,
    notifyOnCheckIn: true,
  },
  {
    id: 'contact-priya',
    name: 'Priya Patel',
    relationship: 'Roommate',
    phone: '+1 (415) 555-0174',
    isPrimary: false,
    notifyOnSos: true,
    notifyOnCheckIn: false,
  },
];

export function createInitialDemoAlerts(): AlertItem[] {
  const now = Date.now();
  return [
    {
      id: 'alert-demo-1',
      type: 'missed_checkin',
      senderName: 'Maya Lin',
      recipientNames: ['Mom (Elena Lin)'],
      createdAt: new Date(now - 1000 * 60 * 42).toISOString(),
      status: 'acknowledged',
      locationText: 'Civic Center Station · 37.7796° N, 122.4138° W',
      note: 'Evening walk check-in timer elapsed without confirmation (Demo).',
      acknowledgedAt: new Date(now - 1000 * 60 * 40).toISOString(),
      acknowledgedBy: 'Mom (Elena Lin)',
      isSimulated: true,
    },
    {
      id: 'alert-demo-2',
      type: 'checkin_safe',
      senderName: 'Maya Lin',
      recipientNames: ['Marcus Chen', 'Priya Patel'],
      createdAt: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
      status: 'resolved',
      locationText: null,
      note: 'Arrived home safely from studio shift (Location omitted).',
      acknowledgedAt: new Date(now - 1000 * 60 * 60 * 5 + 35000).toISOString(),
      acknowledgedBy: 'Marcus Chen',
      resolvedAt: new Date(now - 1000 * 60 * 60 * 5 + 35000).toISOString(),
      isSimulated: true,
    },
    {
      id: 'alert-demo-3',
      type: 'sos',
      senderName: 'Mom (Elena Lin)',
      recipientNames: ['Maya Lin'],
      createdAt: new Date(now - 1000 * 60 * 60 * 27).toISOString(),
      status: 'resolved',
      locationText: 'Oakwood Pharmacy Lot · 37.7641° N, 122.4310° W',
      note: 'Incoming drill alert from Mom to test SilentGuardian receiver workflow.',
      acknowledgedAt: new Date(now - 1000 * 60 * 60 * 27 + 22000).toISOString(),
      acknowledgedBy: 'Maya Lin',
      resolvedAt: new Date(now - 1000 * 60 * 60 * 26.8).toISOString(),
      isSimulated: true,
    },
  ];
}
