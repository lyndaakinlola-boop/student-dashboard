export function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function computeGradeFromScore(total: number): {
  grade: string;
  gradePoint: number;
  remarks: string;
} {
  if (total >= 70) return { grade: 'A', gradePoint: 5.0, remarks: 'Distinction' };
  if (total >= 60) return { grade: 'B', gradePoint: 4.0, remarks: 'Very Good' };
  if (total >= 50) return { grade: 'C', gradePoint: 3.0, remarks: 'Good' };
  if (total >= 45) return { grade: 'D', gradePoint: 2.0, remarks: 'Fair' };
  if (total >= 40) return { grade: 'E', gradePoint: 1.0, remarks: 'Pass' };
  return { grade: 'F', gradePoint: 0.0, remarks: 'Fail' };
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  return phone.replace(/[^\d+]/g, '').length >= 7;
}
