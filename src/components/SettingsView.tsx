import React, { useState } from 'react';
import {
  Volume2,
  MapPin,
  Shield,
  User,
  RotateCcw,
  BellRing,
  Cpu,
  Info,
} from 'lucide-react';
import { SOUND_PRESETS } from '../data/demoData';
import {
  GuardianSettings,
  TrustedContact,
  UserProfile,
  VoiceSoundId,
} from '../types/guardian';
import { playEmergencySound, playVoiceAlertPreview } from '../utils/voiceAlert';

interface SettingsViewProps {
  profile: UserProfile;
  settings: GuardianSettings;
  contacts: TrustedContact[];
  onUpdateProfile: (profile: UserProfile) => void;
  onUpdateSettings: (settings: GuardianSettings) => void;
  onResetDemoData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  settings,
  contacts,
  onUpdateProfile,
  onUpdateSettings,
  onResetDemoData,
}) => {
  const [previewSampleSender, setPreviewSampleSender] = useState<string>('Mom');
  const [audioStatusMsg, setAudioStatusMsg] = useState<string | null>(null);
  const [resetConfirmed, setResetConfirmed] = useState(false);

  const handlePlaySoundOnly = (soundId: VoiceSoundId) => {
    const played = playEmergencySound(soundId);
    setAudioStatusMsg(
      played
        ? `Played "${SOUND_PRESETS.find((s) => s.id === soundId)?.label}" alert tone.`
        : 'Web Audio playback is unavailable in this browser.'
    );
  };

  const handlePreviewVoiceAlert = (senderName: string) => {
    const result = playVoiceAlertPreview({
      soundId: settings.selectedSound,
      senderName,
      voiceEnabled: settings.voiceAnnouncementEnabled,
      rate: settings.voiceRate,
    });
    if (!settings.voiceAnnouncementEnabled) {
      setAudioStatusMsg('Played alert tone only (Voice announcements are turned off).');
    } else if (!result.speechSupported) {
      setAudioStatusMsg(
        `Tone played. Speech Synthesis unsupported here — spoken phrase would be: "${result.spokenText}"`
      );
    } else {
      setAudioStatusMsg(`Playing tone + VoiceAlert: "${result.spokenText}"`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-violet-300">
          Preferences, VoiceAlert & Prototype Scope
        </p>
        <h1 className="text-2xl font-bold text-white mt-0.5">Settings & Privacy</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Profile + Emergency & Location Preferences */}
        <div className="lg:col-span-6 space-y-6">
          {/* Profile Settings */}
          <section className="rounded-3xl bg-[#0D1629] border border-slate-800/90 p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 text-cyan-300 flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Profile Settings</h2>
                <p className="text-xs text-slate-400">
                  Displayed in outgoing SOS alerts and VoiceAlert previews
                </p>
              </div>
            </div>

            <div className="space-y-3.5 pt-1">
              <div>
                <label htmlFor="profile-name" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Your Display Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={profile.fullName}
                  onChange={(e) =>
                    onUpdateProfile({ ...profile, fullName: e.target.value })
                  }
                  className="w-full min-h-[44px] rounded-xl bg-[#091020] border border-slate-800 px-3.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label htmlFor="profile-handle" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Internal Network Handle
                </label>
                <input
                  id="profile-handle"
                  type="text"
                  value={profile.handle}
                  onChange={(e) =>
                    onUpdateProfile({ ...profile, handle: e.target.value })
                  }
                  className="w-full min-h-[44px] rounded-xl bg-[#091020] border border-slate-800 px-3.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label htmlFor="profile-note" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Default Emergency Safety Note
                </label>
                <input
                  id="profile-note"
                  type="text"
                  value={profile.safetyNote}
                  onChange={(e) =>
                    onUpdateProfile({ ...profile, safetyNote: e.target.value })
                  }
                  className="w-full min-h-[44px] rounded-xl bg-[#091020] border border-slate-800 px-3.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          </section>

          {/* Emergency & Location Privacy Preferences */}
          <section className="rounded-3xl bg-[#0D1629] border border-slate-800/90 p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-violet-500/15 text-violet-300 flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">
                  Emergency & Location Privacy
                </h2>
                <p className="text-xs text-slate-400">
                  Location is strictly optional and shared only with permission
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <div>
                <label htmlFor="sos-countdown-select" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  SOS Countdown Duration
                </label>
                <select
                  id="sos-countdown-select"
                  value={settings.sosCountdownSeconds}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      sosCountdownSeconds: Number(e.target.value),
                    })
                  }
                  className="w-full min-h-[44px] rounded-xl bg-[#091020] border border-slate-800 px-3.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value={5}>5 seconds (Recommended Default)</option>
                  <option value={3}>3 seconds (Fast)</option>
                  <option value={10}>10 seconds (Extended Cancel Window)</option>
                </select>
              </div>

              <label className="flex items-start justify-between gap-4 rounded-2xl bg-[#091020] border border-slate-800 p-4 cursor-pointer">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Include Optional Demo Location
                  </p>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    When enabled, simulated SOS and missed check-in alerts include a sample location label. Turn this off anytime to omit location data completely.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.shareLocationWithPermission}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      shareLocationWithPermission: e.target.checked,
                    })
                  }
                  className="w-5 h-5 accent-cyan-400 mt-0.5 shrink-0"
                />
              </label>

              {settings.shareLocationWithPermission && (
                <div>
                  <label htmlFor="demo-location-label" className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Demo Location Label
                  </label>
                  <input
                    id="demo-location-label"
                    type="text"
                    value={settings.demoLocationLabel}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        demoLocationLabel: e.target.value,
                      })
                    }
                    className="w-full min-h-[44px] rounded-xl bg-[#091020] border border-slate-800 px-3.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Guardian VoiceAlert Studio + Honest Limitations */}
        <div className="lg:col-span-6 space-y-6">
          {/* Guardian VoiceAlert */}
          <section className="rounded-3xl bg-[#0D1629] border border-slate-800/90 p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 text-cyan-300 flex items-center justify-center">
                <BellRing className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Guardian VoiceAlert</h2>
                <p className="text-xs text-slate-400">
                  Custom emergency alert sounds and spoken sender announcement
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-300">
                Select Emergency Notification Sound
              </p>
              <div className="space-y-2">
                {SOUND_PRESETS.map((preset) => {
                  const selected = settings.selectedSound === preset.id;
                  return (
                    <div
                      key={preset.id}
                      className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 transition-colors ${
                        selected
                          ? 'bg-cyan-500/10 border-cyan-400/50'
                          : 'bg-[#091020] border-slate-800'
                      }`}
                    >
                      <label className="flex items-start gap-3 flex-1 cursor-pointer min-w-0">
                        <input
                          type="radio"
                          name="voice-sound"
                          checked={selected}
                          onChange={() =>
                            onUpdateSettings({ ...settings, selectedSound: preset.id })
                          }
                          className="mt-1 accent-cyan-400"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white">
                            {preset.label}{' '}
                            <span className="text-xs font-normal text-slate-400">
                              · {preset.cadenceLabel}
                            </span>
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {preset.description}
                          </p>
                        </div>
                      </label>

                      <button
                        type="button"
                        onClick={() => {
                          onUpdateSettings({ ...settings, selectedSound: preset.id });
                          handlePlaySoundOnly(preset.id);
                        }}
                        className="min-h-[40px] px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-cyan-200 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Play Tone
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Voice Announcement Controls */}
            <div className="space-y-3 pt-2 border-t border-slate-800/80">
              <label className="flex items-center justify-between gap-4 rounded-2xl bg-[#091020] border border-slate-800 p-4 cursor-pointer">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Voice Announcement
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Speaks the alert sender&apos;s saved name (e.g., &ldquo;Emergency alert from Mom.&rdquo;)
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.voiceAnnouncementEnabled}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      voiceAnnouncementEnabled: e.target.checked,
                    })
                  }
                  className="w-5 h-5 accent-cyan-400 shrink-0"
                />
              </label>

              <label className="flex items-center justify-between gap-4 rounded-2xl bg-[#091020] border border-slate-800 p-4 cursor-pointer">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Auto-Play on Receiver Screen
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Automatically trigger tone &amp; voice preview when opening an active alert
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoPlayReceiverAudio}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      autoPlayReceiverAudio: e.target.checked,
                    })
                  }
                  className="w-5 h-5 accent-cyan-400 shrink-0"
                />
              </label>

              <div className="rounded-2xl bg-[#091020] border border-slate-800 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label htmlFor="preview-sender-select" className="text-xs font-semibold text-slate-300">
                    Test VoiceAlert Phrase
                  </label>
                  <select
                    id="preview-sender-select"
                    value={previewSampleSender}
                    onChange={(e) => setPreviewSampleSender(e.target.value)}
                    className="min-h-[38px] rounded-lg bg-[#0D1629] border border-slate-700 px-3 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="Mom">Emergency alert from Mom</option>
                    <option value={profile.fullName}>
                      Emergency alert from {profile.fullName}
                    </option>
                    {contacts.map((c) => (
                      <option key={c.id} value={c.name.split(' ')[0]}>
                        Emergency alert from {c.name.split(' ')[0]}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => handlePreviewVoiceAlert(previewSampleSender)}
                  className="min-h-[46px] w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  Preview VoiceAlert (&ldquo;Emergency alert from {previewSampleSender}.&rdquo;)
                </button>

                {audioStatusMsg && (
                  <p className="text-xs text-cyan-200 bg-cyan-500/10 border border-cyan-500/25 rounded-xl px-3 py-2">
                    {audioStatusMsg}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Privacy, Prototype Scope & Integration Readiness */}
          <section className="rounded-3xl bg-[#0D1629] border border-slate-800/90 p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-slate-800 text-slate-200 flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">
                  Privacy, Permissions &amp; Prototype Scope
                </h2>
                <p className="text-xs text-slate-400">
                  Transparent web prototype capabilities and future native integration
                </p>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <div className="rounded-2xl bg-[#091020] border border-slate-800 p-4 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-white">
                  <Info className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Web Prototype Boundaries</span>
                </div>
                <p>
                  SilentGuardian AI runs locally in your browser using <code className="text-cyan-300">localStorage</code>. All SOS alerts, check-in escalations, and receiver notifications are <strong>simulated inside the app</strong> for demonstration.
                </p>
                <p className="text-slate-400">
                  This web app cannot intercept Android hardware volume or power buttons in the background, cannot guarantee carrier SMS delivery, and does not contact real emergency dispatch services.
                </p>
              </div>

              <div className="rounded-2xl bg-[#091020] border border-slate-800 p-4 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-white">
                  <Cpu className="w-4 h-4 text-violet-300 shrink-0" />
                  <span>Production Integration Architecture</span>
                </div>
                <p className="text-slate-400">
                  Data models and alert lifecycles are structured for seamless upgrade to Firebase Firestore real-time sync, Web/FCM push notifications, and a native Android Accessibility/Foreground service bridge with explicit user permissions.
                </p>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <p className="text-xs text-slate-400">
                Restore initial sample contacts and demo alerts
              </p>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setResetConfirmed(true);
                  window.setTimeout(() => setResetConfirmed(false), 3000);
                }}
                className="min-h-[42px] px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {resetConfirmed ? 'Demo Data Restored' : 'Reset Demo Data'}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
