import {
  SEED_ANNOUNCEMENTS,
  SEED_COURSES,
  SEED_DEPARTMENTS,
  SEED_FEES,
  SEED_FEE_CATEGORIES,
  SEED_LEADERS,
  SEED_POSITIONS,
  SEED_PROGRAMMES,
  SEED_REGISTRATION_PERIODS,
  SEED_SEMESTERS,
  SEED_SESSIONS,
  SEED_SETTINGS,
} from '../data/portalSeed';
import type {
  AcademicSession,
  Announcement,
  ApprovalStatus,
  AuditLog,
  ContactEnquiry,
  Course,
  CourseRegistration,
  Department,
  EnquiryStatus,
  FeeCategory,
  InstitutionSettings,
  LeadershipPosition,
  PaymentGateway,
  PaymentReceipt,
  PaymentRecord,
  PaymentStatus,
  PortalUserSession,
  Programme,
  RegistrationPeriod,
  RoleCode,
  SchoolFee,
  Semester,
  StudentLeader,
  StudentRecord,
  StudentResult,
} from '../types/portal';
import { computeGradeFromScore, isValidEmail, isValidPhone } from './format';
import { isSupabaseConfigured, supabase } from './supabase';

const KEYS = {
  settings: 'cjmrc_settings_v1',
  sessions: 'cjmrc_sessions_v1',
  semesters: 'cjmrc_semesters_v1',
  regPeriods: 'cjmrc_reg_periods_v1',
  departments: 'cjmrc_departments_v1',
  programmes: 'cjmrc_programmes_v1',
  courses: 'cjmrc_courses_v1',
  registrations: 'cjmrc_registrations_v1',
  results: 'cjmrc_results_v1',
  feeCategories: 'cjmrc_fee_categories_v1',
  fees: 'cjmrc_fees_v1',
  payments: 'cjmrc_payments_v1',
  receipts: 'cjmrc_receipts_v1',
  positions: 'cjmrc_positions_v1',
  leaders: 'cjmrc_leaders_v1',
  announcements: 'cjmrc_announcements_v1',
  enquiries: 'cjmrc_enquiries_v1',
  students: 'cjmrc_students_v1',
  passwords: 'cjmrc_local_passwords_v1',
  auditLogs: 'cjmrc_audit_logs_v1',
  activeSession: 'cjmrc_active_session_v1',
} as const;

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function genId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function errMsg(err: unknown, fallback: string): string {
  if (err && typeof err === 'object' && 'message' in err) {
    const m = String((err as { message: string }).message);
    for (const tag of ['VALIDATION_ERROR:', 'AUTHORIZATION_ERROR:']) {
      if (m.includes(tag)) return m.split(tag)[1].trim();
    }
    return m;
  }
  return fallback;
}

function logLocalAudit(
  actor: PortalUserSession | null,
  action: string,
  entityTable: string,
  entityId: string | null,
  oldData: unknown,
  newData: unknown
): void {
  const logs = readLocal<AuditLog[]>(KEYS.auditLogs, []);
  logs.unshift({
    id: genId('aud'),
    actor_email: actor?.email ?? 'system@local',
    actor_role: actor?.role_code ?? 'super_admin',
    action,
    entity_table: entityTable,
    entity_id: entityId,
    old_data: (oldData ?? null) as Record<string, unknown> | null,
    new_data: (newData ?? null) as Record<string, unknown> | null,
    created_at: new Date().toISOString(),
  });
  writeLocal(KEYS.auditLogs, logs.slice(0, 250));
}

export { isSupabaseConfigured };

// ============================================================================
// PUBLIC READS (INSTITUTION, ACADEMICS, FEES, LEADERSHIP, ANNOUNCEMENTS)
// ============================================================================

export async function getInstitutionSettings(): Promise<InstitutionSettings> {
  if (supabase) {
    const { data } = await supabase.from('institution_settings').select('*').eq('id', 1).maybeSingle();
    if (data) return data as InstitutionSettings;
  }
  return readLocal(KEYS.settings, SEED_SETTINGS);
}

export async function getAcademicSessions(): Promise<AcademicSession[]> {
  if (supabase) {
    const { data } = await supabase.from('academic_sessions').select('*').order('name', { ascending: false });
    if (data) return data as AcademicSession[];
  }
  return readLocal(KEYS.sessions, SEED_SESSIONS);
}

export async function getSemesters(): Promise<Semester[]> {
  if (supabase) {
    const { data } = await supabase.from('semesters').select('*').order('name', { ascending: true });
    if (data) return data as Semester[];
  }
  return readLocal(KEYS.semesters, SEED_SEMESTERS);
}

export async function getRegistrationPeriods(): Promise<RegistrationPeriod[]> {
  if (supabase) {
    const { data } = await supabase.from('registration_periods').select('*').order('opens_at', { ascending: false });
    if (data) return data as RegistrationPeriod[];
  }
  return readLocal(KEYS.regPeriods, SEED_REGISTRATION_PERIODS);
}

export async function getDepartments(): Promise<Department[]> {
  if (supabase) {
    const { data } = await supabase.from('departments').select('*').order('name', { ascending: true });
    if (data) return data as Department[];
  }
  return readLocal(KEYS.departments, SEED_DEPARTMENTS);
}

export async function getProgrammes(): Promise<Programme[]> {
  if (supabase) {
    const { data } = await supabase.from('programmes').select('*').order('name', { ascending: true });
    if (data) return data as Programme[];
  }
  return readLocal(KEYS.programmes, SEED_PROGRAMMES);
}

export async function getCourses(): Promise<Course[]> {
  if (supabase) {
    const { data } = await supabase.from('courses').select('*').order('code', { ascending: true });
    if (data) return data as Course[];
  }
  return readLocal(KEYS.courses, SEED_COURSES);
}

export async function getFeeCategories(): Promise<FeeCategory[]> {
  if (supabase) {
    const { data } = await supabase.from('fee_categories').select('*').order('name', { ascending: true });
    if (data) return data as FeeCategory[];
  }
  return readLocal(KEYS.feeCategories, SEED_FEE_CATEGORIES);
}

export async function getSchoolFees(): Promise<SchoolFee[]> {
  if (supabase) {
    const { data } = await supabase.from('school_fees').select('*').order('amount_ngn', { ascending: false });
    if (data) return data as SchoolFee[];
  }
  return readLocal(KEYS.fees, SEED_FEES);
}

export async function getLeadershipPositions(): Promise<LeadershipPosition[]> {
  if (supabase) {
    const { data } = await supabase.from('leadership_positions').select('*').order('display_order', { ascending: true });
    if (data) return data as LeadershipPosition[];
  }
  return readLocal(KEYS.positions, SEED_POSITIONS);
}

export async function getStudentLeaders(includeUnpublished = false): Promise<StudentLeader[]> {
  if (supabase) {
    let q = supabase.from('student_leaders').select('*').order('display_order', { ascending: true });
    if (!includeUnpublished) q = q.eq('is_published', true);
    const { data } = await q;
    if (data) return data as StudentLeader[];
  }
  const all = readLocal(KEYS.leaders, SEED_LEADERS);
  return includeUnpublished ? all : all.filter((l) => l.is_published);
}

export async function getAnnouncements(includeUnpublished = false): Promise<Announcement[]> {
  if (supabase) {
    let q = supabase.from('announcements').select('*').order('published_at', { ascending: false });
    if (!includeUnpublished) q = q.eq('is_published', true);
    const { data } = await q;
    if (data) return data as Announcement[];
  }
  const all = readLocal(KEYS.announcements, SEED_ANNOUNCEMENTS);
  return includeUnpublished ? all : all.filter((a) => a.is_published);
}

export async function submitContactEnquiry(input: {
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Promise<ContactEnquiry> {
  if (!input.full_name.trim()) throw new Error('Full name is required.');
  if (!isValidEmail(input.email)) throw new Error('Enter a valid email address.');
  if (input.phone.trim() && !isValidPhone(input.phone)) throw new Error('Enter a valid phone number.');
  if (!input.subject.trim()) throw new Error('Subject is required.');
  if (!input.message.trim()) throw new Error('Please enter your enquiry message.');

  if (supabase) {
    const { data, error } = await supabase
      .from('contact_enquiries')
      .insert({
        full_name: input.full_name.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        subject: input.subject.trim(),
        message: input.message.trim(),
      })
      .select()
      .single();
    if (error) throw new Error(errMsg(error, 'Failed to submit enquiry.'));
    return data as ContactEnquiry;
  }

  const list = readLocal<ContactEnquiry[]>(KEYS.enquiries, []);
  const item: ContactEnquiry = {
    id: genId('enq'),
    full_name: input.full_name.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    subject: input.subject.trim(),
    message: input.message.trim(),
    status: 'new',
    admin_reply: null,
    created_at: new Date().toISOString(),
  };
  list.unshift(item);
  writeLocal(KEYS.enquiries, list);
  return item;
}

// ============================================================================
// AUTHENTICATION & PASSWORD RECOVERY
// ============================================================================

export interface StudentRegistrationInput {
  full_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  residential_address: string;
  admission_number: string;
  department_id: string;
  programme_id: string;
  academic_level: number;
  current_session_id: string;
  password: string;
}

export async function getCurrentSession(): Promise<PortalUserSession | null> {
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) return null;
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email, role_code, is_active')
      .eq('id', user.id)
      .maybeSingle();
    if (!profile || !profile.is_active) return null;
    return {
      id: user.id,
      email: profile.email || user.email || '',
      full_name: profile.full_name || 'Portal User',
      role_code: profile.role_code as RoleCode,
      mode: 'supabase',
    };
  }

  const raw = sessionStorage.getItem(KEYS.activeSession);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PortalUserSession;
  } catch {
    return null;
  }
}

export async function registerStudent(input: StudentRegistrationInput): Promise<{
  requiresEmailVerification: boolean;
  approvalStatus: ApprovalStatus;
}> {
  if (!input.full_name.trim()) throw new Error('Full name is required.');
  if (!isValidEmail(input.email)) throw new Error('Enter a valid email address.');
  if (!isValidPhone(input.phone)) throw new Error('Enter a valid phone number.');
  if (!input.residential_address.trim()) throw new Error('Residential address is required.');
  if (!input.department_id) throw new Error('Please select a department.');
  if (!input.programme_id) throw new Error('Please select a programme.');
  if (!input.current_session_id) throw new Error('Please select an academic session.');
  if (input.password.length < 8) throw new Error('Password must be at least 8 characters long.');

  const cleanEmail = input.email.trim().toLowerCase();

  if (supabase) {
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password: input.password,
      options: {
        data: {
          register_as_student: 'true',
          full_name: input.full_name.trim(),
          phone: input.phone.trim(),
          date_of_birth: input.date_of_birth || null,
          gender: input.gender,
          residential_address: input.residential_address.trim(),
          admission_number: input.admission_number.trim() || null,
          department_id: input.department_id,
          programme_id: input.programme_id,
          academic_level: String(input.academic_level),
          current_session_id: input.current_session_id,
        },
      },
    });
    if (error) throw new Error(errMsg(error, 'Registration failed.'));
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error('An account with this email address already exists.');
    }
    return {
      requiresEmailVerification: !data.session,
      approvalStatus: 'pending',
    };
  }

  // Local preview mode registration
  const students = readLocal<StudentRecord[]>(KEYS.students, []);
  if (students.some((s) => s.email.toLowerCase() === cleanEmail)) {
    throw new Error('An account with this email address already exists.');
  }
  if (
    input.admission_number.trim() &&
    students.some(
      (s) => s.admission_number?.toLowerCase() === input.admission_number.trim().toLowerCase()
    )
  ) {
    throw new Error('This admission number is already registered.');
  }

  const settings = await getInstitutionSettings();
  const initialStatus: ApprovalStatus = settings.require_admission_approval ? 'pending' : 'approved';
  const id = genId('stu');
  const newStudent: StudentRecord = {
    id,
    student_number: initialStatus === 'approved' ? `JMI/2025/${Math.floor(1000 + Math.random() * 9000)}` : null,
    admission_number: input.admission_number.trim() || null,
    full_name: input.full_name.trim(),
    email: cleanEmail,
    phone: input.phone.trim(),
    date_of_birth: input.date_of_birth || null,
    gender: input.gender,
    residential_address: input.residential_address.trim(),
    department_id: input.department_id,
    programme_id: input.programme_id,
    academic_level: input.academic_level,
    current_session_id: input.current_session_id,
    avatar_url: '',
    approval_status: initialStatus,
    approval_notes: null,
    approved_at: initialStatus === 'approved' ? new Date().toISOString() : null,
    created_at: new Date().toISOString(),
  };

  students.unshift(newStudent);
  writeLocal(KEYS.students, students);

  const passwords = readLocal<Record<string, string>>(KEYS.passwords, {});
  passwords[cleanEmail] = input.password;
  writeLocal(KEYS.passwords, passwords);

  return { requiresEmailVerification: false, approvalStatus: initialStatus };
}

export async function signInStudent(email: string, password: string): Promise<PortalUserSession> {
  if (!isValidEmail(email)) throw new Error('Enter a valid email address.');
  if (!password) throw new Error('Enter your password.');
  const cleanEmail = email.trim().toLowerCase();

  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error || !data.user) throw new Error(error?.message || 'Invalid login credentials.');
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email, role_code, is_active')
      .eq('id', data.user.id)
      .single();

    if (!profile || !profile.is_active) {
      await supabase.auth.signOut();
      throw new Error('This account has been deactivated.');
    }
    if (profile.role_code !== 'student') {
      await supabase.auth.signOut();
      throw new Error('Administrator accounts must sign in via the Administrator Portal.');
    }
    return {
      id: data.user.id,
      email: profile.email || cleanEmail,
      full_name: profile.full_name,
      role_code: 'student',
      mode: 'supabase',
    };
  }

  const students = readLocal<StudentRecord[]>(KEYS.students, []);
  const passwords = readLocal<Record<string, string>>(KEYS.passwords, {});
  const found = students.find((s) => s.email.toLowerCase() === cleanEmail);
  if (!found || passwords[cleanEmail] !== password) {
    throw new Error('Invalid email or password.');
  }
  const session: PortalUserSession = {
    id: found.id,
    email: found.email,
    full_name: found.full_name,
    role_code: 'student',
    mode: 'local-preview',
  };
  sessionStorage.setItem(KEYS.activeSession, JSON.stringify(session));
  return session;
}

export async function signInAdmin(email: string, password: string): Promise<PortalUserSession> {
  if (!isValidEmail(email)) throw new Error('Enter a valid administrator email.');
  if (!password) throw new Error('Enter your password.');
  const cleanEmail = email.trim().toLowerCase();

  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error || !data.user) throw new Error(error?.message || 'Invalid administrator credentials.');
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email, role_code, is_active')
      .eq('id', data.user.id)
      .single();

    if (
      !profile ||
      !profile.is_active ||
      !['super_admin', 'academic_admin', 'finance_admin', 'content_admin'].includes(profile.role_code)
    ) {
      await supabase.auth.signOut();
      throw new Error('Access denied: Account does not hold administrator privileges.');
    }
    return {
      id: data.user.id,
      email: profile.email || cleanEmail,
      full_name: profile.full_name || 'Portal Administrator',
      role_code: profile.role_code as RoleCode,
      mode: 'supabase',
    };
  }

  // Local preview mode default admin credentials (when .env is not configured)
  if (cleanEmail === 'admin@freejmi-cjmrc.edu' && password === 'CjmrcAdmin2026!') {
    const session: PortalUserSession = {
      id: 'local-super-admin',
      email: cleanEmail,
      full_name: 'Portal Super Administrator (Preview)',
      role_code: 'super_admin',
      mode: 'local-preview',
    };
    sessionStorage.setItem(KEYS.activeSession, JSON.stringify(session));
    return session;
  }
  throw new Error('Invalid administrator credentials.');
}

export async function sendPasswordRecoveryEmail(email: string): Promise<void> {
  if (!isValidEmail(email)) throw new Error('Enter a valid email address.');
  if (supabase) {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw new Error(errMsg(error, 'Could not send password recovery email.'));
    return;
  }
  throw new Error(
    'Password recovery emails require live Supabase Auth (.env). Configure Supabase to send recovery links.'
  );
}

export async function updateUserPassword(newPassword: string): Promise<void> {
  if (newPassword.length < 8) throw new Error('Password must be at least 8 characters long.');
  if (!supabase) throw new Error('Password reset requires a live Supabase connection.');
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(errMsg(error, 'Failed to update password.'));
}

export async function signOutPortal(): Promise<void> {
  if (supabase) await supabase.auth.signOut();
  sessionStorage.removeItem(KEYS.activeSession);
}

// ============================================================================
// STUDENT PORTAL OPERATIONS (SELF-SCOPED)
// ============================================================================

export async function getOwnStudentProfile(studentId: string): Promise<StudentRecord | null> {
  if (supabase) {
    const { data, error } = await supabase.from('students').select('*').eq('id', studentId).maybeSingle();
    if (error) throw new Error(errMsg(error, 'Unable to load student profile.'));
    return (data as StudentRecord) ?? null;
  }
  const list = readLocal<StudentRecord[]>(KEYS.students, []);
  return list.find((s) => s.id === studentId) ?? null;
}

export async function updateOwnStudentProfile(
  studentId: string,
  updates: { phone: string; residential_address: string; avatar_url?: string }
): Promise<StudentRecord> {
  if (!isValidPhone(updates.phone)) throw new Error('Enter a valid phone number.');
  if (!updates.residential_address.trim()) throw new Error('Residential address cannot be empty.');

  if (supabase) {
    const payload: Record<string, string> = {
      phone: updates.phone.trim(),
      residential_address: updates.residential_address.trim(),
      updated_at: new Date().toISOString(),
    };
    if (updates.avatar_url !== undefined) payload.avatar_url = updates.avatar_url;
    const { data, error } = await supabase
      .from('students')
      .update(payload)
      .eq('id', studentId)
      .select()
      .single();
    if (error) throw new Error(errMsg(error, 'Unable to update profile.'));
    return data as StudentRecord;
  }

  const list = readLocal<StudentRecord[]>(KEYS.students, []);
  const idx = list.findIndex((s) => s.id === studentId);
  if (idx < 0) throw new Error('Student record not found.');
  list[idx] = {
    ...list[idx],
    phone: updates.phone.trim(),
    residential_address: updates.residential_address.trim(),
    ...(updates.avatar_url !== undefined ? { avatar_url: updates.avatar_url } : {}),
  };
  writeLocal(KEYS.students, list);
  return list[idx];
}

export async function uploadPortalMedia(
  file: File,
  folder: 'avatars' | 'leaders',
  ownerId?: string
): Promise<string> {
  if (file.size > 4 * 1024 * 1024) throw new Error('Image must be 4MB or smaller.');
  if (supabase) {
    const ext = file.name.split('.').pop() || 'jpg';
    const path = ownerId
      ? `${folder}/${ownerId}/${Date.now()}.${ext}`
      : `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error } = await supabase.storage.from('portal-media').upload(path, file, { upsert: true });
    if (error) throw new Error(errMsg(error, 'Failed to upload image.'));
    const { data } = supabase.storage.from('portal-media').getPublicUrl(path);
    return data.publicUrl;
  }

  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });
}

export async function getOwnRegistrations(studentId: string): Promise<CourseRegistration[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('course_registrations')
      .select('*, course:courses(*)')
      .eq('student_id', studentId)
      .eq('status', 'registered')
      .order('registered_at', { ascending: true });
    if (error) throw new Error(errMsg(error, 'Failed to load registered courses.'));
    return (data ?? []) as CourseRegistration[];
  }

  const regs = readLocal<CourseRegistration[]>(KEYS.registrations, []).filter(
    (r) => r.student_id === studentId && r.status === 'registered'
  );
  const courses = await getCourses();
  return regs.map((r) => ({ ...r, course: courses.find((c) => c.id === r.course_id) }));
}

export async function registerCourse(
  studentId: string,
  courseId: string,
  sessionId: string,
  semesterId: string
): Promise<void> {
  if (supabase) {
    const { error } = await supabase.rpc('register_student_course', {
      p_course_id: courseId,
      p_session_id: sessionId,
      p_semester_id: semesterId,
    });
    if (error) throw new Error(errMsg(error, 'Could not register course.'));
    return;
  }

  const student = await getOwnStudentProfile(studentId);
  if (!student) throw new Error('Student record not found.');
  if (student.approval_status !== 'approved') {
    throw new Error('Your registration is awaiting administrator approval before course registration.');
  }

  const semesters = await getSemesters();
  const sem = semesters.find((s) => s.id === semesterId && s.session_id === sessionId);
  if (!sem) throw new Error('Invalid session or semester.');

  const periods = await getRegistrationPeriods();
  const period = periods.find((p) => p.session_id === sessionId && p.semester_id === semesterId);
  const now = Date.now();
  if (
    !period ||
    !period.is_open ||
    now < new Date(period.opens_at).getTime() ||
    now > new Date(period.closes_at).getTime()
  ) {
    throw new Error('Course registration is currently closed for this semester.');
  }

  const courses = await getCourses();
  const course = courses.find((c) => c.id === courseId);
  if (!course || !course.is_available) throw new Error('Selected course is unavailable.');
  if (course.semester_name !== sem.name) {
    throw new Error(`Course belongs to ${course.semester_name}, not ${sem.name}.`);
  }
  if (course.academic_level !== student.academic_level) {
    throw new Error(`Only ${student.academic_level} Level courses are eligible.`);
  }
  if (course.programme_id && course.programme_id !== student.programme_id) {
    throw new Error('This course is outside your enrolled programme.');
  }
  if (!course.programme_id && course.department_id !== student.department_id) {
    throw new Error('This course belongs to another department.');
  }

  const regs = readLocal<CourseRegistration[]>(KEYS.registrations, []);
  const activeForSem = regs.filter(
    (r) =>
      r.student_id === studentId &&
      r.session_id === sessionId &&
      r.semester_id === semesterId &&
      r.status === 'registered'
  );

  if (activeForSem.some((r) => r.course_id === courseId)) {
    throw new Error(`You are already registered for ${course.code}.`);
  }

  const currentUnits = activeForSem.reduce((sum, r) => {
    const c = courses.find((x) => x.id === r.course_id);
    return sum + (c?.units ?? 0);
  }, 0);

  if (currentUnits + course.units > period.max_units) {
    throw new Error(
      `Adding ${course.code} (${course.units} units) exceeds the maximum limit of ${period.max_units} units.`
    );
  }

  regs.push({
    id: genId('creg'),
    student_id: studentId,
    course_id: courseId,
    session_id: sessionId,
    semester_id: semesterId,
    status: 'registered',
    registered_at: new Date().toISOString(),
  });
  writeLocal(KEYS.registrations, regs);
}

export async function dropCourse(studentId: string, registrationId: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.rpc('drop_student_course', { p_registration_id: registrationId });
    if (error) throw new Error(errMsg(error, 'Could not drop course.'));
    return;
  }

  const regs = readLocal<CourseRegistration[]>(KEYS.registrations, []);
  const reg = regs.find((r) => r.id === registrationId && r.student_id === studentId);
  if (!reg) throw new Error('Registration record not found.');

  const periods = await getRegistrationPeriods();
  const period = periods.find(
    (p) => p.session_id === reg.session_id && p.semester_id === reg.semester_id
  );
  if (!period || !period.is_open || Date.now() > new Date(period.closes_at).getTime()) {
    throw new Error('Course drop deadline has passed.');
  }
  writeLocal(
    KEYS.registrations,
    regs.filter((r) => r.id !== registrationId)
  );
}

export async function getOwnPublishedResults(studentId: string): Promise<StudentResult[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('student_results')
      .select('*, course:courses(*)')
      .eq('student_id', studentId)
      .eq('status', 'published')
      .order('created_at', { ascending: true });
    if (error) throw new Error(errMsg(error, 'Unable to load published results.'));
    return (data ?? []) as StudentResult[];
  }

  const results = readLocal<StudentResult[]>(KEYS.results, []).filter(
    (r) => r.student_id === studentId && r.status === 'published'
  );
  const courses = await getCourses();
  return results.map((r) => ({ ...r, course: courses.find((c) => c.id === r.course_id) }));
}

export async function getOwnPayments(studentId: string): Promise<PaymentRecord[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('payments')
      .select('*, receipt:payment_receipts(*)')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });
    if (error) throw new Error(errMsg(error, 'Unable to load payment records.'));
    return ((data ?? []) as Array<PaymentRecord & { receipt?: PaymentReceipt[] | PaymentReceipt | null }>).map(
      (p) => ({
        ...p,
        receipt: Array.isArray(p.receipt) ? p.receipt[0] ?? null : p.receipt ?? null,
      })
    );
  }

  const payments = readLocal<PaymentRecord[]>(KEYS.payments, []).filter((p) => p.student_id === studentId);
  const receipts = readLocal<PaymentReceipt[]>(KEYS.receipts, []);
  return payments.map((p) => ({
    ...p,
    receipt: receipts.find((r) => r.payment_id === p.id) ?? null,
  }));
}

export async function initiatePayment(
  studentId: string,
  input: {
    session_id: string;
    fee_id: string | null;
    description: string;
    amount_ngn: number;
    gateway: PaymentGateway;
  }
): Promise<PaymentRecord> {
  if (input.amount_ngn <= 0) throw new Error('Payment amount must be greater than zero.');

  if (supabase) {
    const { data, error } = await supabase.rpc('create_payment_intent', {
      p_session_id: input.session_id,
      p_fee_id: input.fee_id,
      p_description: input.description,
      p_amount_ngn: Math.round(input.amount_ngn),
      p_gateway: input.gateway,
    });
    if (error) throw new Error(errMsg(error, 'Unable to initiate payment.'));
    return data as PaymentRecord;
  }

  const student = await getOwnStudentProfile(studentId);
  if (!student) throw new Error('Student record not found.');
  if (student.approval_status !== 'approved') {
    throw new Error('Your registration must be approved before initiating fee payments.');
  }

  const payments = readLocal<PaymentRecord[]>(KEYS.payments, []);
  const rec: PaymentRecord = {
    id: genId('pay'),
    student_id: studentId,
    session_id: input.session_id,
    fee_id: input.fee_id,
    reference: `JMI-PAY-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random()
      .toString(36)
      .slice(2, 8)
      .toUpperCase()}`,
    description: input.description.trim(),
    amount_ngn: Math.round(input.amount_ngn),
    gateway: input.gateway,
    status: input.gateway === 'bank_transfer' ? 'pending_verification' : 'pending',
    paid_at: null,
    verified_at: null,
    created_at: new Date().toISOString(),
  };
  payments.unshift(rec);
  writeLocal(KEYS.payments, payments);
  return rec;
}

export async function verifyGatewayPayment(reference: string, gateway: PaymentGateway): Promise<{
  verified: boolean;
  status: PaymentStatus;
}> {
  if (!supabase) {
    throw new Error(
      'Automatic gateway verification requires Supabase Edge Functions and live Paystack/Flutterwave server secret keys. An administrator can verify submitted payments in the Finance tab.'
    );
  }
  const { data, error } = await supabase.functions.invoke('verify-payment', {
    body: { reference, gateway },
  });
  if (error) throw new Error(errMsg(error, 'Payment verification service is unavailable.'));
  return data as { verified: boolean; status: PaymentStatus };
}

// ============================================================================
// ADMINISTRATOR OPERATIONS (RBAC + AUDIT TRAIL)
// ============================================================================

export async function getAllStudents(): Promise<StudentRecord[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(errMsg(error, 'Failed to load students.'));
    return (data ?? []) as StudentRecord[];
  }
  return readLocal<StudentRecord[]>(KEYS.students, []);
}

export async function reviewStudentRegistration(
  actor: PortalUserSession | null,
  studentId: string,
  approvalStatus: ApprovalStatus,
  studentNumber?: string,
  notes?: string
): Promise<StudentRecord> {
  if (supabase) {
    const { data, error } = await supabase.rpc('admin_review_student_registration', {
      p_student_id: studentId,
      p_approval_status: approvalStatus,
      p_student_number: studentNumber?.trim() || null,
      p_notes: notes?.trim() || null,
    });
    if (error) throw new Error(errMsg(error, 'Failed to review registration.'));
    return data as StudentRecord;
  }

  const list = readLocal<StudentRecord[]>(KEYS.students, []);
  const idx = list.findIndex((s) => s.id === studentId);
  if (idx < 0) throw new Error('Student not found.');
  const prev = { ...list[idx] };
  const assignedNumber =
    studentNumber?.trim() ||
    prev.student_number ||
    (approvalStatus === 'approved' ? `JMI/2025/${Math.floor(1000 + Math.random() * 9000)}` : null);

  list[idx] = {
    ...prev,
    approval_status: approvalStatus,
    student_number: assignedNumber,
    approval_notes: notes?.trim() || null,
    approved_at: approvalStatus === 'approved' ? new Date().toISOString() : prev.approved_at,
  };
  writeLocal(KEYS.students, list);
  logLocalAudit(actor, 'review_student_registration', 'students', studentId, prev, list[idx]);
  return list[idx];
}

export async function adminUpdateStudentRecord(
  actor: PortalUserSession | null,
  studentId: string,
  updates: Partial<
    Pick<
      StudentRecord,
      'full_name' | 'student_number' | 'department_id' | 'programme_id' | 'academic_level' | 'current_session_id'
    >
  >
): Promise<StudentRecord> {
  if (supabase) {
    const { data, error } = await supabase
      .from('students')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', studentId)
      .select()
      .single();
    if (error) throw new Error(errMsg(error, 'Failed to update student record.'));
    return data as StudentRecord;
  }

  const list = readLocal<StudentRecord[]>(KEYS.students, []);
  const idx = list.findIndex((s) => s.id === studentId);
  if (idx < 0) throw new Error('Student not found.');
  const prev = { ...list[idx] };
  list[idx] = { ...prev, ...updates };
  writeLocal(KEYS.students, list);
  logLocalAudit(actor, 'update_student_record', 'students', studentId, prev, list[idx]);
  return list[idx];
}

export async function upsertDepartment(item: Partial<Department> & { code: string; name: string }): Promise<Department> {
  if (supabase) {
    const payload = { ...(item.id ? { id: item.id } : {}), code: item.code.trim().toUpperCase(), name: item.name.trim(), description: (item.description ?? '').trim() };
    const { data, error } = await supabase.from('departments').upsert(payload).select().single();
    if (error) throw new Error(errMsg(error, 'Failed to save department.'));
    return data as Department;
  }
  const list = readLocal<Department[]>(KEYS.departments, SEED_DEPARTMENTS);
  if (item.id) {
    const idx = list.findIndex((d) => d.id === item.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...item, code: item.code.trim().toUpperCase(), name: item.name.trim() };
      writeLocal(KEYS.departments, list);
      return list[idx];
    }
  }
  const created: Department = {
    id: genId('dept'),
    code: item.code.trim().toUpperCase(),
    name: item.name.trim(),
    description: (item.description ?? '').trim(),
  };
  list.push(created);
  writeLocal(KEYS.departments, list);
  return created;
}

export async function upsertProgramme(
  item: Partial<Programme> & { department_id: string; code: string; name: string }
): Promise<Programme> {
  if (supabase) {
    const payload = {
      ...(item.id ? { id: item.id } : {}),
      department_id: item.department_id,
      code: item.code.trim().toUpperCase(),
      name: item.name.trim(),
      degree_type: item.degree_type || 'Undergraduate',
      duration_years: item.duration_years || 4,
      description: (item.description ?? '').trim(),
    };
    const { data, error } = await supabase.from('programmes').upsert(payload).select().single();
    if (error) throw new Error(errMsg(error, 'Failed to save programme.'));
    return data as Programme;
  }
  const list = readLocal<Programme[]>(KEYS.programmes, SEED_PROGRAMMES);
  if (item.id) {
    const idx = list.findIndex((p) => p.id === item.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...item };
      writeLocal(KEYS.programmes, list);
      return list[idx];
    }
  }
  const created: Programme = {
    id: genId('prog'),
    department_id: item.department_id,
    code: item.code.trim().toUpperCase(),
    name: item.name.trim(),
    degree_type: item.degree_type || 'Undergraduate',
    duration_years: item.duration_years || 4,
    description: (item.description ?? '').trim(),
  };
  list.push(created);
  writeLocal(KEYS.programmes, list);
  return created;
}

export async function upsertAcademicSession(item: Partial<AcademicSession> & { name: string }): Promise<AcademicSession> {
  if (supabase) {
    if (item.is_current) {
      await supabase.from('academic_sessions').update({ is_current: false }).neq('id', item.id || '00000000-0000-0000-0000-000000000000');
    }
    const { data, error } = await supabase
      .from('academic_sessions')
      .upsert({
        ...(item.id ? { id: item.id } : {}),
        name: item.name.trim(),
        is_current: Boolean(item.is_current),
        starts_at: item.starts_at || null,
        ends_at: item.ends_at || null,
      })
      .select()
      .single();
    if (error) throw new Error(errMsg(error, 'Failed to save session.'));
    return data as AcademicSession;
  }

  let list = readLocal<AcademicSession[]>(KEYS.sessions, SEED_SESSIONS);
  if (item.is_current) list = list.map((s) => ({ ...s, is_current: false }));
  if (item.id) {
    const idx = list.findIndex((s) => s.id === item.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...item };
      writeLocal(KEYS.sessions, list);
      return list[idx];
    }
  }
  const created: AcademicSession = {
    id: genId('sess'),
    name: item.name.trim(),
    is_current: Boolean(item.is_current),
    starts_at: item.starts_at || null,
    ends_at: item.ends_at || null,
  };
  list.unshift(created);
  writeLocal(KEYS.sessions, list);
  return created;
}

export async function upsertRegistrationPeriod(
  item: Partial<RegistrationPeriod> & {
    session_id: string;
    semester_id: string;
    title: string;
    opens_at: string;
    closes_at: string;
    min_units: number;
    max_units: number;
    is_open: boolean;
  }
): Promise<RegistrationPeriod> {
  if (supabase) {
    const { data, error } = await supabase
      .from('registration_periods')
      .upsert(item, { onConflict: 'session_id,semester_id' })
      .select()
      .single();
    if (error) throw new Error(errMsg(error, 'Failed to update registration period.'));
    return data as RegistrationPeriod;
  }

  const list = readLocal<RegistrationPeriod[]>(KEYS.regPeriods, SEED_REGISTRATION_PERIODS);
  const idx = list.findIndex(
    (r) => r.session_id === item.session_id && r.semester_id === item.semester_id
  );
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...item };
    writeLocal(KEYS.regPeriods, list);
    return list[idx];
  }
  const created: RegistrationPeriod = {
    id: genId('regp'),
    ...item,
  };
  list.unshift(created);
  writeLocal(KEYS.regPeriods, list);
  return created;
}

export async function upsertCourse(
  course: Partial<Course> & {
    code: string;
    title: string;
    units: number;
    department_id: string;
    academic_level: number;
    semester_name: 'First Semester' | 'Second Semester';
  }
): Promise<Course> {
  if (supabase) {
    const payload = {
      ...(course.id ? { id: course.id } : {}),
      code: course.code.trim().toUpperCase(),
      title: course.title.trim(),
      description: (course.description ?? '').trim(),
      units: Number(course.units),
      department_id: course.department_id,
      programme_id: course.programme_id || null,
      academic_level: Number(course.academic_level),
      semester_name: course.semester_name,
      is_elective: Boolean(course.is_elective),
      is_available: course.is_available ?? true,
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabase.from('courses').upsert(payload).select().single();
    if (error) throw new Error(errMsg(error, 'Failed to save course.'));
    return data as Course;
  }

  const list = readLocal<Course[]>(KEYS.courses, SEED_COURSES);
  if (course.id) {
    const idx = list.findIndex((c) => c.id === course.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...course, code: course.code.trim().toUpperCase() };
      writeLocal(KEYS.courses, list);
      return list[idx];
    }
  }
  const created: Course = {
    id: genId('crs'),
    code: course.code.trim().toUpperCase(),
    title: course.title.trim(),
    description: (course.description ?? '').trim(),
    units: Number(course.units),
    department_id: course.department_id,
    programme_id: course.programme_id || null,
    academic_level: Number(course.academic_level),
    semester_name: course.semester_name,
    is_elective: Boolean(course.is_elective),
    is_available: course.is_available ?? true,
  };
  list.push(created);
  writeLocal(KEYS.courses, list);
  return created;
}

export async function deleteCourse(id: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('courses').delete().eq('id', id);
    if (error) throw new Error(errMsg(error, 'Failed to delete course.'));
    return;
  }
  writeLocal(
    KEYS.courses,
    readLocal<Course[]>(KEYS.courses, SEED_COURSES).filter((c) => c.id !== id)
  );
}

export async function getAllResultsAdmin(): Promise<StudentResult[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('student_results')
      .select('*, course:courses(*)')
      .order('updated_at', { ascending: false });
    if (error) throw new Error(errMsg(error, 'Failed to load results.'));
    return (data ?? []) as StudentResult[];
  }
  const results = readLocal<StudentResult[]>(KEYS.results, []);
  const courses = await getCourses();
  return results.map((r) => ({ ...r, course: courses.find((c) => c.id === r.course_id) }));
}

export async function upsertStudentResult(
  actor: PortalUserSession | null,
  input: {
    id?: string;
    student_id: string;
    course_id: string;
    session_id: string;
    semester_id: string;
    ca_score: number;
    exam_score: number;
    status: 'draft' | 'published';
  }
): Promise<StudentResult> {
  const ca = Math.min(40, Math.max(0, Number(input.ca_score)));
  const exam = Math.min(70, Math.max(0, Number(input.exam_score)));
  const total = Math.min(100, ca + exam);
  const { grade, gradePoint, remarks } = computeGradeFromScore(total);

  if (supabase) {
    const payload = {
      ...(input.id ? { id: input.id } : {}),
      student_id: input.student_id,
      course_id: input.course_id,
      session_id: input.session_id,
      semester_id: input.semester_id,
      ca_score: ca,
      exam_score: exam,
      total_score: total,
      grade,
      grade_point: gradePoint,
      remarks,
      status: input.status,
      published_by: input.status === 'published' ? actor?.id : null,
      published_at: input.status === 'published' ? new Date().toISOString() : null,
      updated_by: actor?.id,
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabase
      .from('student_results')
      .upsert(payload, { onConflict: 'student_id,course_id,session_id,semester_id' })
      .select('*, course:courses(*)')
      .single();
    if (error) throw new Error(errMsg(error, 'Failed to save result.'));
    return data as StudentResult;
  }

  const list = readLocal<StudentResult[]>(KEYS.results, []);
  const existingIdx = list.findIndex(
    (r) =>
      r.id === input.id ||
      (r.student_id === input.student_id &&
        r.course_id === input.course_id &&
        r.session_id === input.session_id &&
        r.semester_id === input.semester_id)
  );
  const record: StudentResult = {
    id: existingIdx >= 0 ? list[existingIdx].id : genId('res'),
    student_id: input.student_id,
    course_id: input.course_id,
    session_id: input.session_id,
    semester_id: input.semester_id,
    ca_score: ca,
    exam_score: exam,
    total_score: total,
    grade,
    grade_point: gradePoint,
    remarks,
    status: input.status,
    published_at: input.status === 'published' ? new Date().toISOString() : null,
  };
  const prev = existingIdx >= 0 ? list[existingIdx] : null;
  if (existingIdx >= 0) list[existingIdx] = record;
  else list.unshift(record);
  writeLocal(KEYS.results, list);
  logLocalAudit(actor, existingIdx >= 0 ? 'update_result' : 'insert_result', 'student_results', record.id, prev, record);
  const courses = await getCourses();
  return { ...record, course: courses.find((c) => c.id === record.course_id) };
}

export async function upsertSchoolFee(fee: Partial<SchoolFee> & { title: string; category_id: string; session_id: string; amount_ngn: number }): Promise<SchoolFee> {
  if (supabase) {
    const payload = {
      ...(fee.id ? { id: fee.id } : {}),
      title: fee.title.trim(),
      category_id: fee.category_id,
      session_id: fee.session_id,
      programme_id: fee.programme_id || null,
      department_id: fee.department_id || null,
      academic_level: fee.academic_level || null,
      amount_ngn: Math.max(0, Math.round(fee.amount_ngn)),
      due_date: fee.due_date || null,
      is_mandatory: fee.is_mandatory ?? true,
    };
    const { data, error } = await supabase.from('school_fees').upsert(payload).select().single();
    if (error) throw new Error(errMsg(error, 'Failed to save fee item.'));
    return data as SchoolFee;
  }

  const list = readLocal<SchoolFee[]>(KEYS.fees, SEED_FEES);
  if (fee.id) {
    const idx = list.findIndex((f) => f.id === fee.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...fee };
      writeLocal(KEYS.fees, list);
      return list[idx];
    }
  }
  const created: SchoolFee = {
    id: genId('fee'),
    title: fee.title.trim(),
    category_id: fee.category_id,
    session_id: fee.session_id,
    programme_id: fee.programme_id || null,
    department_id: fee.department_id || null,
    academic_level: fee.academic_level || null,
    amount_ngn: Math.max(0, Math.round(fee.amount_ngn)),
    due_date: fee.due_date || null,
    is_mandatory: fee.is_mandatory ?? true,
  };
  list.push(created);
  writeLocal(KEYS.fees, list);
  return created;
}

export async function deleteSchoolFee(id: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('school_fees').delete().eq('id', id);
    if (error) throw new Error(errMsg(error, 'Failed to delete fee item.'));
    return;
  }
  writeLocal(
    KEYS.fees,
    readLocal<SchoolFee[]>(KEYS.fees, SEED_FEES).filter((f) => f.id !== id)
  );
}

export async function getAllPaymentsAdmin(): Promise<PaymentRecord[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('payments')
      .select('*, receipt:payment_receipts(*)')
      .order('created_at', { ascending: false });
    if (error) throw new Error(errMsg(error, 'Failed to load payment records.'));
    return ((data ?? []) as Array<PaymentRecord & { receipt?: PaymentReceipt[] | PaymentReceipt | null }>).map(
      (p) => ({
        ...p,
        receipt: Array.isArray(p.receipt) ? p.receipt[0] ?? null : p.receipt ?? null,
      })
    );
  }
  const payments = readLocal<PaymentRecord[]>(KEYS.payments, []);
  const receipts = readLocal<PaymentReceipt[]>(KEYS.receipts, []);
  return payments.map((p) => ({ ...p, receipt: receipts.find((r) => r.payment_id === p.id) ?? null }));
}

export async function adminVerifyPayment(
  actor: PortalUserSession | null,
  paymentId: string,
  newStatus: 'verified' | 'failed' | 'pending_verification'
): Promise<PaymentRecord> {
  if (supabase) {
    const { data, error } = await supabase.rpc('verify_payment_record', {
      p_payment_id: paymentId,
      p_new_status: newStatus,
    });
    if (error) throw new Error(errMsg(error, 'Failed to verify payment.'));
    return data as PaymentRecord;
  }

  const list = readLocal<PaymentRecord[]>(KEYS.payments, []);
  const idx = list.findIndex((p) => p.id === paymentId);
  if (idx < 0) throw new Error('Payment not found.');
  const prev = { ...list[idx] };
  const nowIso = new Date().toISOString();

  list[idx] = {
    ...prev,
    status: newStatus,
    paid_at: newStatus === 'verified' ? prev.paid_at || nowIso : prev.paid_at,
    verified_at: newStatus === 'verified' ? nowIso : prev.verified_at,
  };
  writeLocal(KEYS.payments, list);

  if (newStatus === 'verified') {
    const receipts = readLocal<PaymentReceipt[]>(KEYS.receipts, []);
    if (!receipts.some((r) => r.payment_id === paymentId)) {
      const rcp: PaymentReceipt = {
        id: genId('rcp'),
        payment_id: paymentId,
        student_id: list[idx].student_id,
        receipt_number: `RCP-${nowIso.slice(0, 10).replace(/-/g, '')}-${Math.random()
          .toString(36)
          .slice(2, 7)
          .toUpperCase()}`,
        amount_ngn: list[idx].amount_ngn,
        issued_at: nowIso,
      };
      receipts.unshift(rcp);
      writeLocal(KEYS.receipts, receipts);
      list[idx].receipt = rcp;
    }
  }

  logLocalAudit(actor, 'verify_payment', 'payments', paymentId, prev, list[idx]);
  return list[idx];
}

export async function upsertStudentLeader(
  leader: Partial<StudentLeader> & { position_id: string; full_name: string; session_tenure: string }
): Promise<StudentLeader> {
  if (supabase) {
    const payload = {
      ...(leader.id ? { id: leader.id } : {}),
      position_id: leader.position_id,
      full_name: leader.full_name.trim(),
      photo_url: leader.photo_url || '',
      department_id: leader.department_id || null,
      programme_id: leader.programme_id || null,
      academic_level: leader.academic_level || null,
      session_tenure: leader.session_tenure.trim(),
      biography: (leader.biography ?? '').trim(),
      is_archived: Boolean(leader.is_archived),
      is_published: leader.is_published ?? true,
      display_order: leader.display_order ?? 10,
    };
    const { data, error } = await supabase.from('student_leaders').upsert(payload).select().single();
    if (error) throw new Error(errMsg(error, 'Failed to save student leader.'));
    return data as StudentLeader;
  }

  const list = readLocal<StudentLeader[]>(KEYS.leaders, SEED_LEADERS);
  if (leader.id) {
    const idx = list.findIndex((l) => l.id === leader.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...leader };
      writeLocal(KEYS.leaders, list);
      return list[idx];
    }
  }
  const created: StudentLeader = {
    id: genId('ldr'),
    position_id: leader.position_id,
    full_name: leader.full_name.trim(),
    photo_url: leader.photo_url || '',
    department_id: leader.department_id || null,
    programme_id: leader.programme_id || null,
    academic_level: leader.academic_level || null,
    session_tenure: leader.session_tenure.trim(),
    biography: (leader.biography ?? '').trim(),
    is_archived: Boolean(leader.is_archived),
    is_published: leader.is_published ?? true,
    display_order: leader.display_order ?? list.length + 1,
  };
  list.push(created);
  writeLocal(KEYS.leaders, list);
  return created;
}

export async function deleteStudentLeader(id: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('student_leaders').delete().eq('id', id);
    if (error) throw new Error(errMsg(error, 'Failed to delete student leader.'));
    return;
  }
  writeLocal(
    KEYS.leaders,
    readLocal<StudentLeader[]>(KEYS.leaders, SEED_LEADERS).filter((l) => l.id !== id)
  );
}

export async function upsertAnnouncement(
  item: Partial<Announcement> & { title: string; content: string; category: Announcement['category'] }
): Promise<Announcement> {
  if (supabase) {
    const payload = {
      ...(item.id ? { id: item.id } : {}),
      title: item.title.trim(),
      category: item.category,
      content: item.content.trim(),
      is_important: Boolean(item.is_important),
      is_published: item.is_published ?? true,
      published_at: item.published_at || new Date().toISOString(),
    };
    const { data, error } = await supabase.from('announcements').upsert(payload).select().single();
    if (error) throw new Error(errMsg(error, 'Failed to save announcement.'));
    return data as Announcement;
  }

  const list = readLocal<Announcement[]>(KEYS.announcements, SEED_ANNOUNCEMENTS);
  if (item.id) {
    const idx = list.findIndex((a) => a.id === item.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...item };
      writeLocal(KEYS.announcements, list);
      return list[idx];
    }
  }
  const created: Announcement = {
    id: genId('ann'),
    title: item.title.trim(),
    category: item.category,
    content: item.content.trim(),
    is_important: Boolean(item.is_important),
    is_published: item.is_published ?? true,
    published_at: new Date().toISOString(),
  };
  list.unshift(created);
  writeLocal(KEYS.announcements, list);
  return created;
}

export async function deleteAnnouncement(id: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('announcements').delete().eq('id', id);
    if (error) throw new Error(errMsg(error, 'Failed to delete announcement.'));
    return;
  }
  writeLocal(
    KEYS.announcements,
    readLocal<Announcement[]>(KEYS.announcements, SEED_ANNOUNCEMENTS).filter((a) => a.id !== id)
  );
}

export async function getAllEnquiries(): Promise<ContactEnquiry[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('contact_enquiries')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(errMsg(error, 'Failed to load enquiries.'));
    return (data ?? []) as ContactEnquiry[];
  }
  return readLocal<ContactEnquiry[]>(KEYS.enquiries, []);
}

export async function updateEnquiry(
  id: string,
  updates: { status: EnquiryStatus; admin_reply?: string }
): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('contact_enquiries').update(updates).eq('id', id);
    if (error) throw new Error(errMsg(error, 'Failed to update enquiry.'));
    return;
  }
  const list = readLocal<ContactEnquiry[]>(KEYS.enquiries, []);
  const idx = list.findIndex((e) => e.id === id);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...updates };
    writeLocal(KEYS.enquiries, list);
  }
}

export async function updateInstitutionSettings(settings: InstitutionSettings): Promise<InstitutionSettings> {
  if (supabase) {
    const { data, error } = await supabase
      .from('institution_settings')
      .upsert({ ...settings, id: 1, updated_at: new Date().toISOString() })
      .select()
      .single();
    if (error) throw new Error(errMsg(error, 'Failed to update settings.'));
    return data as InstitutionSettings;
  }
  writeLocal(KEYS.settings, settings);
  return settings;
}

export async function getAuditLogs(): Promise<AuditLog[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);
    if (error) throw new Error(errMsg(error, 'Failed to load audit logs.'));
    return (data ?? []) as AuditLog[];
  }
  return readLocal<AuditLog[]>(KEYS.auditLogs, []);
}
