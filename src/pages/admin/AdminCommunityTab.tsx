import React, { useEffect, useState } from 'react';
import { Archive, Plus, Save, Trash2, Upload } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { usePortal } from '../../context/PortalContext';
import { useToast } from '../../context/ToastContext';
import {
  deleteAnnouncement,
  deleteStudentLeader,
  getAllEnquiries,
  getAnnouncements,
  getAuditLogs,
  getDepartments,
  getLeadershipPositions,
  getStudentLeaders,
  updateEnquiry,
  updateInstitutionSettings,
  uploadPortalMedia,
  upsertAnnouncement,
  upsertStudentLeader,
} from '../../lib/api';
import { formatDateTime } from '../../lib/format';
import type {
  Announcement,
  AnnouncementCategory,
  AuditLog,
  ContactEnquiry,
  Department,
  EnquiryStatus,
  InstitutionSettings,
  LeadershipPosition,
  StudentLeader,
} from '../../types/portal';

export const AdminLeadershipTab: React.FC = () => {
  const { showToast } = useToast();
  const [positions, setPositions] = useState<LeadershipPosition[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [leaders, setLeaders] = useState<StudentLeader[]>([]);
  const [editing, setEditing] = useState<Partial<StudentLeader>>({
    position_id: '',
    full_name: '',
    photo_url: '',
    department_id: '',
    academic_level: 300,
    session_tenure: '2025/2026 Tenure',
    biography: '',
    is_archived: false,
    is_published: true,
  });

  const load = async () => {
    const [pos, dept, ldr] = await Promise.all([
      getLeadershipPositions(),
      getDepartments(),
      getStudentLeaders(true),
    ]);
    setPositions(pos);
    setDepartments(dept);
    setLeaders(ldr);
    setEditing((e) => ({
      ...e,
      position_id: e.position_id || pos[0]?.id || '',
      department_id: e.department_id || dept[0]?.id || '',
    }));
  };

  useEffect(() => {
    load();
  }, []);

  const posMap = new Map(positions.map((p) => [p.id, p]));

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadPortalMedia(file, 'leaders');
      setEditing((prev) => ({ ...prev, photo_url: url }));
      showToast('Leader photo uploaded.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing.position_id || !editing.full_name || !editing.session_tenure) return;
    await upsertStudentLeader({
      ...editing,
      position_id: editing.position_id,
      full_name: editing.full_name,
      session_tenure: editing.session_tenure,
    });
    setEditing({
      position_id: positions[0]?.id || '',
      full_name: '',
      photo_url: '',
      department_id: departments[0]?.id || '',
      academic_level: 300,
      session_tenure: '2025/2026 Tenure',
      biography: '',
      is_archived: false,
      is_published: true,
    });
    await load();
    showToast('Student leader saved.');
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <h1 className="font-serif text-3xl font-bold text-[#0B1D3A]">
          Manage Student Leadership &amp; Union
        </h1>
        <form onSubmit={handleSave} className="grid grid-cols-1 gap-3 rounded-lg bg-[#F5F7FB] p-4 text-xs sm:grid-cols-3">
          <select
            value={editing.position_id || ''}
            onChange={(e) => setEditing({ ...editing, position_id: e.target.value })}
            className="rounded border border-slate-300 bg-white px-3 py-2"
          >
            {positions.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Leader Full Name"
            value={editing.full_name || ''}
            onChange={(e) => setEditing({ ...editing, full_name: e.target.value })}
            className="rounded border border-slate-300 bg-white px-3 py-2"
          />
          <input
            type="text"
            required
            placeholder="Tenure (e.g. 2025/2026 Tenure)"
            value={editing.session_tenure || ''}
            onChange={(e) => setEditing({ ...editing, session_tenure: e.target.value })}
            className="rounded border border-slate-300 bg-white px-3 py-2"
          />
          <select
            value={editing.department_id || ''}
            onChange={(e) => setEditing({ ...editing, department_id: e.target.value })}
            className="rounded border border-slate-300 bg-white px-3 py-2"
          >
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Level (e.g. 400)"
            value={editing.academic_level || 300}
            onChange={(e) => setEditing({ ...editing, academic_level: Number(e.target.value) })}
            className="rounded border border-slate-300 bg-white px-3 py-2"
          />
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded border border-slate-300 bg-white px-3 py-2 font-semibold">
            <Upload className="h-3.5 w-3.5 text-[#174A8B]" />
            <span>{editing.photo_url ? 'Change Photo' : 'Upload Photo'}</span>
            <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
          </label>
          <textarea
            rows={2}
            placeholder="Short biography..."
            value={editing.biography || ''}
            onChange={(e) => setEditing({ ...editing, biography: e.target.value })}
            className="sm:col-span-2 rounded border border-slate-300 bg-white px-3 py-2"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded bg-[#0B1D3A] px-4 py-2 font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5 text-[#C9A85C]" />
            <span>{editing.id ? 'Update Leader' : 'Save Leader'}</span>
          </button>
        </form>

        <div className="divide-y divide-slate-100 text-xs">
          {leaders.map((l) => (
            <div key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="font-bold text-[#0B1D3A]">
                  {l.full_name} {l.is_archived && '(Archived)'}
                </p>
                <p className="text-[#174A8B]">
                  {posMap.get(l.position_id)?.title} • {l.session_tenure}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(l)}
                  className="rounded border border-slate-300 px-2.5 py-1 font-semibold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await upsertStudentLeader({ ...l, is_archived: !l.is_archived });
                    await load();
                  }}
                  className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 font-semibold"
                >
                  <Archive className="h-3 w-3" />
                  <span>{l.is_archived ? 'Restore' : 'Archive'}</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteStudentLeader(l.id);
                    await load();
                  }}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AdminAnnouncementsTab: React.FC = () => {
  const { showToast } = useToast();
  const [items, setItems] = useState<Announcement[]>([]);
  const [form, setForm] = useState({
    title: '',
    category: 'general' as AnnouncementCategory,
    content: '',
    is_important: false,
  });

  const load = () => getAnnouncements(true).then(setItems);
  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await upsertAnnouncement({ ...form, is_published: true });
    setForm({ title: '', category: 'general', content: '', is_important: false });
    await load();
    showToast('Announcement published.');
  };

  return (
    <div className="animate-fade-in rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
      <h1 className="font-serif text-3xl font-bold text-[#0B1D3A]">Announcements</h1>
      <form onSubmit={handleAdd} className="space-y-3 rounded-lg bg-[#F5F7FB] p-4 text-xs">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Announcement Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="sm:col-span-2 rounded border border-slate-300 bg-white px-3 py-2"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value as AnnouncementCategory })}
            className="rounded border border-slate-300 bg-white px-3 py-2"
          >
            <option value="academic">Academic</option>
            <option value="registration">Registration</option>
            <option value="examination">Examination</option>
            <option value="payment">Payment</option>
            <option value="union">Students&apos; Union</option>
            <option value="general">General</option>
          </select>
        </div>
        <textarea
          rows={3}
          required
          placeholder="Announcement content..."
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          className="w-full rounded border border-slate-300 bg-white px-3 py-2"
        />
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 font-semibold">
            <input
              type="checkbox"
              checked={form.is_important}
              onChange={(e) => setForm({ ...form, is_important: e.target.checked })}
            />
            Mark as Important Notice
          </label>
          <button type="submit" className="rounded bg-[#0B1D3A] px-5 py-2 font-semibold text-white">
            Publish Announcement
          </button>
        </div>
      </form>

      <div className="divide-y divide-slate-100 text-xs">
        {items.map((a) => (
          <div key={a.id} className="flex items-start justify-between gap-4 py-3">
            <div>
              <p className="font-bold text-[#0B1D3A]">{a.title}</p>
              <p className="mt-0.5 text-slate-600">{a.content}</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await deleteAnnouncement(a.id);
                await load();
              }}
              className="text-red-600 hover:text-red-800"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminEnquiriesTab: React.FC = () => {
  const [list, setList] = useState<ContactEnquiry[]>([]);
  const load = () => getAllEnquiries().then(setList);
  useEffect(() => {
    load();
  }, []);

  return (
    <div className="animate-fade-in rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
      <h1 className="font-serif text-3xl font-bold text-[#0B1D3A]">Contact Enquiries</h1>
      {list.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">No enquiries submitted yet.</p>
      ) : (
        <div className="space-y-3">
          {list.map((e) => (
            <div key={e.id} className="rounded-lg border border-slate-200 bg-[#F5F7FB] p-4 text-xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-[#0B1D3A]">{e.subject}</span> — {e.full_name} (
                  {e.email})
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={e.status} />
                  <select
                    value={e.status}
                    onChange={async (ev) => {
                      await updateEnquiry(e.id, { status: ev.target.value as EnquiryStatus });
                      await load();
                    }}
                    className="rounded border border-slate-300 bg-white px-2 py-1"
                  >
                    <option value="new">New</option>
                    <option value="in_review">In Review</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
              </div>
              <p className="text-[#202B3C]/80">{e.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const AdminSettingsTab: React.FC = () => {
  const { settings, refreshSettings } = usePortal();
  const { showToast } = useToast();
  const [form, setForm] = useState<InstitutionSettings>(settings);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateInstitutionSettings(form);
    await refreshSettings();
    showToast('Institutional settings saved.');
  };

  return (
    <form onSubmit={handleSave} className="animate-fade-in rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4 text-xs">
      <h1 className="font-serif text-3xl font-bold text-[#0B1D3A]">
        Institutional Information &amp; Settings
      </h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block font-semibold">Institution Name</label>
          <input
            type="text"
            value={form.institution_name}
            onChange={(e) => setForm({ ...form, institution_name: e.target.value })}
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block font-semibold">Official Email</label>
          <input
            type="email"
            value={form.official_email}
            onChange={(e) => setForm({ ...form, official_email: e.target.value })}
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block font-semibold">Official Phone</label>
          <input
            type="text"
            value={form.official_phone}
            onChange={(e) => setForm({ ...form, official_phone: e.target.value })}
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block font-semibold">Campus Address</label>
          <input
            type="text"
            value={form.institution_address}
            onChange={(e) => setForm({ ...form, institution_address: e.target.value })}
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block font-semibold">About Institution</label>
        <textarea
          rows={3}
          value={form.about_intro}
          onChange={(e) => setForm({ ...form, about_intro: e.target.value })}
          className="w-full rounded border border-slate-300 px-3 py-2"
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block font-semibold">Mission Statement</label>
          <textarea
            rows={3}
            value={form.mission_statement}
            onChange={(e) => setForm({ ...form, mission_statement: e.target.value })}
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block font-semibold">Vision Statement</label>
          <textarea
            rows={3}
            value={form.vision_statement}
            onChange={(e) => setForm({ ...form, vision_statement: e.target.value })}
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </div>
      </div>

      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded bg-[#0B1D3A] px-5 py-2.5 font-semibold text-white"
      >
        <Save className="h-4 w-4 text-[#C9A85C]" />
        Save Institutional Settings
      </button>
    </form>
  );
};

export const AdminAuditLogsTab: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  useEffect(() => {
    getAuditLogs().then(setLogs);
  }, []);

  return (
    <div className="animate-fade-in rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
      <h1 className="font-serif text-3xl font-bold text-[#0B1D3A]">Security &amp; Audit Trail</h1>
      <p className="text-xs text-slate-600">
        Immutable record of student approvals, official record changes, result updates, and payment
        verifications.
      </p>
      {logs.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-500">No audit events recorded yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 font-bold uppercase text-[#174A8B]">
                <th className="py-2 pr-3">Timestamp</th>
                <th className="py-2 pr-3">Actor</th>
                <th className="py-2 pr-3">Action</th>
                <th className="py-2 pr-3">Table</th>
                <th className="py-2">Record ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="py-2.5 pr-3 text-slate-500">{formatDateTime(l.created_at)}</td>
                  <td className="py-2.5 pr-3">
                    {l.actor_email} ({l.actor_role})
                  </td>
                  <td className="py-2.5 pr-3 font-semibold text-[#0B1D3A]">{l.action}</td>
                  <td className="py-2.5 pr-3 font-mono">{l.entity_table}</td>
                  <td className="py-2.5 font-mono text-[11px]">{l.entity_id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
