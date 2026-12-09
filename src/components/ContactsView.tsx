import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Pencil,
  Trash2,
  Phone,
  Star,
  X,
  Check,
} from 'lucide-react';
import { TrustedContact } from '../types/guardian';

interface ContactsViewProps {
  contacts: TrustedContact[];
  onAddContact: (contact: Omit<TrustedContact, 'id'>) => void;
  onUpdateContact: (contact: TrustedContact) => void;
  onDeleteContact: (id: string) => void;
}

interface ContactFormState {
  name: string;
  relationship: string;
  phone: string;
  isPrimary: boolean;
  notifyOnSos: boolean;
  notifyOnCheckIn: boolean;
}

const EMPTY_FORM: ContactFormState = {
  name: '',
  relationship: '',
  phone: '',
  isPrimary: false,
  notifyOnSos: true,
  notifyOnCheckIn: true,
};

export const ContactsView: React.FC<ContactsViewProps> = ({
  contacts,
  onAddContact,
  onUpdateContact,
  onDeleteContact,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<ContactFormState>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);

  const openAddForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setIsFormOpen(true);
  };

  const openEditForm = (contact: TrustedContact) => {
    setEditingId(contact.id);
    setForm({
      name: contact.name,
      relationship: contact.relationship,
      phone: contact.phone,
      isPrimary: contact.isPrimary,
      notifyOnSos: contact.notifyOnSos,
      notifyOnCheckIn: contact.notifyOnCheckIn,
    });
    setError(null);
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.relationship.trim() || !form.phone.trim()) {
      setError('Please enter a name, relationship, and phone number.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      relationship: form.relationship.trim(),
      phone: form.phone.trim(),
      isPrimary: form.isPrimary,
      notifyOnSos: form.notifyOnSos,
      notifyOnCheckIn: form.notifyOnCheckIn,
    };

    if (editingId) {
      onUpdateContact({ id: editingId, ...payload });
    } else {
      onAddContact(payload);
    }

    setIsFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-cyan-300">Safety Circle · Local Demo Storage</p>
          <h1 className="text-2xl font-bold text-white mt-0.5">Trusted Contacts</h1>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="min-h-[46px] px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          Add Trusted Contact
        </button>
      </div>

      {/* Contact List */}
      {contacts.length === 0 ? (
        <div className="rounded-3xl bg-[#0D1629] border border-slate-800/90 p-12 text-center space-y-3">
          <Users className="w-10 h-10 text-slate-500 mx-auto" />
          <h2 className="text-base font-semibold text-white">No trusted contacts yet</h2>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Add family members, roommates, or close friends who should receive simulated SOS and missed check-in alerts.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {contacts.map((contact) => (
            <article
              key={contact.id}
              className="rounded-3xl bg-[#0D1629] border border-slate-800/90 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 border border-cyan-500/25 text-cyan-200 font-display font-bold text-base flex items-center justify-center shrink-0">
                      {contact.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-white truncate">
                        {contact.name}
                      </h2>
                      <p className="text-xs text-slate-400 mt-0.5 truncate">
                        {contact.relationship}
                        {contact.isPrimary ? ' · Primary Guardian' : ''}
                      </p>
                    </div>
                  </div>

                  {contact.isPrimary && (
                    <Star className="w-4 h-4 text-cyan-300 fill-cyan-300 shrink-0 mt-1" aria-label="Primary Contact" />
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-300 tabular-nums">
                  <Phone className="w-3.5 h-3.5 text-violet-300 shrink-0" />
                  <span>{contact.phone}</span>
                </div>

                <p className="text-xs text-slate-400">
                  Receives:{' '}
                  <span className="text-slate-200">
                    {[
                      contact.notifyOnSos ? 'Emergency SOS' : null,
                      contact.notifyOnCheckIn ? 'Missed Check-Ins' : null,
                    ]
                      .filter(Boolean)
                      .join(' · ') || 'Manual alerts only'}
                  </span>
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEditForm(contact)}
                  className="min-h-[42px] px-3.5 rounded-xl bg-[#091020] hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5 text-cyan-300" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteContact(contact.id)}
                  className="min-h-[42px] px-3.5 rounded-xl bg-[#091020] hover:bg-rose-500/15 border border-slate-800 hover:border-rose-500/30 text-xs font-medium text-rose-300 flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add / Edit Contact Modal */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-form-title"
        >
          <div className="w-full max-w-md rounded-3xl bg-[#0D1629] border border-slate-800 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 id="contact-form-title" className="text-lg font-bold text-white">
                {editingId ? 'Edit Trusted Contact' : 'Add Trusted Contact'}
              </h2>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                aria-label="Close contact form"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <p className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-200">
                  {error}
                </p>
              )}

              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Jordan Rivera"
                  className="w-full min-h-[44px] rounded-xl bg-[#091020] border border-slate-800 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label htmlFor="contact-rel" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Relationship
                </label>
                <input
                  id="contact-rel"
                  type="text"
                  value={form.relationship}
                  onChange={(e) => setForm((f) => ({ ...f, relationship: e.target.value }))}
                  placeholder="e.g. Sister, Partner, Neighbor"
                  className="w-full min-h-[44px] rounded-xl bg-[#091020] border border-slate-800 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label htmlFor="contact-phone" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Phone Number
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="+1 (415) 555-0199"
                  className="w-full min-h-[44px] rounded-xl bg-[#091020] border border-slate-800 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 tabular-nums"
                />
              </div>

              <div className="space-y-2.5 pt-1">
                <label className="flex items-center justify-between gap-3 rounded-xl bg-[#091020] border border-slate-800 px-3.5 py-2.5 cursor-pointer">
                  <span className="text-xs font-medium text-slate-200">Primary Guardian Contact</span>
                  <input
                    type="checkbox"
                    checked={form.isPrimary}
                    onChange={(e) => setForm((f) => ({ ...f, isPrimary: e.target.checked }))}
                    className="w-4 h-4 accent-cyan-400"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 rounded-xl bg-[#091020] border border-slate-800 px-3.5 py-2.5 cursor-pointer">
                  <span className="text-xs font-medium text-slate-200">Include in Emergency SOS</span>
                  <input
                    type="checkbox"
                    checked={form.notifyOnSos}
                    onChange={(e) => setForm((f) => ({ ...f, notifyOnSos: e.target.checked }))}
                    className="w-4 h-4 accent-cyan-400"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 rounded-xl bg-[#091020] border border-slate-800 px-3.5 py-2.5 cursor-pointer">
                  <span className="text-xs font-medium text-slate-200">Include in Missed Check-Ins</span>
                  <input
                    type="checkbox"
                    checked={form.notifyOnCheckIn}
                    onChange={(e) => setForm((f) => ({ ...f, notifyOnCheckIn: e.target.checked }))}
                    className="w-4 h-4 accent-cyan-400"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="min-h-[46px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[46px] rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  {editingId ? 'Save Changes' : 'Save Contact'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
