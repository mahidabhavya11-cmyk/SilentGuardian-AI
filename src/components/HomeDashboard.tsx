import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Timer,
  Users,
  Inbox,
  Volume2,
  SlidersHorizontal,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  MapPin,
} from 'lucide-react';
import {
  AlertItem,
  AppTab,
  CheckInSession,
  GuardianSettings,
  TrustedContact,
  UserProfile,
} from '../types/guardian';
import {
  formatCountdown,
  formatRelativeTime,
  getAlertStatusLabel,
  getAlertTypeLabel,
} from '../utils/formatters';
import { playVoiceAlertPreview } from '../utils/voiceAlert';

interface HomeDashboardProps {
  profile: UserProfile;
  settings: GuardianSettings;
  contacts: TrustedContact[];
  alerts: AlertItem[];
  checkIn: CheckInSession | null;
  onTriggerSos: () => void;
  onNavigate: (tab: AppTab) => void;
  onMarkCheckInSafe: () => void;
  onQuickStartDemoCheckIn: () => void;
  onOpenReceiver: (alert: AlertItem) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  profile,
  settings,
  contacts,
  alerts,
  checkIn,
  onTriggerSos,
  onNavigate,
  onMarkCheckInSafe,
  onQuickStartDemoCheckIn,
  onOpenReceiver,
}) => {
  const [voicePreviewStatus, setVoicePreviewStatus] = useState<string | null>(null);

  const unresolvedAlerts = alerts.filter((a) => a.status !== 'resolved');
  const recentAlerts = alerts.slice(0, 3);
  const sosContactsCount = contacts.filter((c) => c.notifyOnSos).length;

  const getSafetyStatusSummary = () => {
    if (checkIn?.phase === 'missed_verification') {
      return {
        label: 'Safety Verification Needed',
        detail: `Check-in with ${checkIn.contactName} expired. Confirm you are safe now.`,
        tone: 'amber' as const,
      };
    }
    if (unresolvedAlerts.some((a) => a.type === 'sos')) {
      return {
        label: 'Active Emergency Alert',
        detail: 'An un-resolved SOS alert is active in your internal network inbox.',
        tone: 'rose' as const,
      };
    }
    if (checkIn?.phase === 'active') {
      return {
        label: 'Guardian Check-In Active',
        detail: `Monitoring timer for ${checkIn.contactName} · ${formatCountdown(checkIn.remainingSeconds)} remaining.`,
        tone: 'cyan' as const,
      };
    }
    return {
      label: 'Safety Status Protected',
      detail: `${sosContactsCount} trusted contacts ready · Internal demo mode active.`,
      tone: 'emerald' as const,
    };
  };

  const safetyStatus = getSafetyStatusSummary();

  const handleQuickVoicePreview = () => {
    const sampleSender = contacts[0]?.name.split(' ')[0] || 'Mom';
    const res = playVoiceAlertPreview({
      soundId: settings.selectedSound,
      senderName: sampleSender,
      voiceEnabled: settings.voiceAnnouncementEnabled,
      rate: settings.voiceRate,
    });
    setVoicePreviewStatus(
      settings.voiceAnnouncementEnabled && res.speechSupported
        ? `Previewing: "${res.spokenText}"`
        : `Alert chime played (${res.spokenText})`
    );
    window.setTimeout(() => setVoicePreviewStatus(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Welcome & Safety Status Banner */}
      <section className="rounded-3xl bg-[#0D1629] border border-slate-800/90 p-5 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-cyan-300">
              SilentGuardian AI · Web Prototype
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
              Welcome back, {profile.fullName}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              When you can&apos;t ask for help, SilentGuardian checks in. Trigger a simulated SOS countdown, schedule a timed safety check-in, or test VoiceAlert audio.
            </p>
          </div>

          <div
            className={`rounded-2xl px-4 py-3.5 border shrink-0 flex items-center gap-3.5 ${
              safetyStatus.tone === 'rose'
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                : safetyStatus.tone === 'amber'
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                : safetyStatus.tone === 'cyan'
                ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-200'
                : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-200'
            }`}
          >
            {safetyStatus.tone === 'rose' || safetyStatus.tone === 'amber' ? (
              <AlertTriangle className="w-5 h-5 shrink-0" />
            ) : (
              <ShieldCheck className="w-5 h-5 shrink-0" />
            )}
            <div>
              <p className="text-sm font-semibold">{safetyStatus.label}</p>
              <p className="text-xs opacity-85 mt-0.5">{safetyStatus.detail}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Primary Focal Anchor: Emergency SOS + Active Check-In */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Emergency SOS Hero Card */}
        <section className="lg:col-span-7 rounded-3xl bg-[#0D1629] border border-slate-800/90 p-6 sm:p-8 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white">Emergency SOS</h2>
              <p className="text-xs text-slate-400 mt-1">
                {settings.sosCountdownSeconds}-second cancelable countdown · Simulated internal delivery
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span>
                {settings.shareLocationWithPermission
                  ? 'Optional demo location on'
                  : 'Location sharing off'}
              </span>
            </div>
          </div>

          <div className="my-7 flex flex-col items-center text-center">
            <button
              type="button"
              onClick={onTriggerSos}
              className="group relative w-44 h-44 sm:w-48 sm:h-48 rounded-full bg-gradient-to-b from-rose-500 to-rose-600 hover:from-rose-400 hover:to-rose-600 active:scale-[0.97] transition-all duration-150 shadow-[0_0_50px_-10px_rgba(244,63,94,0.55)] flex flex-col items-center justify-center border-4 border-rose-300/30 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-400"
              aria-label="Trigger Emergency SOS 5-second countdown"
            >
              <span className="absolute inset-2 rounded-full border border-white/20 pointer-events-none" />
              <ShieldAlert className="w-10 h-10 text-white mb-1.5" />
              <span className="font-display text-2xl font-extrabold tracking-tight text-white">
                SOS
              </span>
              <span className="text-xs font-medium text-rose-100 mt-0.5">
                Tap for {settings.sosCountdownSeconds}s Alert
              </span>
            </button>
          </div>

          <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <span>
              Notifies {sosContactsCount} trusted {sosContactsCount === 1 ? 'contact' : 'contacts'} in SilentGuardian Inbox
            </span>
            <button
              type="button"
              onClick={() => onNavigate('inbox')}
              className="min-h-[44px] inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 font-medium cursor-pointer"
            >
              <span>Inspect Alert Flow</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* Safety Check-In Status Card */}
        <section className="lg:col-span-5 rounded-3xl bg-[#0D1629] border border-slate-800/90 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-violet-500/15 text-violet-300 flex items-center justify-center">
                  <Timer className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Guardian Check-In</h2>
                  <p className="text-xs text-slate-400">Timed safety confirmation</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('checkin')}
                className="min-h-[44px] px-3 text-xs font-medium text-cyan-300 hover:text-cyan-200 cursor-pointer"
              >
                Configure
              </button>
            </div>

            {checkIn && checkIn.phase === 'active' ? (
              <div className="mt-6 rounded-2xl bg-[#091020] border border-slate-800 p-5 text-center space-y-3">
                <p className="text-xs text-slate-400">
                  Checking in with <span className="text-slate-200 font-medium">{checkIn.contactName}</span>
                </p>
                <p className="font-mono text-4xl font-bold text-cyan-300 tabular-nums">
                  {formatCountdown(checkIn.remainingSeconds)}
                </p>
                {checkIn.note && (
                  <p className="text-xs text-slate-400 truncate">{checkIn.note}</p>
                )}
                <button
                  type="button"
                  onClick={onMarkCheckInSafe}
                  className="min-h-[46px] w-full mt-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  I&apos;m Safe
                </button>
              </div>
            ) : checkIn && checkIn.phase === 'missed_verification' ? (
              <div className="mt-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 p-5 space-y-3">
                <p className="text-sm font-bold text-amber-200">
                  Check-In Missed — Confirm Safety
                </p>
                <p className="text-xs text-amber-100/80 leading-relaxed">
                  Your timer for {checkIn.contactName} elapsed. Tap I&apos;m Safe or escalate in the Check-In screen.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onMarkCheckInSafe}
                    className="min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs cursor-pointer"
                  >
                    I&apos;m Safe
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('checkin')}
                    className="min-h-[44px] rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 font-semibold text-xs cursor-pointer"
                  >
                    Review Alert
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-6 rounded-2xl bg-[#091020] border border-slate-800 p-5 space-y-4">
                <p className="text-sm font-medium text-slate-200">No active timer running</p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Start a timed check-in before walking alone or taking a late ride. If you don&apos;t confirm in time, SilentGuardian prompts verification and notifies your chosen contact.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={onQuickStartDemoCheckIn}
                    className="min-h-[44px] px-3 rounded-xl bg-violet-500 hover:bg-violet-400 text-white font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Start 10s Demo Timer
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('checkin')}
                    className="min-h-[44px] px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs transition-colors cursor-pointer"
                  >
                    Custom Check-In
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Quick VoiceAlert Preview */}
          <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-200">Guardian VoiceAlert</p>
              <p className="text-xs text-slate-400 truncate">
                {voicePreviewStatus || 'Test spoken sender announcement & tone'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleQuickVoicePreview}
              className="min-h-[44px] px-3.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-200 font-semibold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              Test Voice
            </button>
          </div>
        </section>
      </div>

      {/* Bottom Grid: Trusted Contacts Summary + Recent Internal Alerts + Quick Access */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Trusted Contacts Summary */}
        <section className="lg:col-span-5 rounded-3xl bg-[#0D1629] border border-slate-800/90 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/15 text-cyan-300 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Trusted Contacts</h2>
                  <p className="text-xs text-slate-400">
                    {contacts.length} saved · {sosContactsCount} SOS active
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('contacts')}
                className="min-h-[44px] px-3 text-xs font-medium text-cyan-300 hover:text-cyan-200 cursor-pointer"
              >
                Manage
              </button>
            </div>

            {contacts.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">
                No trusted contacts added yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-800/80">
                {contacts.slice(0, 3).map((contact) => (
                  <li key={contact.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-100 truncate">
                        {contact.name}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5 truncate tabular-nums">
                        {contact.relationship} · {contact.phone}
                      </p>
                    </div>
                    <span className="text-xs text-cyan-300 font-medium whitespace-nowrap shrink-0">
                      {contact.isPrimary ? 'Primary' : contact.notifyOnSos ? 'SOS Ready' : 'Check-In'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('contacts')}
            className="mt-4 min-h-[44px] w-full rounded-xl bg-[#091020] hover:bg-slate-800/80 border border-slate-800 text-xs font-semibold text-slate-200 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            Add or Edit Contacts
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </section>

        {/* Recent Alerts */}
        <section className="lg:col-span-7 rounded-3xl bg-[#0D1629] border border-slate-800/90 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-violet-500/15 text-violet-300 flex items-center justify-center">
                  <Inbox className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Recent Internal Alerts</h2>
                  <p className="text-xs text-slate-400">
                    SilentGuardian Network · {unresolvedAlerts.length} unresolved
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('inbox')}
                className="min-h-[44px] px-3 text-xs font-medium text-cyan-300 hover:text-cyan-200 cursor-pointer"
              >
                Open Inbox
              </button>
            </div>

            {recentAlerts.length === 0 ? (
              <p className="text-sm text-slate-400 py-8 text-center">
                No alerts recorded yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-800/80">
                {recentAlerts.map((alert) => (
                  <li key={alert.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`font-semibold ${
                            alert.type === 'sos'
                              ? 'text-rose-300'
                              : alert.type === 'missed_checkin'
                              ? 'text-amber-300'
                              : 'text-emerald-300'
                          }`}
                        >
                          {getAlertTypeLabel(alert.type)}
                        </span>
                        <span className="text-slate-600" aria-hidden="true">·</span>
                        <span className="text-slate-300 font-medium">{alert.senderName}</span>
                        <span className="text-slate-600" aria-hidden="true">·</span>
                        <span className="text-slate-400 tabular-nums">
                          {formatRelativeTime(alert.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 truncate">
                        {getAlertStatusLabel(alert.status)} — {alert.note}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenReceiver(alert)}
                      className="min-h-[40px] px-3.5 rounded-xl bg-[#091020] hover:bg-slate-800 border border-slate-800 text-xs font-medium text-cyan-300 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      Receiver View
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Quick Feature Access Strip */}
          <div className="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('checkin')}
              className="min-h-[44px] px-3 rounded-xl bg-[#091020] hover:bg-slate-800/80 border border-slate-800/80 text-xs font-medium text-slate-200 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Timer className="w-4 h-4 text-violet-300 shrink-0" />
              <span className="truncate">Check-In</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('inbox')}
              className="min-h-[44px] px-3 rounded-xl bg-[#091020] hover:bg-slate-800/80 border border-slate-800/80 text-xs font-medium text-slate-200 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Inbox className="w-4 h-4 text-cyan-300 shrink-0" />
              <span className="truncate">Alert Inbox</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contacts')}
              className="min-h-[44px] px-3 rounded-xl bg-[#091020] hover:bg-slate-800/80 border border-slate-800/80 text-xs font-medium text-slate-200 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Users className="w-4 h-4 text-cyan-300 shrink-0" />
              <span className="truncate">Contacts</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="min-h-[44px] px-3 rounded-xl bg-[#091020] hover:bg-slate-800/80 border border-slate-800/80 text-xs font-medium text-slate-200 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-violet-300 shrink-0" />
              <span className="truncate">Voice & Privacy</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
