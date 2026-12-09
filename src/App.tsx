import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  Shield,
  Home,
  Timer,
  Inbox,
  Users,
  Settings,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';
import {
  AlertItem,
  AppTab,
  CheckInSession,
  GuardianSettings,
  TrustedContact,
  UserProfile,
} from './types/guardian';
import {
  createInitialDemoAlerts,
  DEFAULT_CONTACTS,
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
} from './data/demoData';
import { playCountdownTick, playEmergencySound } from './utils/voiceAlert';
import { HomeDashboard } from './components/HomeDashboard';
import { CheckInView } from './components/CheckInView';
import { AlertInboxView } from './components/AlertInboxView';
import { ContactsView } from './components/ContactsView';
import { SettingsView } from './components/SettingsView';
import { SosCountdownOverlay } from './components/SosCountdownOverlay';
import { ReceiverScreenModal } from './components/ReceiverScreenModal';

const STORAGE_KEYS = {
  profile: 'sg_profile_v1',
  settings: 'sg_settings_v1',
  contacts: 'sg_contacts_v1',
  alerts: 'sg_alerts_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [profile, setProfile] = useState<UserProfile>(() =>
    readStorage(STORAGE_KEYS.profile, DEFAULT_PROFILE)
  );
  const [settings, setSettings] = useState<GuardianSettings>(() =>
    readStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [contacts, setContacts] = useState<TrustedContact[]>(() =>
    readStorage(STORAGE_KEYS.contacts, DEFAULT_CONTACTS)
  );
  const [alerts, setAlerts] = useState<AlertItem[]>(() =>
    readStorage(STORAGE_KEYS.alerts, createInitialDemoAlerts())
  );

  // Check-in session state
  const [checkIn, setCheckIn] = useState<CheckInSession | null>(null);
  const [latestMissedAlertId, setLatestMissedAlertId] = useState<string | null>(null);

  // SOS overlay state
  const [sosOpen, setSosOpen] = useState(false);
  const [sosPhase, setSosPhase] = useState<'counting' | 'sending' | 'sent'>('counting');
  const [sosSecondsLeft, setSosSecondsLeft] = useState(settings.sosCountdownSeconds);
  const [latestSosAlertId, setLatestSosAlertId] = useState<string | null>(null);

  // Receiver modal state
  const [receiverAlertId, setReceiverAlertId] = useState<string | null>(null);

  // Transient confirmation banner
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3600);
  }, []);

  // Persist core user/demo state to localStorage
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.contacts, JSON.stringify(contacts));
  }, [contacts]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.alerts, JSON.stringify(alerts));
  }, [alerts]);

  // Dispatch SOS Alert into Internal Alert Inbox
  const dispatchSosAlert = useCallback(() => {
    setSosPhase('sending');
    const sosRecipients = contacts.filter((c) => c.notifyOnSos);
    const recipientNames =
      sosRecipients.length > 0
        ? sosRecipients.map((c) => c.name)
        : ['SilentGuardian Demo Inbox'];

    const newAlertId = `alert-sos-${Date.now()}`;
    const newAlert: AlertItem = {
      id: newAlertId,
      type: 'sos',
      senderName: profile.fullName.trim() || 'Maya Lin',
      recipientNames,
      createdAt: new Date().toISOString(),
      status: 'received',
      locationText: settings.shareLocationWithPermission
        ? settings.demoLocationLabel
        : null,
      note:
        profile.safetyNote.trim() ||
        'Emergency SOS activated via SilentGuardian AI.',
      isSimulated: true,
    };

    window.setTimeout(() => {
      setAlerts((prev) => [newAlert, ...prev]);
      setLatestSosAlertId(newAlertId);
      setSosPhase('sent');
      playEmergencySound(settings.selectedSound);
    }, 850);
  }, [contacts, profile, settings]);

  // SOS Countdown Effect
  useEffect(() => {
    if (!sosOpen || sosPhase !== 'counting') return;

    if (sosSecondsLeft <= 0) {
      dispatchSosAlert();
      return;
    }

    playCountdownTick(sosSecondsLeft);

    const timer = window.setTimeout(() => {
      setSosSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [sosOpen, sosPhase, sosSecondsLeft, dispatchSosAlert]);

  const handleTriggerSos = () => {
    setSosSecondsLeft(settings.sosCountdownSeconds);
    setSosPhase('counting');
    setSosOpen(true);
  };

  const handleCancelSos = () => {
    setSosOpen(false);
    setSosPhase('counting');
    showToast('Emergency SOS countdown canceled.');
  };

  // Dispatch Missed Check-In Alert
  const dispatchMissedCheckInAlert = useCallback(
    (session: CheckInSession) => {
      const alertId = `alert-missed-${Date.now()}`;
      const newAlert: AlertItem = {
        id: alertId,
        type: 'missed_checkin',
        senderName: profile.fullName.trim() || 'Maya Lin',
        recipientNames: [session.contactName],
        createdAt: new Date().toISOString(),
        status: 'received',
        locationText: settings.shareLocationWithPermission
          ? settings.demoLocationLabel
          : null,
        note: `Missed check-in (${session.note}). Verification window expired without confirmation.`,
        isSimulated: true,
      };
      setAlerts((prev) => [newAlert, ...prev]);
      setLatestMissedAlertId(alertId);
      playEmergencySound('gentle_checkin');
      showToast(`Simulated missed check-in alert sent to ${session.contactName}.`);
    },
    [profile.fullName, settings.demoLocationLabel, settings.shareLocationWithPermission, showToast]
  );

  // Guardian Check-In Countdown Loop
  useEffect(() => {
    if (!checkIn) return;
    if (checkIn.phase !== 'active' && checkIn.phase !== 'missed_verification') return;

    const timer = window.setInterval(() => {
      setCheckIn((prev) => {
        if (!prev) return null;

        if (prev.phase === 'active') {
          if (prev.remainingSeconds <= 1) {
            playEmergencySound('gentle_checkin');
            return {
              ...prev,
              remainingSeconds: 0,
              phase: 'missed_verification',
              verificationRemainingSeconds: 15,
            };
          }
          return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
        }

        if (prev.phase === 'missed_verification') {
          if (prev.verificationRemainingSeconds <= 1) {
            const escalated: CheckInSession = {
              ...prev,
              verificationRemainingSeconds: 0,
              phase: 'alert_sent',
            };
            window.setTimeout(() => dispatchMissedCheckInAlert(escalated), 0);
            return escalated;
          }
          return {
            ...prev,
            verificationRemainingSeconds: prev.verificationRemainingSeconds - 1,
          };
        }

        return prev;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [checkIn?.phase, dispatchMissedCheckInAlert]);

  const handleStartCheckIn = ({
    contactId,
    durationSeconds,
    note,
  }: {
    contactId: string;
    durationSeconds: number;
    note: string;
  }) => {
    const contact = contacts.find((c) => c.id === contactId) || contacts[0];
    if (!contact) return;

    setLatestMissedAlertId(null);
    setCheckIn({
      id: `checkin-${Date.now()}`,
      contactId: contact.id,
      contactName: contact.name,
      durationSeconds,
      remainingSeconds: durationSeconds,
      verificationRemainingSeconds: 15,
      note,
      phase: 'active',
      startedAt: new Date().toISOString(),
    });
    showToast(`Guardian Check-In started for ${contact.name}.`);
  };

  const handleQuickStartDemoCheckIn = () => {
    const target = contacts.find((c) => c.notifyOnCheckIn) || contacts[0];
    if (!target) {
      setActiveTab('contacts');
      return;
    }
    handleStartCheckIn({
      contactId: target.id,
      durationSeconds: 10,
      note: '10-second demo safety check-in',
    });
  };

  const handleMarkCheckInSafe = () => {
    if (!checkIn) return;
    const safeAlert: AlertItem = {
      id: `alert-safe-${Date.now()}`,
      type: 'checkin_safe',
      senderName: profile.fullName.trim() || 'Maya Lin',
      recipientNames: [checkIn.contactName],
      createdAt: new Date().toISOString(),
      status: 'resolved',
      locationText: null,
      note: `Confirmed safe for check-in: "${checkIn.note}".`,
      resolvedAt: new Date().toISOString(),
      isSimulated: true,
    };
    setAlerts((prev) => [safeAlert, ...prev]);
    setCheckIn(null);
    showToast("Marked safe — check-in completed.");
  };

  const handleSimulateMissed = () => {
    if (!checkIn) return;
    playEmergencySound('gentle_checkin');
    setCheckIn({
      ...checkIn,
      remainingSeconds: 0,
      phase: 'missed_verification',
      verificationRemainingSeconds: 15,
    });
  };

  const handleEscalateMissedNow = () => {
    if (!checkIn) return;
    const escalated: CheckInSession = {
      ...checkIn,
      verificationRemainingSeconds: 0,
      phase: 'alert_sent',
    };
    setCheckIn(escalated);
    dispatchMissedCheckInAlert(escalated);
  };

  // Alert status updates
  const handleAcknowledgeAlert = (alertId: string, responder: string) => {
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId
          ? {
              ...a,
              status: 'acknowledged',
              acknowledgedAt: new Date().toISOString(),
              acknowledgedBy: responder,
            }
          : a
      )
    );
    showToast('Alert acknowledged by trusted contact.');
  };

  const handleResolveAlert = (alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId
          ? {
              ...a,
              status: 'resolved',
              acknowledgedAt: a.acknowledgedAt || new Date().toISOString(),
              acknowledgedBy: a.acknowledgedBy || contacts[0]?.name || 'Trusted Contact',
              resolvedAt: new Date().toISOString(),
            }
          : a
      )
    );
    showToast('Alert marked safe and resolved.');
  };

  // Contact CRUD
  const handleAddContact = (contactData: Omit<TrustedContact, 'id'>) => {
    const newContact: TrustedContact = {
      ...contactData,
      id: `contact-${Date.now()}`,
    };
    setContacts((prev) => {
      const updated = contactData.isPrimary
        ? prev.map((c) => ({ ...c, isPrimary: false }))
        : prev;
      return [newContact, ...updated];
    });
    showToast(`Added ${contactData.name} to Trusted Contacts.`);
  };

  const handleUpdateContact = (updatedContact: TrustedContact) => {
    setContacts((prev) =>
      prev.map((c) => {
        if (c.id === updatedContact.id) return updatedContact;
        if (updatedContact.isPrimary) return { ...c, isPrimary: false };
        return c;
      })
    );
    showToast(`Updated ${updatedContact.name}.`);
  };

  const handleDeleteContact = (id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
    showToast('Contact removed.');
  };

  const handleResetDemoData = () => {
    setProfile(DEFAULT_PROFILE);
    setSettings(DEFAULT_SETTINGS);
    setContacts(DEFAULT_CONTACTS);
    setAlerts(createInitialDemoAlerts());
    setCheckIn(null);
    setLatestMissedAlertId(null);
    setLatestSosAlertId(null);
    showToast('Demo data restored.');
  };

  const unresolvedCount = alerts.filter((a) => a.status !== 'resolved').length;
  const primaryResponder = contacts.find((c) => c.isPrimary)?.name || contacts[0]?.name || 'Mom (Elena Lin)';
  const receiverAlert = alerts.find((a) => a.id === receiverAlertId) || null;
  const latestSosAlert = alerts.find((a) => a.id === latestSosAlertId) || null;
  const latestMissedAlert = alerts.find((a) => a.id === latestMissedAlertId) || null;

  const navItems: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'checkin', label: 'Check-In', icon: Timer },
    { id: 'inbox', label: 'Inbox', icon: Inbox, count: unresolvedCount },
    { id: 'contacts', label: 'Contacts', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#070C18] text-slate-100 flex flex-col lg:flex-row">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex lg:flex-col lg:w-68 lg:fixed lg:inset-y-0 bg-[#0A1020] border-r border-slate-800/80 p-5 justify-between z-30">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2 pt-1">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center text-slate-950 shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-base font-bold text-white leading-tight truncate">
                SilentGuardian AI
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                Personal Safety Prototype
              </p>
            </div>
          </div>

          <nav className="space-y-1.5" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full min-h-[46px] px-3.5 rounded-xl flex items-center justify-between text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${active ? 'text-cyan-300' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span className="font-mono text-xs font-semibold text-cyan-300 tabular-nums">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={handleTriggerSos}
            className="w-full min-h-[48px] px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-lg shadow-rose-950/50"
          >
            <ShieldAlert className="w-4 h-4" />
            Trigger SOS ({settings.sosCountdownSeconds}s)
          </button>
          <p className="text-[11px] text-slate-400 px-1 leading-relaxed">
            Simulated web prototype · Local demo storage only.
          </p>
        </div>
      </aside>

      {/* Mobile Compact Top Header */}
      <header className="lg:hidden sticky top-0 z-30 h-13 bg-[#0A1020]/95 backdrop-blur-md border-b border-slate-800/80 px-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-2.5 min-w-0 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center text-slate-950 shrink-0">
            <Shield className="w-4 h-4" />
          </div>
          <span className="font-display text-sm font-bold text-white whitespace-nowrap truncate">
            SilentGuardian AI
          </span>
        </button>

        <button
          type="button"
          onClick={handleTriggerSos}
          className="min-h-[38px] px-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          SOS
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-68 pb-24 lg:pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* Toast Feedback Banner */}
          {toastMessage && (
            <div
              role="status"
              className="mb-5 rounded-2xl bg-[#0D1629] border border-cyan-500/40 px-4 py-3 text-xs sm:text-sm text-cyan-100 flex items-center gap-2.5 shadow-lg"
            >
              <CheckCircle2 className="w-4 h-4 text-cyan-300 shrink-0" />
              <span>{toastMessage}</span>
            </div>
          )}

          {activeTab === 'home' && (
            <HomeDashboard
              profile={profile}
              settings={settings}
              contacts={contacts}
              alerts={alerts}
              checkIn={checkIn}
              onTriggerSos={handleTriggerSos}
              onNavigate={setActiveTab}
              onMarkCheckInSafe={handleMarkCheckInSafe}
              onQuickStartDemoCheckIn={handleQuickStartDemoCheckIn}
              onOpenReceiver={(alert) => setReceiverAlertId(alert.id)}
            />
          )}

          {activeTab === 'checkin' && (
            <CheckInView
              contacts={contacts}
              checkIn={checkIn}
              latestMissedAlert={latestMissedAlert}
              onStartCheckIn={handleStartCheckIn}
              onMarkSafe={handleMarkCheckInSafe}
              onSimulateMissed={handleSimulateMissed}
              onEscalateMissedNow={handleEscalateMissedNow}
              onResetCheckIn={() => setCheckIn(null)}
              onOpenReceiver={(alert) => setReceiverAlertId(alert.id)}
            />
          )}

          {activeTab === 'inbox' && (
            <AlertInboxView
              alerts={alerts}
              responderName={primaryResponder}
              onOpenReceiver={(alert) => setReceiverAlertId(alert.id)}
              onAcknowledge={handleAcknowledgeAlert}
              onResolve={handleResolveAlert}
            />
          )}

          {activeTab === 'contacts' && (
            <ContactsView
              contacts={contacts}
              onAddContact={handleAddContact}
              onUpdateContact={handleUpdateContact}
              onDeleteContact={handleDeleteContact}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              profile={profile}
              settings={settings}
              contacts={contacts}
              onUpdateProfile={setProfile}
              onUpdateSettings={setSettings}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#0A1020]/95 backdrop-blur-md border-t border-slate-800/90 grid grid-cols-5 items-center px-1"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[48px] flex flex-col items-center justify-center rounded-xl transition-colors cursor-pointer relative ${
                active ? 'text-cyan-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium tracking-tight mt-1 whitespace-nowrap">
                {item.label}
              </span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span className="absolute top-1.5 right-3 font-mono text-[10px] font-bold text-cyan-300 tabular-nums">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* SOS Countdown & Simulated Dispatch Overlay */}
      <SosCountdownOverlay
        isOpen={sosOpen}
        phase={sosPhase}
        secondsLeft={sosSecondsLeft}
        totalSeconds={settings.sosCountdownSeconds}
        contacts={contacts}
        locationIncluded={settings.shareLocationWithPermission}
        demoLocation={settings.demoLocationLabel}
        onCancel={handleCancelSos}
        onSendNow={() => {
          setSosSecondsLeft(0);
          dispatchSosAlert();
        }}
        onOpenReceiver={() => {
          setSosOpen(false);
          if (latestSosAlert) {
            setReceiverAlertId(latestSosAlert.id);
          } else if (alerts[0]) {
            setReceiverAlertId(alerts[0].id);
          }
        }}
        onOpenInbox={() => {
          setSosOpen(false);
          setActiveTab('inbox');
        }}
        onCloseAfterSend={() => setSosOpen(false)}
      />

      {/* Simulated Emergency Receiver Modal */}
      <ReceiverScreenModal
        alert={receiverAlert}
        settings={settings}
        responderName={primaryResponder}
        onClose={() => setReceiverAlertId(null)}
        onAcknowledge={handleAcknowledgeAlert}
        onResolve={handleResolveAlert}
      />
    </div>
  );
}
