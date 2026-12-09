import React, { useState } from 'react';
import {
  Timer,
  CheckCircle2,
  AlertTriangle,
  Send,
  ShieldCheck,
  User,
  Play,
  RotateCcw,
} from 'lucide-react';
import { AlertItem, CheckInSession, TrustedContact } from '../types/guardian';
import { formatCountdown } from '../utils/formatters';

interface CheckInViewProps {
  contacts: TrustedContact[];
  checkIn: CheckInSession | null;
  latestMissedAlert: AlertItem | null;
  onStartCheckIn: (params: {
    contactId: string;
    durationSeconds: number;
    note: string;
  }) => void;
  onMarkSafe: () => void;
  onSimulateMissed: () => void;
  onEscalateMissedNow: () => void;
  onResetCheckIn: () => void;
  onOpenReceiver: (alert: AlertItem) => void;
}

const DURATION_OPTIONS = [
  { label: '10 sec (Quick Demo)', seconds: 10 },
  { label: '1 min (Demo)', seconds: 60 },
  { label: '15 min', seconds: 15 * 60 },
  { label: '30 min', seconds: 30 * 60 },
  { label: '60 min', seconds: 60 * 60 },
];

export const CheckInView: React.FC<CheckInViewProps> = ({
  contacts,
  checkIn,
  latestMissedAlert,
  onStartCheckIn,
  onMarkSafe,
  onSimulateMissed,
  onEscalateMissedNow,
  onResetCheckIn,
  onOpenReceiver,
}) => {
  const defaultContactId =
    contacts.find((c) => c.notifyOnCheckIn)?.id || contacts[0]?.id || '';
  const [selectedContactId, setSelectedContactId] = useState(defaultContactId);
  const [durationSeconds, setDurationSeconds] = useState<number>(10);
  const [customMinutes, setCustomMinutes] = useState<string>('');
  const [note, setNote] = useState('Walking home from evening transit stop');

  const activeContactId = contacts.some((c) => c.id === selectedContactId)
    ? selectedContactId
    : defaultContactId;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeContactId) return;
    const parsedCustom = Number(customMinutes);
    const finalSeconds =
      customMinutes.trim() !== '' && !Number.isNaN(parsedCustom) && parsedCustom > 0
        ? Math.min(180, Math.round(parsedCustom)) * 60
        : durationSeconds;

    onStartCheckIn({
      contactId: activeContactId,
      durationSeconds: finalSeconds,
      note: note.trim() || 'Scheduled Guardian Check-In',
    });
  };

  const progress =
    checkIn && checkIn.durationSeconds > 0
      ? Math.max(0, Math.min(1, checkIn.remainingSeconds / checkIn.durationSeconds))
      : 0;
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-violet-300">Timed Safety Verification</p>
          <h1 className="text-2xl font-bold text-white mt-0.5">Guardian Check-In</h1>
        </div>
        <p className="text-xs text-slate-400">
          Set a timer and contact. Missing a check-in triggers verification and an internal alert.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Active Timer / Missed Verification / Status */}
        <section className="lg:col-span-6 rounded-3xl bg-[#0D1629] border border-slate-800/90 p-6 sm:p-7">
          {!checkIn || checkIn.phase === 'idle' ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-violet-500/15 border border-violet-500/30 text-violet-300 flex items-center justify-center mx-auto">
                <Timer className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Ready for Check-In</h2>
                <p className="text-sm text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                  Choose a check-in duration and trusted contact. Try the 10-second demo option to watch the missed check-in verification flow automatically.
                </p>
              </div>
            </div>
          ) : checkIn.phase === 'active' ? (
            <div className="flex flex-col items-center text-center space-y-5">
              <div className="w-full flex items-center justify-between text-xs">
                <span className="font-semibold text-cyan-300">Check-In Active</span>
                <span className="text-slate-400">Notify: {checkIn.contactName}</span>
              </div>

              <div className="relative flex items-center justify-center">
                <svg className="w-44 h-44 -rotate-90" viewBox="0 0 160 160">
                  <circle
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke="rgba(139, 92, 246, 0.16)"
                    strokeWidth="9"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke="#22D3EE"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-[stroke-dashoffset] duration-300 ease-linear"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-4xl font-bold text-white tabular-nums">
                    {formatCountdown(checkIn.remainingSeconds)}
                  </span>
                  <span className="text-xs text-slate-400 mt-1">remaining</span>
                </div>
              </div>

              <div className="w-full rounded-2xl bg-[#091020] border border-slate-800 px-4 py-3 text-left">
                <p className="text-xs text-slate-400">Activity Note</p>
                <p className="text-sm text-slate-100 font-medium mt-0.5">{checkIn.note}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                <button
                  type="button"
                  onClick={onMarkSafe}
                  className="min-h-[48px] w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  I&apos;m Safe
                </button>
                <button
                  type="button"
                  onClick={onSimulateMissed}
                  className="min-h-[48px] w-full rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <AlertTriangle className="w-4 h-4" />
                  Simulate Missed
                </button>
              </div>
            </div>
          ) : checkIn.phase === 'missed_verification' ? (
            <div className="space-y-5">
              <div className="rounded-2xl bg-amber-500/10 border border-amber-500/35 p-5 space-y-3">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-6 h-6 text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-amber-300">
                      Safety Verification Alert
                    </p>
                    <h2 className="text-lg font-bold text-white mt-0.5">
                      Are you safe? Check-in time elapsed
                    </h2>
                    <p className="text-sm text-amber-100/85 mt-1.5 leading-relaxed">
                      Confirm within{' '}
                      <span className="font-mono font-bold text-white tabular-nums">
                        {checkIn.verificationRemainingSeconds}s
                      </span>{' '}
                      or SilentGuardian will notify{' '}
                      <span className="font-semibold text-white">{checkIn.contactName}</span>{' '}
                      in the internal alert network.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={onMarkSafe}
                  className="min-h-[48px] w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  I&apos;m Safe Now
                </button>
                <button
                  type="button"
                  onClick={onEscalateMissedNow}
                  className="min-h-[48px] w-full rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Notify {checkIn.contactName.split(' ')[0]}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5 text-center py-4">
              <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 flex items-center justify-center mx-auto">
                <Send className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-rose-300">
                  Simulated Missed Check-In Alert Dispatched
                </p>
                <h2 className="text-lg font-bold text-white mt-1">
                  {checkIn.contactName} Notified in Internal Inbox
                </h2>
                <p className="text-sm text-slate-300 mt-1.5 max-w-sm mx-auto leading-relaxed">
                  Because verification wasn&apos;t confirmed, SilentGuardian created a missed check-in alert in your internal network.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                {latestMissedAlert && (
                  <button
                    type="button"
                    onClick={() => onOpenReceiver(latestMissedAlert)}
                    className="min-h-[46px] px-5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 text-slate-950 font-bold text-sm cursor-pointer"
                  >
                    Open Receiver Screen
                  </button>
                )}
                <button
                  type="button"
                  onClick={onResetCheckIn}
                  className="min-h-[46px] px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Clear & Start New
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Right: Create New Check-In Form */}
        <section className="lg:col-span-6 rounded-3xl bg-[#0D1629] border border-slate-800/90 p-6 sm:p-7">
          <h2 className="text-lg font-bold text-white">Create Safety Check-In</h2>
          <p className="text-xs text-slate-400 mt-1">
            Select a countdown window and who should receive a simulated verification alert if missed.
          </p>

          <form onSubmit={handleCreate} className="mt-5 space-y-5">
            {/* Duration Presets */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2.5">
                Check-In Timer
              </label>
              <div className="flex flex-wrap gap-2">
                {DURATION_OPTIONS.map((opt) => {
                  const isActive = customMinutes.trim() === '' && durationSeconds === opt.seconds;
                  return (
                    <button
                      key={opt.seconds}
                      type="button"
                      onClick={() => {
                        setCustomMinutes('');
                        setDurationSeconds(opt.seconds);
                      }}
                      className={`min-h-[40px] px-3.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-cyan-500 text-slate-950 font-semibold'
                          : 'bg-[#091020] text-slate-300 border border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3">
                <label htmlFor="custom-minutes" className="block text-xs text-slate-400 mb-1.5">
                  Or enter custom minutes (1–180)
                </label>
                <input
                  id="custom-minutes"
                  type="number"
                  min={1}
                  max={180}
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(e.target.value)}
                  placeholder="e.g. 20"
                  className="w-full min-h-[44px] rounded-xl bg-[#091020] border border-slate-800 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 tabular-nums"
                />
              </div>
            </div>

            {/* Trusted Contact Picker */}
            <div>
              <label htmlFor="checkin-contact" className="block text-xs font-semibold text-slate-300 mb-2">
                Trusted Contact to Notify
              </label>
              {contacts.length === 0 ? (
                <p className="text-xs text-amber-300">
                  Please add at least one trusted contact in the Contacts tab.
                </p>
              ) : (
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="checkin-contact"
                    value={activeContactId}
                    onChange={(e) => setSelectedContactId(e.target.value)}
                    className="w-full min-h-[46px] rounded-xl bg-[#091020] border border-slate-800 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-cyan-400"
                  >
                    {contacts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.relationship})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Note */}
            <div>
              <label htmlFor="checkin-note" className="block text-xs font-semibold text-slate-300 mb-2">
                Context Note (Optional)
              </label>
              <input
                id="checkin-note"
                type="text"
                maxLength={100}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Late night transit ride"
                className="w-full min-h-[44px] rounded-xl bg-[#091020] border border-slate-800 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <button
              type="submit"
              disabled={!activeContactId}
              className="min-h-[48px] w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 disabled:opacity-50 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              {checkIn && checkIn.phase === 'active'
                ? 'Restart Guardian Check-In'
                : 'Start Guardian Check-In'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
