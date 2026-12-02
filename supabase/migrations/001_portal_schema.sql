-- ============================================================================
-- FREE JMI – CJMRC STUDENT PORTAL
-- Complete PostgreSQL Schema, RBAC, RLS Security, Business RPCs & Audit Trail
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. ROLES, PERMISSIONS & PROFILES
-- ----------------------------------------------------------------------------
create table if not exists public.roles (
  code text primary key,
  name text not null,
  description text not null default ''
);

create table if not exists public.permissions (
  code text primary key,
  description text not null default ''
);

create table if not exists public.role_permissions (
  role_code text not null references public.roles(code) on delete cascade,
  permission_code text not null references public.permissions(code) on delete cascade,
  primary key (role_code, permission_code)
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null,
  role_code text not null default 'student' references public.roles(code),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.role_permissions enable row level security;
alter table public.profiles enable row level security;

create or replace function public.current_role_code()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role_code from public.profiles where id = auth.uid() and is_active = true;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and is_active = true
      and role_code in ('super_admin', 'academic_admin', 'finance_admin', 'content_admin')
  );
$$;

create or replace function public.has_permission(p_perm text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles pr
    join public.role_permissions rp on rp.role_code = pr.role_code
    where pr.id = auth.uid()
      and pr.is_active = true
      and (pr.role_code = 'super_admin' or rp.permission_code = p_perm)
  );
$$;

create policy "Public read roles metadata"
  on public.roles for select using (true);

create policy "Admins read permissions"
  on public.permissions for select using (public.is_admin());

create policy "Admins read role permissions"
  on public.role_permissions for select using (public.is_admin());

create policy "Users view own profile or admins view all"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users update own name only or super_admin manages profiles"
  on public.profiles for update
  using (auth.uid() = id or public.current_role_code() = 'super_admin')
  with check (
    public.current_role_code() = 'super_admin'
    or (
      auth.uid() = id
      and role_code = (select p.role_code from public.profiles p where p.id = auth.uid())
      and is_active = (select p.is_active from public.profiles p where p.id = auth.uid())
    )
  );

-- ----------------------------------------------------------------------------
-- 2. AUDIT LOGGING (IMMUTABLE TRAIL)
-- ----------------------------------------------------------------------------
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  actor_email text,
  actor_role text,
  action text not null,
  entity_table text not null,
  entity_id text,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz not null default now()
);

alter table public.audit_logs enable row level security;

create policy "Admins view audit logs"
  on public.audit_logs for select
  using (public.is_admin());

create or replace function public.record_audit_log(
  p_action text,
  p_entity_table text,
  p_entity_id text,
  p_old_data jsonb default null,
  p_new_data jsonb default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
  v_role text;
begin
  select email, role_code into v_email, v_role from public.profiles where id = auth.uid();
  insert into public.audit_logs (actor_id, actor_email, actor_role, action, entity_table, entity_id, old_data, new_data)
  values (auth.uid(), v_email, v_role, p_action, p_entity_table, p_entity_id, p_old_data, p_new_data);
end;
$$;

-- ----------------------------------------------------------------------------
-- 3. INSTITUTION SETTINGS (EDITABLE PLACEHOLDERS, NO INVENTED CLAIMS)
-- ----------------------------------------------------------------------------
create table if not exists public.institution_settings (
  id integer primary key default 1 check (id = 1),
  institution_name text not null default 'FREE JMI – CJMRC',
  portal_title text not null default 'FREE JMI – CJMRC Student Portal',
  hero_headline text not null default 'Your Academic Journey, All in One Place.',
  hero_subtext text not null default 'Welcome to the FREE JMI – CJMRC Student Portal. Access your academic records, manage your courses, make payments and stay connected with your academic community.',
  about_intro text not null default '[Editable Institutional Introduction: Provide an overview of FREE JMI – CJMRC, its academic purpose, and student community.]',
  about_history text not null default '[Editable History & Background: Add verified founding background and milestones provided by the institution.]',
  mission_statement text not null default '[Editable Mission Statement: Add the institution''s official mission statement here.]',
  vision_statement text not null default '[Editable Vision Statement: Add the institution''s official vision statement here.]',
  core_values text[] not null default array['Academic Integrity', 'Excellence & Scholarship', 'Transparency', 'Community & Service'],
  why_choose_us text[] not null default array[
    'Centralised academic records and course registration',
    'Transparent school fee breakdowns and verified receipts',
    'Timely publication of approved examination results',
    'Active Students'' Union representation and student support'
  ],
  union_about text not null default '[Editable Students'' Union Overview: Describe the mandate and governance structure of the FREE JMI – CJMRC Students'' Union.]',
  union_mission text not null default '[Editable Union Mission: Represent student interests, foster academic support, and uphold student welfare.]',
  union_vision text not null default '[Editable Union Vision: A unified, accountable, and supportive student community.]',
  official_email text not null default 'portal@freejmi-cjmrc.edu.example',
  official_phone text not null default '+234 (0) 000 000 0000',
  institution_address text not null default '[Official Institutional Campus Address — Editable in Admin Dashboard]',
  support_hours text not null default 'Monday – Friday: 8:00 AM – 4:00 PM',
  require_admission_approval boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.institution_settings enable row level security;

create policy "Public read institution settings"
  on public.institution_settings for select using (true);

create policy "Content or super admins update institution settings"
  on public.institution_settings for all
  using (public.has_permission('manage_content'))
  with check (public.has_permission('manage_content'));

-- ----------------------------------------------------------------------------
-- 4. ACADEMIC STRUCTURE: SESSIONS, SEMESTERS, DEPARTMENTS, PROGRAMMES
-- ----------------------------------------------------------------------------
create table if not exists public.academic_sessions (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  is_current boolean not null default false,
  starts_at date,
  ends_at date,
  created_at timestamptz not null default now()
);

alter table public.academic_sessions enable row level security;

create policy "Public read academic sessions"
  on public.academic_sessions for select using (true);

create policy "Academic admins manage sessions"
  on public.academic_sessions for all
  using (public.has_permission('manage_academics'))
  with check (public.has_permission('manage_academics'));

create table if not exists public.semesters (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.academic_sessions(id) on delete cascade,
  name text not null check (name in ('First Semester', 'Second Semester')),
  is_current boolean not null default false,
  created_at timestamptz not null default now(),
  unique (session_id, name)
);

alter table public.semesters enable row level security;

create policy "Public read semesters"
  on public.semesters for select using (true);

create policy "Academic admins manage semesters"
  on public.semesters for all
  using (public.has_permission('manage_academics'))
  with check (public.has_permission('manage_academics'));

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  description text not null default '',
  created_at timestamptz not null default now()
);

alter table public.departments enable row level security;

create policy "Public read departments"
  on public.departments for select using (true);

create policy "Academic admins manage departments"
  on public.departments for all
  using (public.has_permission('manage_academics'))
  with check (public.has_permission('manage_academics'));

create table if not exists public.programmes (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.departments(id) on delete cascade,
  code text unique not null,
  name text not null,
  degree_type text not null default 'Undergraduate',
  duration_years integer not null default 4 check (duration_years > 0),
  description text not null default '',
  created_at timestamptz not null default now()
);

alter table public.programmes enable row level security;

create policy "Public read programmes"
  on public.programmes for select using (true);

create policy "Academic admins manage programmes"
  on public.programmes for all
  using (public.has_permission('manage_academics'))
  with check (public.has_permission('manage_academics'));

create table if not exists public.registration_periods (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.academic_sessions(id) on delete cascade,
  semester_id uuid not null references public.semesters(id) on delete cascade,
  title text not null,
  opens_at timestamptz not null,
  closes_at timestamptz not null,
  min_units integer not null default 12 check (min_units >= 0),
  max_units integer not null default 24 check (max_units >= min_units),
  is_open boolean not null default true,
  created_at timestamptz not null default now(),
  unique (session_id, semester_id)
);

alter table public.registration_periods enable row level security;

create policy "Public read registration periods"
  on public.registration_periods for select using (true);

create policy "Academic admins manage registration periods"
  on public.registration_periods for all
  using (public.has_permission('manage_academics'))
  with check (public.has_permission('manage_academics'));

-- ----------------------------------------------------------------------------
-- 5. STUDENTS TABLE & REGISTRATION TRIGGER
-- ----------------------------------------------------------------------------
create table if not exists public.students (
  id uuid primary key references auth.users(id) on delete cascade,
  student_number text unique,
  admission_number text unique,
  full_name text not null,
  email text unique not null,
  phone text not null default '',
  date_of_birth date,
  gender text check (gender in ('Male', 'Female', 'Other', 'Prefer not to say') or gender is null),
  residential_address text not null default '',
  department_id uuid references public.departments(id) on delete set null,
  programme_id uuid references public.programmes(id) on delete set null,
  academic_level integer not null default 100 check (academic_level in (100, 200, 300, 400, 500, 600)),
  current_session_id uuid references public.academic_sessions(id) on delete set null,
  avatar_url text not null default '',
  approval_status text not null default 'pending' check (approval_status in ('pending', 'approved', 'rejected', 'suspended')),
  approval_notes text,
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.students enable row level security;

create policy "Students view own record or admins view all"
  on public.students for select
  using (auth.uid() = id or public.is_admin());

create policy "Students update permitted personal fields only"
  on public.students for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and student_number is not distinct from (select s.student_number from public.students s where s.id = auth.uid())
    and admission_number is not distinct from (select s.admission_number from public.students s where s.id = auth.uid())
    and department_id is not distinct from (select s.department_id from public.students s where s.id = auth.uid())
    and programme_id is not distinct from (select s.programme_id from public.students s where s.id = auth.uid())
    and academic_level = (select s.academic_level from public.students s where s.id = auth.uid())
    and current_session_id is not distinct from (select s.current_session_id from public.students s where s.id = auth.uid())
    and approval_status = (select s.approval_status from public.students s where s.id = auth.uid())
  );

create policy "Admins manage student records"
  on public.students for all
  using (public.has_permission('manage_students'))
  with check (public.has_permission('manage_students'));

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_full_name text := coalesce(nullif(trim(v_meta ->> 'full_name'), ''), split_part(new.email, '@', 1));
  v_dept_id uuid;
  v_prog_id uuid;
  v_sess_id uuid;
  v_level integer := 100;
  v_dob date;
begin
  insert into public.profiles (id, full_name, email, role_code)
  values (new.id, v_full_name, new.email, 'student')
  on conflict (id) do nothing;

  if coalesce(v_meta ->> 'register_as_student', 'true') = 'true' then
    begin
      v_dept_id := nullif(v_meta ->> 'department_id', '')::uuid;
    exception when others then v_dept_id := null;
    end;
    begin
      v_prog_id := nullif(v_meta ->> 'programme_id', '')::uuid;
    exception when others then v_prog_id := null;
    end;
    begin
      v_sess_id := nullif(v_meta ->> 'current_session_id', '')::uuid;
    exception when others then v_sess_id := null;
    end;
    begin
      v_level := coalesce(nullif(v_meta ->> 'academic_level', '')::integer, 100);
    exception when others then v_level := 100;
    end;
    begin
      v_dob := nullif(v_meta ->> 'date_of_birth', '')::date;
    exception when others then v_dob := null;
    end;

    insert into public.students (
      id, admission_number, full_name, email, phone, date_of_birth, gender,
      residential_address, department_id, programme_id, academic_level, current_session_id, approval_status
    )
    values (
      new.id,
      nullif(trim(v_meta ->> 'admission_number'), ''),
      v_full_name,
      new.email,
      coalesce(trim(v_meta ->> 'phone'), ''),
      v_dob,
      nullif(trim(v_meta ->> 'gender'), ''),
      coalesce(trim(v_meta ->> 'residential_address'), ''),
      v_dept_id,
      v_prog_id,
      v_level,
      v_sess_id,
      'pending'
    )
    on conflict (id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- Admin RPC to approve/reject student registration & assign official matric/student number
create or replace function public.admin_review_student_registration(
  p_student_id uuid,
  p_approval_status text,
  p_student_number text default null,
  p_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_old public.students%rowtype;
  v_new public.students%rowtype;
  v_assigned_number text;
begin
  if not public.has_permission('manage_students') then
    raise exception 'AUTHORIZATION_ERROR: You do not have permission to review student registrations.';
  end if;

  if p_approval_status not in ('approved', 'rejected', 'suspended', 'pending') then
    raise exception 'VALIDATION_ERROR: Invalid approval status.';
  end if;

  select * into v_old from public.students where id = p_student_id;
  if not found then
    raise exception 'VALIDATION_ERROR: Student record not found.';
  end if;

  v_assigned_number := coalesce(
    nullif(trim(p_student_number), ''),
    v_old.student_number,
    case when p_approval_status = 'approved'
      then 'JMI/' || to_char(now(), 'YYYY') || '/' || lpad((floor(random() * 9000 + 1000))::text, 4, '0')
      else null
    end
  );

  update public.students
     set approval_status = p_approval_status,
         student_number = v_assigned_number,
         approval_notes = nullif(trim(coalesce(p_notes, '')), ''),
         approved_by = auth.uid(),
         approved_at = case when p_approval_status = 'approved' then now() else approved_at end,
         updated_at = now()
   where id = p_student_id
   returning * into v_new;

  perform public.record_audit_log(
    'review_student_registration',
    'students',
    p_student_id::text,
    to_jsonb(v_old),
    to_jsonb(v_new)
  );

  return to_jsonb(v_new);
end;
$$;

-- ----------------------------------------------------------------------------
-- 6. COURSES & COURSE REGISTRATIONS
-- ----------------------------------------------------------------------------
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  title text not null,
  description text not null default '',
  units integer not null check (units between 1 and 12),
  department_id uuid not null references public.departments(id) on delete cascade,
  programme_id uuid references public.programmes(id) on delete set null,
  academic_level integer not null check (academic_level in (100, 200, 300, 400, 500, 600)),
  semester_name text not null check (semester_name in ('First Semester', 'Second Semester')),
  is_elective boolean not null default false,
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.courses enable row level security;

create policy "Public read courses"
  on public.courses for select using (true);

create policy "Academic admins manage courses"
  on public.courses for all
  using (public.has_permission('manage_academics'))
  with check (public.has_permission('manage_academics'));

create table if not exists public.course_registrations (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  session_id uuid not null references public.academic_sessions(id) on delete cascade,
  semester_id uuid not null references public.semesters(id) on delete cascade,
  status text not null default 'registered' check (status in ('registered', 'dropped')),
  registered_at timestamptz not null default now(),
  unique (student_id, course_id, session_id, semester_id)
);

alter table public.course_registrations enable row level security;

create policy "Students read own course registrations or admins read all"
  on public.course_registrations for select
  using (auth.uid() = student_id or public.is_admin());

create policy "Academic admins manage course registrations"
  on public.course_registrations for all
  using (public.has_permission('manage_academics'))
  with check (public.has_permission('manage_academics'));

-- Safe server-side RPC enforcing unit limits, eligibility, deadlines & duplicates
create or replace function public.register_student_course(
  p_course_id uuid,
  p_session_id uuid,
  p_semester_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_student public.students%rowtype;
  v_course public.courses%rowtype;
  v_semester public.semesters%rowtype;
  v_period public.registration_periods%rowtype;
  v_current_units integer := 0;
  v_existing_id uuid;
  v_reg_id uuid;
begin
  select * into v_student from public.students where id = auth.uid();
  if not found then
    raise exception 'VALIDATION_ERROR: Student profile not found.';
  end if;

  if v_student.approval_status <> 'approved' then
    raise exception 'VALIDATION_ERROR: Your admission registration is still pending administrator approval.';
  end if;

  select * into v_semester from public.semesters where id = p_semester_id and session_id = p_session_id;
  if not found then
    raise exception 'VALIDATION_ERROR: Invalid academic session or semester.';
  end if;

  select * into v_period
    from public.registration_periods
   where session_id = p_session_id
     and semester_id = p_semester_id;

  if not found or not v_period.is_open or now() < v_period.opens_at or now() > v_period.closes_at then
    raise exception 'VALIDATION_ERROR: Course registration is currently closed for this semester.';
  end if;

  select * into v_course from public.courses where id = p_course_id;
  if not found or not v_course.is_available then
    raise exception 'VALIDATION_ERROR: Selected course is not available for registration.';
  end if;

  if v_course.semester_name <> v_semester.name then
    raise exception 'VALIDATION_ERROR: This course is offered in % and cannot be registered in %.', v_course.semester_name, v_semester.name;
  end if;

  if v_course.academic_level <> v_student.academic_level then
    raise exception 'VALIDATION_ERROR: You are only eligible for % Level courses.', v_student.academic_level;
  end if;

  if v_course.programme_id is not null and v_course.programme_id <> v_student.programme_id then
    raise exception 'VALIDATION_ERROR: This course is outside your enrolled programme.';
  end if;

  if v_course.programme_id is null and v_course.department_id <> v_student.department_id then
    raise exception 'VALIDATION_ERROR: This course belongs to a different department.';
  end if;

  select id into v_existing_id
    from public.course_registrations
   where student_id = auth.uid()
     and course_id = p_course_id
     and session_id = p_session_id
     and semester_id = p_semester_id
     and status = 'registered';

  if v_existing_id is not null then
    raise exception 'VALIDATION_ERROR: You have already registered for %.', v_course.code;
  end if;

  select coalesce(sum(c.units), 0) into v_current_units
    from public.course_registrations cr
    join public.courses c on c.id = cr.course_id
   where cr.student_id = auth.uid()
     and cr.session_id = p_session_id
     and cr.semester_id = p_semester_id
     and cr.status = 'registered';

  if v_current_units + v_course.units > v_period.max_units then
    raise exception 'VALIDATION_ERROR: Registering % (% units) exceeds the maximum limit of % units.', v_course.code, v_course.units, v_period.max_units;
  end if;

  insert into public.course_registrations (student_id, course_id, session_id, semester_id, status)
  values (auth.uid(), p_course_id, p_session_id, p_semester_id, 'registered')
  on conflict (student_id, course_id, session_id, semester_id)
  do update set status = 'registered', registered_at = now()
  returning id into v_reg_id;

  return jsonb_build_object('id', v_reg_id, 'course_code', v_course.code, 'units', v_course.units);
end;
$$;

create or replace function public.drop_student_course(p_registration_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_reg public.course_registrations%rowtype;
  v_period public.registration_periods%rowtype;
begin
  select * into v_reg
    from public.course_registrations
   where id = p_registration_id
     and student_id = auth.uid();

  if not found then
    raise exception 'VALIDATION_ERROR: Registration record not found.';
  end if;

  select * into v_period
    from public.registration_periods
   where session_id = v_reg.session_id
     and semester_id = v_reg.semester_id;

  if not found or not v_period.is_open or now() > v_period.closes_at then
    raise exception 'VALIDATION_ERROR: Course drop deadline has passed.';
  end if;

  delete from public.course_registrations where id = p_registration_id and student_id = auth.uid();
end;
$$;

-- ----------------------------------------------------------------------------
-- 7. STUDENT RESULTS (PUBLISHED ONLY FOR STUDENTS + AUDIT TRAIL)
-- ----------------------------------------------------------------------------
create table if not exists public.student_results (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  session_id uuid not null references public.academic_sessions(id) on delete cascade,
  semester_id uuid not null references public.semesters(id) on delete cascade,
  ca_score numeric(5,2) not null default 0 check (ca_score >= 0 and ca_score <= 40),
  exam_score numeric(5,2) not null default 0 check (exam_score >= 0 and exam_score <= 70),
  total_score numeric(5,2) not null default 0 check (total_score >= 0 and total_score <= 100),
  grade text not null default 'F',
  grade_point numeric(3,2) not null default 0.00,
  remarks text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_by uuid references auth.users(id) on delete set null,
  published_at timestamptz,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, course_id, session_id, semester_id)
);

alter table public.student_results enable row level security;

create policy "Students read ONLY their own published results"
  on public.student_results for select
  using ((auth.uid() = student_id and status = 'published') or public.has_permission('manage_results'));

create policy "Academic admins manage results"
  on public.student_results for all
  using (public.has_permission('manage_results'))
  with check (public.has_permission('manage_results'));

create or replace function public.audit_student_results()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    perform public.record_audit_log('insert_result', 'student_results', new.id::text, null, to_jsonb(new));
    return new;
  elsif tg_op = 'UPDATE' then
    perform public.record_audit_log('update_result', 'student_results', new.id::text, to_jsonb(old), to_jsonb(new));
    return new;
  elsif tg_op = 'DELETE' then
    perform public.record_audit_log('delete_result', 'student_results', old.id::text, to_jsonb(old), null);
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_audit_student_results on public.student_results;
create trigger trg_audit_student_results
  after insert or update or delete on public.student_results
  for each row execute function public.audit_student_results();

-- ----------------------------------------------------------------------------
-- 8. SCHOOL FEES, PAYMENTS & RECEIPTS
-- ----------------------------------------------------------------------------
create table if not exists public.fee_categories (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  description text not null default ''
);

alter table public.fee_categories enable row level security;

create policy "Public read fee categories"
  on public.fee_categories for select using (true);

create policy "Finance admins manage fee categories"
  on public.fee_categories for all
  using (public.has_permission('manage_finance'))
  with check (public.has_permission('manage_finance'));

create table if not exists public.school_fees (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category_id uuid not null references public.fee_categories(id) on delete restrict,
  session_id uuid not null references public.academic_sessions(id) on delete cascade,
  programme_id uuid references public.programmes(id) on delete cascade,
  department_id uuid references public.departments(id) on delete cascade,
  academic_level integer check (academic_level in (100, 200, 300, 400, 500, 600) or academic_level is null),
  amount_ngn integer not null check (amount_ngn >= 0),
  due_date date,
  is_mandatory boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.school_fees enable row level security;

create policy "Public read school fees"
  on public.school_fees for select using (true);

create policy "Finance admins manage school fees"
  on public.school_fees for all
  using (public.has_permission('manage_finance'))
  with check (public.has_permission('manage_finance'));

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  session_id uuid not null references public.academic_sessions(id) on delete restrict,
  fee_id uuid references public.school_fees(id) on delete set null,
  reference text unique not null,
  description text not null,
  amount_ngn integer not null check (amount_ngn > 0),
  gateway text not null check (gateway in ('paystack', 'flutterwave', 'bank_transfer')),
  status text not null default 'pending' check (status in ('pending', 'pending_verification', 'verified', 'failed')),
  gateway_response jsonb,
  paid_at timestamptz,
  verified_by uuid references auth.users(id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.payments enable row level security;

create policy "Students read own payments or finance admins read all"
  on public.payments for select
  using (auth.uid() = student_id or public.has_permission('manage_finance'));

create policy "Finance admins manage payments"
  on public.payments for all
  using (public.has_permission('manage_finance'))
  with check (public.has_permission('manage_finance'));

create table if not exists public.payment_receipts (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid unique not null references public.payments(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  receipt_number text unique not null,
  amount_ngn integer not null,
  issued_at timestamptz not null default now()
);

alter table public.payment_receipts enable row level security;

create policy "Students read own receipts or finance admins read all"
  on public.payment_receipts for select
  using (auth.uid() = student_id or public.has_permission('manage_finance'));

create policy "Finance admins manage receipts"
  on public.payment_receipts for all
  using (public.has_permission('manage_finance'))
  with check (public.has_permission('manage_finance'));

-- Student initiates a payment intent (ALWAYS starts as pending / pending_verification; NEVER auto-verified)
create or replace function public.create_payment_intent(
  p_session_id uuid,
  p_fee_id uuid,
  p_description text,
  p_amount_ngn integer,
  p_gateway text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_student public.students%rowtype;
  v_ref text;
  v_status text;
  v_payment public.payments%rowtype;
begin
  select * into v_student from public.students where id = auth.uid();
  if not found then
    raise exception 'VALIDATION_ERROR: Student record not found.';
  end if;

  if v_student.approval_status <> 'approved' then
    raise exception 'VALIDATION_ERROR: Your registration must be approved before initiating fee payments.';
  end if;

  if p_amount_ngn is null or p_amount_ngn <= 0 then
    raise exception 'VALIDATION_ERROR: Payment amount must be greater than zero.';
  end if;

  if p_gateway not in ('paystack', 'flutterwave', 'bank_transfer') then
    raise exception 'VALIDATION_ERROR: Unsupported payment method.';
  end if;

  v_ref := 'JMI-PAY-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
  v_status := case when p_gateway = 'bank_transfer' then 'pending_verification' else 'pending' end;

  insert into public.payments (student_id, session_id, fee_id, reference, description, amount_ngn, gateway, status)
  values (auth.uid(), p_session_id, p_fee_id, v_ref, trim(p_description), p_amount_ngn, p_gateway, v_status)
  returning * into v_payment;

  return to_jsonb(v_payment);
end;
$$;

-- Finance / Super Admin verification RPC (or called by Edge Function after provider verification)
create or replace function public.verify_payment_record(
  p_payment_id uuid,
  p_new_status text,
  p_gateway_response jsonb default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_old public.payments%rowtype;
  v_new public.payments%rowtype;
  v_receipt_num text;
begin
  if not public.has_permission('manage_finance') then
    raise exception 'AUTHORIZATION_ERROR: Only finance administrators can verify payments.';
  end if;

  if p_new_status not in ('verified', 'failed', 'pending_verification') then
    raise exception 'VALIDATION_ERROR: Invalid payment verification status.';
  end if;

  select * into v_old from public.payments where id = p_payment_id;
  if not found then
    raise exception 'VALIDATION_ERROR: Payment record not found.';
  end if;

  update public.payments
     set status = p_new_status,
         gateway_response = coalesce(p_gateway_response, gateway_response),
         paid_at = case when p_new_status = 'verified' then coalesce(paid_at, now()) else paid_at end,
         verified_by = case when p_new_status = 'verified' then auth.uid() else verified_by end,
         verified_at = case when p_new_status = 'verified' then now() else verified_at end
   where id = p_payment_id
   returning * into v_new;

  if p_new_status = 'verified' then
    v_receipt_num := 'RCP-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));
    insert into public.payment_receipts (payment_id, student_id, receipt_number, amount_ngn)
    values (v_new.id, v_new.student_id, v_receipt_num, v_new.amount_ngn)
    on conflict (payment_id) do nothing;
  end if;

  perform public.record_audit_log('verify_payment', 'payments', p_payment_id::text, to_jsonb(v_old), to_jsonb(v_new));
  return to_jsonb(v_new);
end;
$$;

-- ----------------------------------------------------------------------------
-- 9. STUDENT LEADERSHIP & STUDENTS' UNION
-- ----------------------------------------------------------------------------
create table if not exists public.leadership_positions (
  id uuid primary key default gen_random_uuid(),
  title text unique not null,
  category text not null default 'executive' check (category in ('executive', 'departmental', 'class')),
  display_order integer not null default 0,
  description text not null default ''
);

alter table public.leadership_positions enable row level security;

create policy "Public read leadership positions"
  on public.leadership_positions for select using (true);

create policy "Content admins manage leadership positions"
  on public.leadership_positions for all
  using (public.has_permission('manage_content'))
  with check (public.has_permission('manage_content'));

create table if not exists public.student_leaders (
  id uuid primary key default gen_random_uuid(),
  position_id uuid not null references public.leadership_positions(id) on delete restrict,
  full_name text not null,
  photo_url text not null default '',
  department_id uuid references public.departments(id) on delete set null,
  programme_id uuid references public.programmes(id) on delete set null,
  academic_level integer,
  session_tenure text not null,
  biography text not null default '',
  is_archived boolean not null default false,
  is_published boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.student_leaders enable row level security;

create policy "Public read published student leaders"
  on public.student_leaders for select
  using (is_published = true or public.has_permission('manage_content'));

create policy "Content admins manage student leaders"
  on public.student_leaders for all
  using (public.has_permission('manage_content'))
  with check (public.has_permission('manage_content'));

-- ----------------------------------------------------------------------------
-- 10. ANNOUNCEMENTS, NOTIFICATIONS & CONTACT ENQUIRIES
-- ----------------------------------------------------------------------------
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'general' check (category in ('academic', 'registration', 'examination', 'payment', 'union', 'general')),
  content text not null,
  is_important boolean not null default false,
  is_published boolean not null default true,
  published_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.announcements enable row level security;

create policy "Public read published announcements"
  on public.announcements for select
  using (is_published = true or public.has_permission('manage_content'));

create policy "Content admins manage announcements"
  on public.announcements for all
  using (public.has_permission('manage_content'))
  with check (public.has_permission('manage_content'));

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  title text not null,
  message text not null,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.notifications enable row level security;

create policy "Users read own or broadcast notifications"
  on public.notifications for select
  using (user_id is null or auth.uid() = user_id or public.is_admin());

create policy "Users mark own notifications read"
  on public.notifications for update
  using (auth.uid() = user_id);

create policy "Admins manage notifications"
  on public.notifications for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null default '',
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'in_review', 'resolved')),
  admin_reply text,
  created_at timestamptz not null default now()
);

alter table public.contact_enquiries enable row level security;

create policy "Public submit contact enquiries"
  on public.contact_enquiries for insert
  with check (
    coalesce(trim(full_name), '') <> ''
    and coalesce(trim(email), '') <> ''
    and coalesce(trim(message), '') <> ''
  );

create policy "Admins manage contact enquiries"
  on public.contact_enquiries for all
  using (public.has_permission('manage_content'))
  with check (public.has_permission('manage_content'));

-- ----------------------------------------------------------------------------
-- 11. STORAGE BUCKETS FOR AVATARS & LEADERSHIP PORTRAITS
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('portal-media', 'portal-media', true)
on conflict (id) do nothing;

create policy "Public read portal media"
  on storage.objects for select
  using (bucket_id = 'portal-media');

create policy "Authenticated users upload own avatar or admins upload media"
  on storage.objects for insert
  with check (
    bucket_id = 'portal-media'
    and (
      public.is_admin()
      or (auth.uid() is not null and (storage.foldername(name))[1] = 'avatars' and (storage.foldername(name))[2] = auth.uid()::text)
    )
  );

create policy "Admins update or delete portal media"
  on storage.objects for update
  using (bucket_id = 'portal-media' and public.is_admin());

create policy "Admins delete portal media"
  on storage.objects for delete
  using (bucket_id = 'portal-media' and public.is_admin());
