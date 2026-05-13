export const gradeColor = (grade) => {
  const map = { "A+": "#00d4aa", "A": "#4ade80", "B+": "#60a5fa", "B": "#a78bfa", "C": "#fbbf24", "F": "#f87171" };
  return map[grade] || "#94a3b8";
};

export const gpaColor = (gpa) => {
  if (gpa >= 8.5) return "#00d4aa";
  if (gpa >= 7) return "#60a5fa";
  if (gpa >= 6) return "#fbbf24";
  return "#f87171";
};

export const attColor = (pct) => {
  if (pct >= 85) return "#00d4aa";
  if (pct >= 75) return "#fbbf24";
  return "#f87171";
};

export const statusBadge = (status) => {
  const map = { active: { color: "#00d4aa", bg: "rgba(0,212,170,0.12)", label: "Active" }, probation: { color: "#f87171", bg: "rgba(248,113,113,0.12)", label: "Probation" } };
  return map[status] || map.active;
};

export const depts = ["Computer Science", "Electronics", "Mechanical", "Civil"];

export const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const getInitials = (name) => name.split(' ').map(n => n[0]).join('').toUpperCase();

export const avgMarks = (marks) => {
  if (!marks.length) return 0;
  return Math.round(marks.reduce((s, m) => s + m.total, 0) / marks.length);
};
