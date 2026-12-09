import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, X, Send, CheckCircle2, Radio, MapPin } from 'lucide-react';
import { TrustedContact } from '../types/guardian';

interface SosCountdownOverlayProps {
  isOpen: boolean;
  phase: 'counting' | 'sending' | 'sent';
  secondsLeft: number;
  totalSeconds: number;
  contacts: TrustedContact[];
  locationIncluded: boolean;
  demoLocation: string;
  onCancel: () => void;
  onSendNow: () => void;
  onOpenReceiver: () => void;
  onOpenInbox: () => void;
  onCloseAfterSend: () => void;
}

export const SosCountdownOverlay: React.FC<SosCountdownOverlayProps> = ({
  isOpen,
  phase,
  secondsLeft,
  totalSeconds,
  contacts,
  locationIncluded,
  demoLocation,
  onCancel,
  onSendNow,
  onOpenReceiver,
  onOpenInbox,
  onCloseAfterSend,
}) => {
  const sosRecipients = contacts.filter((c) => c.notifyOnSos);
  const progress = totalSeconds > 0 ? Math.max(0, Math.min(1, secondsLeft / totalSeconds)) : 0;
  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040812]/90 backdrop-blur-md p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sos-overlay-title"
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md rounded-3xl bg-[#0D1629] border border-slate-800/90 p-6 sm:p-7 shadow-2xl shadow-black/60"
          >
            {phase === 'counting' && (
              <div className="flex flex-col items-center text-center">
                <div className="flex items-center justify-between w-full mb-4">
                  <span className="text-xs font-medium text-rose-300 tracking-wide">
                    Simulated SOS Countdown
                  </span>
                  <button
                    type="button"
                    onClick={onCancel}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
                    aria-label="Cancel SOS countdown"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="relative flex items-center justify-center my-3">
                  <svg className="w-48 h-48 -rotate-90" viewBox="0 0 180 180">
                    <circle
                      cx="90"
                      cy="90"
                      r={radius}
                      fill="none"
                      stroke="rgba(244, 63, 94, 0.16)"
                      strokeWidth="10"
                    />
                    <circle
                      cx="90"
                      cy="90"
                      r={radius}
                      fill="none"
                      stroke="#F43F5E"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      className="transition-[stroke-dashoffset] duration-300 ease-linear"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-mono text-6xl font-bold text-white tabular-nums">
                      {secondsLeft}
                    </span>
                    <span className="text-xs text-slate-400 mt-1">seconds</span>
                  </div>
                </div>

                <h2
                  id="sos-overlay-title"
                  className="text-xl font-bold text-white mt-2 text-balance"
                >
                  Preparing Emergency Alert
                </h2>
                <p className="text-sm text-slate-300 mt-2 max-w-xs leading-relaxed">
                  Delivering simulated alert to{' '}
                  <span className="text-cyan-300 font-medium">
                    {sosRecipients.length > 0
                      ? sosRecipients.map((c) => c.name.split(' ')[0]).join(', ')
                      : 'Internal Alert Inbox'}
                  </span>
                  . Tap Cancel if triggered by mistake.
                </p>

                <div className="w-full mt-5 rounded-2xl bg-[#091020] border border-slate-800/80 px-4 py-3 text-left flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <div className="text-xs text-slate-300">
                    {locationIncluded ? (
                      <>
                        <span className="font-medium text-slate-100">Optional demo location attached:</span>{' '}
                        <span className="text-slate-400">{demoLocation}</span>
                      </>
                    ) : (
                      <span className="text-slate-400">
                        Location sharing is disabled in Privacy Settings. Alert will send without coordinates.
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full mt-6">
                  <button
                    type="button"
                    onClick={onCancel}
                    className="min-h-[48px] w-full rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    Cancel SOS
                  </button>
                  <button
                    type="button"
                    onClick={onSendNow}
                    className="min-h-[48px] w-full rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    Send Now
                  </button>
                </div>
              </div>
            )}

            {phase === 'sending' && (
              <div className="flex flex-col items-center text-center py-6">
                <div className="w-16 h-16 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center mb-4">
                  <Radio className="w-8 h-8 text-cyan-400 animate-pulse" />
                </div>
                <h2 id="sos-overlay-title" className="text-xl font-bold text-white">
                  Routing Internal Alert...
                </h2>
                <p className="text-sm text-slate-300 mt-2 max-w-xs">
                  Simulating encrypted dispatch across the SilentGuardian AI internal network and recording receiver payload.
                </p>
                <div className="w-full mt-6 space-y-2.5 text-left">
                  <div className="flex items-center justify-between text-xs text-slate-300 px-3 py-2.5 rounded-xl bg-[#091020]">
                    <span>Internal Alert Inbox</span>
                    <span className="text-cyan-400 font-medium">Logging...</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-300 px-3 py-2.5 rounded-xl bg-[#091020]">
                    <span>Trusted Contact Receiver</span>
                    <span className="text-violet-300 font-medium">Preparing VoiceAlert</span>
                  </div>
                </div>
              </div>
            )}

            {phase === 'sent' && (
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                </div>
                <p className="text-xs font-medium text-cyan-300">
                  Simulated Demo Delivery Complete
                </p>
                <h2 id="sos-overlay-title" className="text-xl font-bold text-white mt-1 text-balance">
                  Emergency Alert Added to Inbox
                </h2>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                  Your simulated SOS alert is now live in the SilentGuardian AI Internal Alert Network. Open the Receiver Screen to preview what your trusted contact sees and hears.
                </p>

                <div className="w-full mt-5 rounded-2xl bg-[#091020] border border-slate-800 p-4 text-left space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-rose-300 font-medium">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Emergency SOS · Dispatched (Demo)</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Recipients:{' '}
                    {sosRecipients.length > 0
                      ? sosRecipients.map((c) => c.name).join(', ')
                      : 'Demo Network Inbox'}
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 w-full mt-6">
                  <button
                    type="button"
                    onClick={onOpenReceiver}
                    className="min-h-[48px] w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-slate-950 font-bold text-sm transition-all cursor-pointer"
                  >
                    Open Emergency Receiver Screen
                  </button>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={onOpenInbox}
                      className="min-h-[44px] w-full rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium text-sm transition-colors cursor-pointer"
                    >
                      View Inbox
                    </button>
                    <button
                      type="button"
                      onClick={onCloseAfterSend}
                      className="min-h-[44px] w-full rounded-xl border border-slate-700 hover:bg-slate-800/60 text-slate-300 font-medium text-sm transition-colors cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
