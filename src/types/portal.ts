export type RoleCode =
  | 'student'
  | 'super_admin'
  | 'academic_admin'
  | 'finance_admin'
  | 'content_admin';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'suspended';
export type SemesterName = 'First Semester' | 'Second Semester';
export type ResultStatus = 'draft' | 'published';
export type PaymentGateway = 'paystack' | 'flutterwave' | 'bank_transfer';
export type PaymentStatus = 'pending' | 'pending_verification' | 'verified' | 'failed';
export type AnnouncementCategory =
  | 'academic'
  | 'registration'
  | 'examination'
  | 'payment'
  | 'union'
  | 'general';
export type EnquiryStatus = 'new' | 'in_review' | 'resolved';

export interface InstitutionSettings {
  id: number;
  institution_name: string;
  portal_title: string;
  hero_headline: string;
  hero_subtext: string;
  about_intro: string;
  about_history: string;
  mission_statement: string;
  vision_statement: string;
  core_values: string[];
  why_choose_us: string[];
  union_about: string;
  union_mission: string;
  union_vision: string;
  official_email: string;
  official_phone: string;
  institution_address: string;
  support_hours: string;
  require_admission_approval: boolean;
}

export interface AcademicSession {
  id: string;
  name: string;
  is_current: boolean;
  starts_at: string | null;
  ends_at: string | null;
}

export interface Semester {
  id: string;
  session_id: string;
  name: SemesterName;
  is_current: boolean;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  description: string;
}

export interface Programme {
  id: string;
  department_id: string;
  code: string;
  name: string;
  degree_type: string;
  duration_years: number;
  description: string;
}

export interface RegistrationPeriod {
  id: string;
  session_id: string;
  semester_id: string;
  title: string;
  opens_at: string;
  closes_at: string;
  min_units: number;
  max_units: number;
  is_open: boolean;
}

export interface StudentRecord {
  id: string;
  student_number: string | null;
  admission_number: string | null;
  full_name: string;
  email: string;
  phone: string;
  date_of_birth: string | null;
  gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say' | null;
  residential_address: string;
  department_id: string | null;
  programme_id: string | null;
  academic_level: number;
  current_session_id: string | null;
  avatar_url: string;
  approval_status: ApprovalStatus;
  approval_notes: string | null;
  approved_at: string | null;
  created_at: string;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  description: string;
  units: number;
  department_id: string;
  programme_id: string | null;
  academic_level: number;
  semester_name: SemesterName;
  is_elective: boolean;
  is_available: boolean;
}

export interface CourseRegistration {
  id: string;
  student_id: string;
  course_id: string;
  session_id: string;
  semester_id: string;
  status: 'registered' | 'dropped';
  registered_at: string;
  course?: Course;
}

export interface StudentResult {
  id: string;
  student_id: string;
  course_id: string;
  session_id: string;
  semester_id: string;
  ca_score: number;
  exam_score: number;
  total_score: number;
  grade: string;
  grade_point: number;
  remarks: string;
  status: ResultStatus;
  published_at: string | null;
  course?: Course;
}

export interface FeeCategory {
  id: string;
  code: string;
  name: string;
  description: string;
}

export interface SchoolFee {
  id: string;
  title: string;
  category_id: string;
  session_id: string;
  programme_id: string | null;
  department_id: string | null;
  academic_level: number | null;
  amount_ngn: number;
  due_date: string | null;
  is_mandatory: boolean;
}

export interface PaymentRecord {
  id: string;
  student_id: string;
  session_id: string;
  fee_id: string | null;
  reference: string;
  description: string;
  amount_ngn: number;
  gateway: PaymentGateway;
  status: PaymentStatus;
  paid_at: string | null;
  verified_at: string | null;
  created_at: string;
  receipt?: PaymentReceipt | null;
}

export interface PaymentReceipt {
  id: string;
  payment_id: string;
  student_id: string;
  receipt_number: string;
  amount_ngn: number;
  issued_at: string;
}

export interface LeadershipPosition {
  id: string;
  title: string;
  category: 'executive' | 'departmental' | 'class';
  display_order: number;
  description: string;
}

export interface StudentLeader {
  id: string;
  position_id: string;
  full_name: string;
  photo_url: string;
  department_id: string | null;
  programme_id: string | null;
  academic_level: number | null;
  session_tenure: string;
  biography: string;
  is_archived: boolean;
  is_published: boolean;
  display_order: number;
}

export interface Announcement {
  id: string;
  title: string;
  category: AnnouncementCategory;
  content: string;
  is_important: boolean;
  is_published: boolean;
  published_at: string;
}

export interface ContactEnquiry {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  admin_reply: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  actor_email: string | null;
  actor_role: string | null;
  action: string;
  entity_table: string;
  entity_id: string | null;
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  created_at: string;
}

export interface PortalUserSession {
  id: string;
  email: string;
  full_name: string;
  role_code: RoleCode;
  mode: 'supabase' | 'local-preview';
}
