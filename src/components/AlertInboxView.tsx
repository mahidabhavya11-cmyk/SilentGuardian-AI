import React, { useState } from 'react';
import {
  Inbox,
  ShieldAlert,
  Timer,
  ShieldCheck,
  MapPin,
  Clock,
  CheckCircle,
  Eye,
} from 'lucide-react';
import { AlertItem } from '../types/guardian';
import {
  formatRelativeTime,
  formatTimestamp,
  getAlertStatusLabel,
  getAlertTypeLabel,
} from '../utils/formatters';

interface AlertInboxViewProps {
  alerts: AlertItem[];
  responderName: string;
  onOpenReceiver: (alert: AlertItem) => void;
  onAcknowledge: (alertId: string, responder: string) => void;
  onResolve: (alertId: string) => void;
}

type InboxFilter = 'all' | 'sos' | 'checkin' | 'unresolved';

export const AlertInboxView: React.FC<AlertInboxViewProps> = ({
  alerts,
  responderName,
  onOpenReceiver,
  onAcknowledge,
  onResolve,
}) => {
  const [filter, setFilter] = useState<InboxFilter>('all');

  const filteredAlerts = alerts.filter((alert) => {
    if (filter === 'sos') return alert.type === 'sos';
    if (filter === 'checkin')
      return alert.type === 'missed_checkin' || alert.type === 'checkin_safe';
    if (filter === 'unresolved') return alert.status !== 'resolved';
    return true;
  });

  const unresolvedCount = alerts.filter((a) => a.status !== 'resolved').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-cyan-300">
            SilentGuardian Internal Alert Network · Simulated Inbox
          </p>
          <h1 className="text-2xl font-bold text-white mt-0.5">Alert Inbox & History</h1>
        </div>

        {/* Filter Segmented Control */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0D1629] border border-slate-800 overflow-x-auto">
          {(
            [
              { id: 'all', label: `All (${alerts.length})` },
              { id: 'unresolved', label: `Active (${unresolvedCount})` },
              { id: 'sos', label: 'SOS' },
              { id: 'checkin', label: 'Check-Ins' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scope Clarification */}
      <div className="rounded-2xl bg-[#0D1629] border border-slate-800/80 px-4 py-3 text-xs text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span>
          Alerts are delivered exclusively inside SilentGuardian AI&apos;s internal inbox for demonstration — not via SMS, WhatsApp, or external messengers.
        </span>
        <span className="text-cyan-300 font-medium whitespace-nowrap">
          Local Demo Storage
        </span>
      </div>

      {filteredAlerts.length === 0 ? (
        <div className="rounded-3xl bg-[#0D1629] border border-slate-800/90 p-12 text-center">
          <Inbox className="w-10 h-10 text-slate-500 mx-auto mb-3" />
          <h2 className="text-base font-semibold text-white">No matching alerts</h2>
          <p className="text-xs text-slate-400 mt-1">
            Trigger an SOS or check-in to watch simulated internal alerts appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAlerts.map((alert) => {
            const stepIndex =
              alert.status === 'resolved'
                ? 3
                : alert.status === 'acknowledged'
                ? 2
                : alert.status === 'received'
                ? 1
                : 0;

            return (
              <article
                key={alert.id}
                className="rounded-3xl bg-[#0D1629] border border-slate-800/90 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                        alert.status === 'resolved'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : alert.type === 'sos'
                          ? 'bg-rose-500/15 text-rose-400'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {alert.status === 'resolved' ? (
                        <ShieldCheck className="w-5 h-5" />
                      ) : alert.type === 'sos' ? (
                        <ShieldAlert className="w-5 h-5" />
                      ) : (
                        <Timer className="w-5 h-5" />
                      )}
                    </div>

                    <div className="space-y-1">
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
                        <span className="text-slate-300 font-medium">
                          {getAlertStatusLabel(alert.status)}
                        </span>
                        <span className="text-slate-600" aria-hidden="true">·</span>
                        <span className="text-slate-400 tabular-nums">
                          {formatRelativeTime(alert.createdAt)} ({formatTimestamp(alert.createdAt)})
                        </span>
                      </div>

                      <h2 className="text-base font-bold text-white">
                        From {alert.senderName} → {alert.recipientNames.join(', ')}
                      </h2>
                      <p className="text-sm text-slate-300">{alert.note}</p>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenReceiver(alert)}
                      className="min-h-[42px] px-3.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-200 font-semibold text-xs flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Receiver Screen
                    </button>

                    {alert.status !== 'acknowledged' && alert.status !== 'resolved' && (
                      <button
                        type="button"
                        onClick={() => onAcknowledge(alert.id, responderName)}
                        className="min-h-[42px] px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <CheckCircle className="w-3.5 h-3.5 text-cyan-300" />
                        Acknowledge
                      </button>
                    )}

                    {alert.status !== 'resolved' && (
                      <button
                        type="button"
                        onClick={() => onResolve(alert.id)}
                        className="min-h-[42px] px-3.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-200 font-medium text-xs flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Mark Safe
                      </button>
                    )}
                  </div>
                </div>

                {/* Metadata & Lifecycle Timeline */}
                <div className="pt-3 border-t border-slate-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                      {alert.locationText
                        ? `${alert.locationText} (Demo)`
                        : 'Location omitted per privacy preference'}
                    </span>
                    {alert.acknowledgedAt && (
                      <span className="inline-flex items-center gap-1.5 text-cyan-300 tabular-nums">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        Ack by {alert.acknowledgedBy || responderName} at{' '}
                        {formatTimestamp(alert.acknowledgedAt)}
                      </span>
                    )}
                  </div>

                  {/* Delivery Lifecycle Steps */}
                  <div className="grid grid-cols-4 gap-1.5 w-full lg:w-80 text-[11px]">
                    {['Dispatched', 'Received', 'Acknowledged', 'Resolved'].map(
                      (stepLabel, idx) => {
                        const completed = idx <= stepIndex;
                        return (
                          <div key={stepLabel} className="space-y-1">
                            <div
                              className={`h-1.5 rounded-full ${
                                completed
                                  ? idx === 3
                                    ? 'bg-emerald-400'
                                    : 'bg-cyan-400'
                                  : 'bg-slate-800'
                              }`}
                            />
                            <p
                              className={`truncate ${
                                completed ? 'text-slate-200 font-medium' : 'text-slate-500'
                              }`}
                            >
                              {stepLabel}
                            </p>
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
