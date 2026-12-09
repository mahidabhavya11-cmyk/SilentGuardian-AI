import { AlertStatus, AlertType } from '../types/guardian';

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Just now';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  const diffMs = Date.now() - date.getTime();
  if (Number.isNaN(diffMs)) return 'Just now';
  const diffSec = Math.max(0, Math.floor(diffMs / 1000));
  if (diffSec < 15) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function getAlertTypeLabel(type: AlertType): string {
  switch (type) {
    case 'sos':
      return 'Emergency SOS';
    case 'missed_checkin':
      return 'Missed Check-In';
    case 'checkin_safe':
      return 'Safe Check-In';
  }
}

export function getAlertStatusLabel(status: AlertStatus): string {
  switch (status) {
    case 'delivered':
      return 'Dispatched (Demo)';
    case 'received':
      return 'Received in Network';
    case 'acknowledged':
      return 'Acknowledged';
    case 'resolved':
      return 'Marked Safe · Resolved';
  }
}
