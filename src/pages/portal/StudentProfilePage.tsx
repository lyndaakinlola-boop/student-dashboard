import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Lock, Save, Upload } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import {
  getAcademicSessions,
  getDepartments,
  getProgrammes,
  updateOwnStudentProfile,
  uploadPortalMedia,
} from '../../lib/api';
import type { AcademicSession, Department, Programme, StudentRecord } from '../../types/portal';

interface OutletCtx {
  student: StudentRecord | null;
  refreshStudent: () => void;
}

export const StudentProfilePage: React.FC = () => {
  const { student, refreshStudent } = useOutletContext<OutletCtx>();
  const { showToast } = useToast();

  const [departments, setDepartments] = useState<Department[]>([]);
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [sessions, setSessions] = useState<AcademicSession[]>([]);

  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([getDepartments(), getProgrammes(), getAcademicSessions()]).then(([d, p, s]) => {
      setDepartments(d);
      setProgrammes(p);
      setSessions(s);
    });
  }, []);

  useEffect(() => {
    if (student) {
      setPhone(student.phone || '');
      setAddress(student.residential_address || '');
      setAvatarUrl(student.avatar_url || '');
    }
  }, [student]);

  if (!student) return null;

  const deptName = departments.find((d) => d.id === student.department_id)?.name || '—';
  const progName = programmes.find((p) => p.id === student.programme_id)?.name || '—';
  const sessName = sessions.find((s) => s.id === student.current_session_id)?.name || '—';

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadPortalMedia(file, 'avatars', student.id);
      setAvatarUrl(url);
      showToast('Profile photograph uploaded. Click Save Changes to update.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateOwnStudentProfile(student.id, {
        phone,
        residential_address: address,
        avatar_url: avatarUrl,
      });
      refreshStudent();
      showToast('Personal contact details updated.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="font-serif text-3xl font-bold text-[#0B1D3A]">My Student Profile</h1>
        <p className="mt-1 text-xs text-[#202B3C]/70">
          Review your academic profile. Official academic records are protected and may only be
          modified by authorised administrators.
        </p>

        {/* Official Academic Info (Read-Only) */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-[#F5F7FB] p-5">
          <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#174A8B]">
            <Lock className="h-3.5 w-3.5" />
            <span>Official Academic Records (Admin-Controlled)</span>
          </div>

          <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <span className="text-xs text-slate-500">Full Name</span>
              <p className="font-semibold text-[#0B1D3A]">{student.full_name}</p>
            </div>
            <div>
              <span className="text-xs text-slate-500">Student ID</span>
              <p className="font-semibold text-[#0B1D3A]">
                {student.student_number || 'Pending Approval'}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-500">Email Address</span>
              <p className="font-semibold text-[#0B1D3A] break-all">{student.email}</p>
            </div>
            <div>
              <span className="text-xs text-slate-500">Department</span>
              <p className="font-semibold text-[#0B1D3A]">{deptName}</p>
            </div>
            <div>
              <span className="text-xs text-slate-500">Programme</span>
              <p className="font-semibold text-[#0B1D3A]">{progName}</p>
            </div>
            <div>
              <span className="text-xs text-slate-500">Level &amp; Session</span>
              <p className="font-semibold text-[#0B1D3A]">
                {student.academic_level} Level • {sessName}
              </p>
            </div>
          </div>
        </div>

        {/* Permitted Editable Fields */}
        <form onSubmit={handleSave} className="mt-6 space-y-5">
          <h2 className="font-serif text-xl font-bold text-[#0B1D3A]">
            Permitted Personal Updates
          </h2>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={student.full_name}
                className="h-20 w-20 rounded-full border-2 border-[#C9A85C] object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#C9A85C] bg-[#0B1D3A] font-serif text-2xl font-bold text-[#C9A85C]">
                {student.full_name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1D3A] hover:border-[#174A8B]">
              <Upload className="h-4 w-4 text-[#174A8B]" />
              <span>{uploading ? 'Uploading...' : 'Upload Profile Photo'}</span>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                Residential Address *
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-md bg-[#0B1D3A] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#174A8B] disabled:opacity-60"
          >
            <Save className="h-4 w-4 text-[#C9A85C]" />
            <span>{saving ? 'Saving...' : 'Save Personal Details'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
