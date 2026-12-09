import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  CheckCircle,
  ShieldCheck,
  MapPin,
  Clock,
  X,
  UserCheck,
  AlertTriangle,
} from 'lucide-react';
import { AlertItem, GuardianSettings } from '../types/guardian';
import { formatTimestamp, getAlertStatusLabel, getAlertTypeLabel } from '../utils/formatters';
import { playVoiceAlertPreview, stopVoiceAlert } from '../utils/voiceAlert';

interface ReceiverScreenModalProps {
  alert: AlertItem | null;
  settings: GuardianSettings;
  responderName: string;
  onClose: () => void;
  onAcknowledge: (alertId: string, responder: string) => void;
  onResolve: (alertId: string) => void;
}

export const ReceiverScreenModal: React.FC<ReceiverScreenModalProps> = ({
  alert,
  settings,
  responderName,
  onClose,
  onAcknowledge,
  onResolve,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);

  const handlePlayVoiceAlert = () => {
    if (!alert) return;
    const result = playVoiceAlertPreview({
      soundId: settings.selectedSound,
      senderName: alert.senderName,
      voiceEnabled: settings.voiceAnnouncementEnabled,
      rate: settings.voiceRate,
      onSpeechStart: () => setIsSpeaking(true),
      onSpeechEnd: () => setIsSpeaking(false),
    });

    if (!settings.voiceAnnouncementEnabled) {
      setVoiceFeedback('Tone played (Voice announcement disabled in Settings).');
    } else if (!result.speechSupported) {
      setVoiceFeedback(`Tone played · Transcript: "${result.spokenText}" (Speech API unavailable in this browser).`);
    } else {
      setVoiceFeedback(`Playing alert tone + voice: "${result.spokenText}"`);
    }
  };

  useEffect(() => {
    if (!alert) {
      stopVoiceAlert();
      setIsSpeaking(false);
      setVoiceFeedback(null);
      return;
    }

    if (settings.autoPlayReceiverAudio && alert.status !== 'resolved') {
      const timer = window.setTimeout(() => {
        handlePlayVoiceAlert();
      }, 220);
      return () => {
        window.clearTimeout(timer);
        stopVoiceAlert();
      };
    }
    return () => {
      stopVoiceAlert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alert?.id]);

  return (
    <AnimatePresence>
      {alert && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030712]/90 backdrop-blur-md p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="receiver-screen-title"
        >
          <motion.div
            initial={{ y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 18, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg rounded-3xl bg-[#0D1629] border border-slate-800 shadow-2xl overflow-hidden"
          >
            {/* Header Strip */}
            <div className="flex items-center justify-between px-6 py-4 bg-[#101C33] border-b border-slate-800/80">
              <div>
                <p className="text-xs font-medium text-cyan-300">
                  Trusted Contact Receiver View · Simulated
                </p>
                <h2 id="receiver-screen-title" className="text-base font-bold text-white mt-0.5">
                  SilentGuardian Incoming Alert
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopVoiceAlert();
                  onClose();
                }}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors cursor-pointer"
                aria-label="Close receiver screen"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Alert Summary Card */}
              <div className="rounded-2xl bg-[#091020] border border-slate-800/90 p-5 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                        alert.status === 'resolved'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : alert.type === 'sos'
                          ? 'bg-rose-500/15 text-rose-400'
                          : 'bg-violet-500/15 text-violet-300'
                      }`}
                    >
                      {alert.status === 'resolved' ? (
                        <ShieldCheck className="w-6 h-6" />
                      ) : (
                        <AlertTriangle className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">
                        {getAlertTypeLabel(alert.type)} · {getAlertStatusLabel(alert.status)}
                      </p>
                      <h3 className="text-xl font-bold text-white mt-0.5">
                        {alert.senderName}
                      </h3>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">{alert.note}</p>

                <div className="pt-3 border-t border-slate-800/80 space-y-2.5 text-xs">
                  <div className="flex items-center gap-2.5 text-slate-300">
                    <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span className="tabular-nums">
                      Sent at {formatTimestamp(alert.createdAt)} · Received in SilentGuardian Network
                    </span>
                  </div>

                  <div className="flex items-start gap-2.5 text-slate-300">
                    <MapPin className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                    <span>
                      {alert.locationText
                        ? `${alert.locationText} (Optional Demo Location)`
                        : 'Location omitted by sender privacy settings'}
                    </span>
                  </div>

                  {alert.acknowledgedAt && (
                    <div className="flex items-center gap-2.5 text-emerald-300">
                      <UserCheck className="w-4 h-4 shrink-0" />
                      <span className="tabular-nums">
                        Acknowledged by {alert.acknowledgedBy || responderName} at{' '}
                        {formatTimestamp(alert.acknowledgedAt)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Guardian VoiceAlert Preview Bar */}
              <div className="rounded-2xl bg-[#111C33] border border-cyan-500/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">Guardian VoiceAlert</p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {voiceFeedback ||
                      `Preview: "Emergency alert from ${alert.senderName}."`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handlePlayVoiceAlert}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-200 font-semibold text-xs flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  {isSpeaking ? 'Speaking...' : 'Play VoiceAlert'}
                </button>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  disabled={alert.status === 'acknowledged' || alert.status === 'resolved'}
                  onClick={() => onAcknowledge(alert.id, responderName)}
                  className={`min-h-[48px] px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors ${
                    alert.status === 'acknowledged' || alert.status === 'resolved'
                      ? 'bg-slate-800/70 text-slate-500 cursor-not-allowed'
                      : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 cursor-pointer'
                  }`}
                >
                  <CheckCircle className="w-4 h-4" />
                  {alert.status === 'acknowledged'
                    ? 'Acknowledged'
                    : 'Acknowledge Alert'}
                </button>

                <button
                  type="button"
                  disabled={alert.status === 'resolved'}
                  onClick={() => onResolve(alert.id)}
                  className={`min-h-[48px] px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors ${
                    alert.status === 'resolved'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 cursor-not-allowed'
                      : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  {alert.status === 'resolved' ? 'Resolved · Safe' : 'Mark Safe'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
