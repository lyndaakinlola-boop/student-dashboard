-- ============================================================================
-- FREE JMI – CJMRC STUDENT PORTAL
-- Starter Roles, Permissions, Academic Structure & Clearly Labelled Sample Data
-- ============================================================================

-- 1. Roles & Permissions
insert into public.roles (code, name, description) values
  ('student', 'Student', 'Enrolled or prospective student with access only to own academic and financial records.'),
  ('super_admin', 'Super Administrator', 'Full institutional control including role assignment and audit oversight.'),
  ('academic_admin', 'Academic & Exams Officer', 'Manages departments, programmes, courses, registration windows, students, and results.'),
  ('finance_admin', 'Bursar / Finance Officer', 'Manages fee schedules, payment verification, receipts, and financial reports.'),
  ('content_admin', 'Portal & Union Communications Admin', 'Manages announcements, Students'' Union leadership, institution info, and contact enquiries.')
on conflict (code) do nothing;

insert into public.permissions (code, description) values
  ('manage_students', 'Review student registrations and edit official student records'),
  ('manage_academics', 'Manage sessions, semesters, departments, programmes, courses, and registration periods'),
  ('manage_results', 'Upload, edit, and publish student examination results'),
  ('manage_finance', 'Manage school fees, verify payments, and issue receipts'),
  ('manage_content', 'Manage announcements, student leadership, institution settings, and enquiries')
on conflict (code) do nothing;

insert into public.role_permissions (role_code, permission_code) values
  ('academic_admin', 'manage_students'),
  ('academic_admin', 'manage_academics'),
  ('academic_admin', 'manage_results'),
  ('finance_admin', 'manage_finance'),
  ('content_admin', 'manage_content')
on conflict do nothing;

-- 2. Institution Settings
insert into public.institution_settings (id) values (1) on conflict (id) do nothing;

-- 3. Academic Sessions & Semesters
insert into public.academic_sessions (name, is_current, starts_at, ends_at) values
  ('2025/2026', true, '2025-10-01', '2026-08-31'),
  ('2026/2027', false, '2026-10-01', '2027-08-31')
on conflict (name) do nothing;

with sess as (select id from public.academic_sessions where name = '2025/2026')
insert into public.semesters (session_id, name, is_current)
select sess.id, v.name, v.is_current
from sess, (values ('First Semester', true), ('Second Semester', false)) as v(name, is_current)
on conflict (session_id, name) do nothing;

with sess as (select id from public.academic_sessions where name = '2025/2026'),
     sem as (select id from public.semesters where name = 'First Semester' limit 1)
insert into public.registration_periods (session_id, semester_id, title, opens_at, closes_at, min_units, max_units, is_open)
select sess.id, sem.id, '2025/2026 First Semester Course Registration', now() - interval '7 days', now() + interval '120 days', 12, 24, true
from sess, sem
on conflict (session_id, semester_id) do nothing;

-- 4. Sample Departments & Programmes (Editable by Admin)
insert into public.departments (code, name, description) values
  ('CSC', 'Department of Computer Science', 'Computing, software engineering, data systems, and information technology.'),
  ('ACC', 'Department of Accounting & Finance', 'Financial reporting, auditing, corporate finance, and public sector accounting.'),
  ('BUS', 'Department of Business Administration', 'Organisational leadership, strategic management, and entrepreneurship.'),
  ('LAW', 'Department of Legal & Jurisprudence Studies', 'Constitutional principles, commercial law, and institutional governance.')
on conflict (code) do nothing;

with depts as (select id, code from public.departments)
insert into public.programmes (department_id, code, name, degree_type, duration_years, description)
select d.id, v.code, v.name, v.degree_type, v.years, v.desc_text
from (values
  ('CSC', 'B.SC-CSC', 'B.Sc. Computer Science', 'Undergraduate', 4, 'Sample programme structure covering algorithms, databases, and systems architecture.'),
  ('ACC', 'B.SC-ACC', 'B.Sc. Accounting', 'Undergraduate', 4, 'Sample programme structure covering financial accounting, taxation, and auditing.'),
  ('BUS', 'B.SC-BUS', 'B.Sc. Business Administration', 'Undergraduate', 4, 'Sample programme structure covering operations, marketing, and strategic leadership.'),
  ('LAW', 'LLB-LAW', 'LL.B. Law', 'Undergraduate', 5, 'Sample programme structure covering legal theory, contracts, and constitutional law.')
) as v(dept_code, code, name, degree_type, years, desc_text)
join depts d on d.code = v.dept_code
on conflict (code) do nothing;

-- 5. Sample Courses (Editable by Admin)
with depts as (select id, code from public.departments),
     progs as (select id, code from public.programmes)
insert into public.courses (code, title, description, units, department_id, programme_id, academic_level, semester_name, is_elective, is_available)
select v.code, v.title, v.descr, v.units, d.id, p.id, v.lvl, v.sem, v.elective, true
from (values
  ('CSC101', 'Introduction to Computing & Problem Solving', 'Foundations of computation, binary logic, and structured algorithm design.', 3, 'CSC', 'B.SC-CSC', 100, 'First Semester', false),
  ('CSC103', 'Structured Programming Principles', 'Variables, control flow, modular functions, and debugging methodologies.', 3, 'CSC', 'B.SC-CSC', 100, 'First Semester', false),
  ('GNS101', 'Academic Writing & Communication Skills', 'University-level academic composition, citations, and critical reading.', 2, 'CSC', null, 100, 'First Semester', false),
  ('MTH101', 'Elementary Algebra & Calculus I', 'Sets, matrices, limits, differentiation, and foundational proofs.', 3, 'CSC', 'B.SC-CSC', 100, 'First Semester', false),
  ('CSC102', 'Data Structures & Algorithms', 'Arrays, linked lists, stacks, queues, trees, and asymptotic analysis.', 3, 'CSC', 'B.SC-CSC', 100, 'Second Semester', false),
  ('CSC201', 'Object-Oriented Systems Design', 'Abstraction, encapsulation, polymorphism, and clean software design.', 3, 'CSC', 'B.SC-CSC', 200, 'First Semester', false),
  ('CSC203', 'Database Management Systems', 'Relational algebra, SQL modelling, normalisation, and transaction safety.', 3, 'CSC', 'B.SC-CSC', 200, 'First Semester', false),
  ('ACC101', 'Principles of Financial Accounting I', 'Double-entry bookkeeping, trial balances, and financial statements.', 3, 'ACC', 'B.SC-ACC', 100, 'First Semester', false),
  ('ACC103', 'Business Mathematics & Quantitative Analysis', 'Time value of money, index numbers, and financial modelling.', 3, 'ACC', 'B.SC-ACC', 100, 'First Semester', false),
  ('BUS101', 'Foundations of Management', 'Organisational planning, leadership principles, and decision-making.', 3, 'BUS', 'B.SC-BUS', 100, 'First Semester', false),
  ('LAW101', 'Nigerian Legal System & Constitutional Foundations', 'Sources of law, court hierarchy, and constitutional separation of powers.', 4, 'LAW', 'LLB-LAW', 100, 'First Semester', false)
) as v(code, title, descr, units, dept_code, prog_code, lvl, sem, elective)
join depts d on d.code = v.dept_code
left join progs p on p.code = v.prog_code
on conflict (code) do nothing;

-- 6. Fee Categories & Sample School Fees (Labelled Sample Rates)
insert into public.fee_categories (code, name, description) values
  ('TUITION', 'Tuition Fee', 'Core academic instruction fee per session'),
  ('REG', 'Course Registration & Exam Fee', 'Portal administration, course registration, and examination processing'),
  ('UNION', 'Students'' Union Dues', 'Annual Students'' Union representation and student welfare levy'),
  ('ICT', 'Library & ICT Access Fee', 'Digital academic resources and campus portal infrastructure')
on conflict (code) do nothing;

with sess as (select id from public.academic_sessions where name = '2025/2026'),
     cats as (select id, code from public.fee_categories)
insert into public.school_fees (title, category_id, session_id, academic_level, amount_ngn, due_date, is_mandatory)
select v.title, c.id, sess.id, null, v.amt, current_date + 45, true
from sess, (values
  ('2025/2026 Sessional Tuition Fee (Sample Rate)', 'TUITION', 150000),
  ('Portal, Course Registration & Examination Fee (Sample)', 'REG', 25000),
  ('Digital Library & ICT Services Fee (Sample)', 'ICT', 15000),
  ('Students'' Union Annual Welfare Dues (Sample)', 'UNION', 5000)
) as v(title, cat_code, amt)
join cats c on c.code = v.cat_code
where not exists (select 1 from public.school_fees sf where sf.title = v.title);

-- 7. Leadership Positions & Clearly Labelled Placeholder Student Leaders
insert into public.leadership_positions (title, category, display_order, description) values
  ('Students'' Union President', 'executive', 1, 'Chief spokesperson and executive head of the Students'' Union.'),
  ('Vice President', 'executive', 2, 'Supports executive administration and coordinates campus committees.'),
  ('General Secretary', 'executive', 3, 'Maintains official union records, correspondence, and meeting minutes.'),
  ('Assistant General Secretary', 'executive', 4, 'Assists the General Secretary with documentation and student outreach.'),
  ('Financial Secretary', 'executive', 5, 'Manages union budgets, financial ledgers, and dues accountability.'),
  ('Treasurer', 'executive', 6, 'Safeguards union funds and co-signs approved financial disbursements.'),
  ('Public Relations Officer (PRO)', 'executive', 7, 'Directs official student communications, notices, and public engagement.'),
  ('Social Director', 'executive', 8, 'Organises cultural, orientation, and approved student community events.'),
  ('Welfare Director', 'executive', 9, 'Advocates for student wellbeing, accommodation, and support services.'),
  ('Academic Director', 'executive', 10, 'Coordinates academic tutorials, study support, and curriculum feedback.'),
  ('Departmental Representative', 'departmental', 11, 'Represents students within their respective academic department.'),
  ('Class Representative', 'class', 12, 'Serves as liaison for a specific academic level cohort.')
on conflict (title) do nothing;

with pos as (select id, title from public.leadership_positions),
     dept as (select id from public.departments order by code limit 1)
insert into public.student_leaders (position_id, full_name, department_id, academic_level, session_tenure, biography, is_archived, is_published, display_order)
select p.id, v.placeholder_name, dept.id, v.lvl, '2025/2026 Tenure', v.bio, false, true, p.display_order
from pos p
cross join dept
join (values
  ('Students'' Union President', '[President Name — Editable in Admin]', 400, '[Placeholder Biography: Profile awaiting official executive details from the Electoral Committee / Administrator.]'),
  ('Vice President', '[Vice President Name — Editable in Admin]', 300, '[Placeholder Biography: Profile awaiting official executive details from the Administrator.]'),
  ('General Secretary', '[General Secretary Name — Editable in Admin]', 300, '[Placeholder Biography: Profile awaiting official executive details from the Administrator.]'),
  ('Assistant General Secretary', '[Assistant Gen. Sec. Name — Editable in Admin]', 200, '[Placeholder Biography: Profile awaiting official executive details from the Administrator.]'),
  ('Financial Secretary', '[Financial Secretary Name — Editable in Admin]', 300, '[Placeholder Biography: Profile awaiting official executive details from the Administrator.]'),
  ('Treasurer', '[Treasurer Name — Editable in Admin]', 300, '[Placeholder Biography: Profile awaiting official executive details from the Administrator.]'),
  ('Public Relations Officer (PRO)', '[PRO Name — Editable in Admin]', 200, '[Placeholder Biography: Profile awaiting official executive details from the Administrator.]'),
  ('Social Director', '[Social Director Name — Editable in Admin]', 200, '[Placeholder Biography: Profile awaiting official executive details from the Administrator.]'),
  ('Welfare Director', '[Welfare Director Name — Editable in Admin]', 300, '[Placeholder Biography: Profile awaiting official executive details from the Administrator.]'),
  ('Academic Director', '[Academic Director Name — Editable in Admin]', 400, '[Placeholder Biography: Profile awaiting official executive details from the Administrator.]'),
  ('Departmental Representative', '[Dept. Rep Name — Editable in Admin]', 300, '[Placeholder Biography: Departmental representative profile editable in the Admin Dashboard.]'),
  ('Class Representative', '[Class Rep Name — Editable in Admin]', 100, '[Placeholder Biography: Class representative profile editable in the Admin Dashboard.]')
) as v(pos_title, placeholder_name, lvl, bio) on v.pos_title = p.title
where not exists (select 1 from public.student_leaders sl where sl.position_id = p.id);

-- 8. Sample Announcements
insert into public.announcements (title, category, content, is_important, is_published)
select v.title, v.cat, v.content, v.imp, true
from (values
  ('2025/2026 First Semester Course Registration Open', 'registration', 'Approved students may now log in to their portal to select eligible courses within the permitted credit unit range before the registration deadline.', true),
  ('Payment Gateway & Bursary Verification Notice', 'payment', 'All tuition and registration payments must be verified through the Bursary / payment provider before official receipts are issued.', true),
  ('Students'' Union Orientation & Academic Advisory Week', 'union', 'Details regarding departmental briefings and academic support sessions will be published here by the Students'' Union Executive.', false)
) as v(title, cat, content, imp)
where not exists (select 1 from public.announcements a where a.title = v.title);
