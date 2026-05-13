// Mock SQL-like data for Students, Marks, Attendance
export const students = [
  { id: "S001", name: "Arjun Reddy", email: "arjun.r@edu.in", dept: "Computer Science", semester: 4, year: 2, gpa: 8.7, status: "active", phone: "9876543210", dob: "2003-04-12", address: "Hyderabad, TS", avatar: "AR" },
  { id: "S002", name: "Priya Sharma", email: "priya.s@edu.in", dept: "Electronics", semester: 3, year: 2, gpa: 9.2, status: "active", phone: "9876543211", dob: "2003-07-22", address: "Delhi, DL", avatar: "PS" },
  { id: "S003", name: "Ravi Kumar", email: "ravi.k@edu.in", dept: "Computer Science", semester: 4, year: 2, gpa: 6.4, status: "active", phone: "9876543212", dob: "2002-11-05", address: "Chennai, TN", avatar: "RK" },
  { id: "S004", name: "Sneha Patel", email: "sneha.p@edu.in", dept: "Mechanical", semester: 5, year: 3, gpa: 7.8, status: "active", phone: "9876543213", dob: "2002-03-18", address: "Ahmedabad, GJ", avatar: "SP" },
  { id: "S005", name: "Vikram Singh", email: "vikram.s@edu.in", dept: "Civil", semester: 6, year: 3, gpa: 5.9, status: "probation", phone: "9876543214", dob: "2001-08-30", address: "Jaipur, RJ", avatar: "VS" },
  { id: "S006", name: "Ananya Iyer", email: "ananya.i@edu.in", dept: "Computer Science", semester: 2, year: 1, gpa: 9.5, status: "active", phone: "9876543215", dob: "2004-01-14", address: "Bangalore, KA", avatar: "AI" },
  { id: "S007", name: "Karan Malhotra", email: "karan.m@edu.in", dept: "Electronics", semester: 7, year: 4, gpa: 7.1, status: "active", phone: "9876543216", dob: "2001-05-20", address: "Mumbai, MH", avatar: "KM" },
  { id: "S008", name: "Divya Nair", email: "divya.n@edu.in", dept: "Computer Science", semester: 4, year: 2, gpa: 8.3, status: "active", phone: "9876543217", dob: "2003-09-08", address: "Kochi, KL", avatar: "DN" },
  { id: "S009", name: "Aditya Gupta", email: "aditya.g@edu.in", dept: "Mechanical", semester: 3, year: 2, gpa: 4.8, status: "probation", phone: "9876543218", dob: "2003-12-25", address: "Lucknow, UP", avatar: "AG" },
  { id: "S010", name: "Meera Krishnan", email: "meera.k@edu.in", dept: "Civil", semester: 5, year: 3, gpa: 8.9, status: "active", phone: "9876543219", dob: "2002-06-15", address: "Pune, MH", avatar: "MK" },
  { id: "S011", name: "Rahul Verma", email: "rahul.v@edu.in", dept: "Electronics", semester: 6, year: 3, gpa: 6.8, status: "active", phone: "9876543220", dob: "2001-10-03", address: "Bhopal, MP", avatar: "RV" },
  { id: "S012", name: "Lakshmi Devi", email: "lakshmi.d@edu.in", dept: "Computer Science", semester: 8, year: 4, gpa: 9.1, status: "active", phone: "9876543221", dob: "2000-02-28", address: "Vijayawada, AP", avatar: "LD" },
];

export const subjects = {
  "Computer Science": ["Mathematics", "Data Structures", "Algorithms", "DBMS", "OS", "Networks", "ML", "Web Dev"],
  "Electronics": ["Mathematics", "Circuit Theory", "Digital Electronics", "Signals", "VLSI", "Microprocessors"],
  "Mechanical": ["Mathematics", "Engineering Mechanics", "Thermodynamics", "Fluid Mechanics", "Machine Design"],
  "Civil": ["Mathematics", "Surveying", "Structural Analysis", "Geo-tech", "Fluid Mechanics", "Construction Mgmt"],
};

const getSubjects = (dept) => subjects[dept] || subjects["Computer Science"];

export const marks = students.flatMap(student => {
  const subs = getSubjects(student.dept);
  return subs.map(subject => ({
    studentId: student.id,
    subject,
    internal: Math.floor(Math.random() * 30) + 10,
    external: Math.floor(Math.random() * 60) + 20,
    total: 0,
    grade: "",
    semester: student.semester,
  })).map(m => {
    const total = m.internal + m.external;
    const grade = total >= 90 ? "A+" : total >= 80 ? "A" : total >= 70 ? "B+" : total >= 60 ? "B" : total >= 50 ? "C" : "F";
    return { ...m, total, grade };
  });
});

// Override some marks to create weak students in mathematics
const mathWeakStudents = ["S003", "S005", "S009"];
marks.forEach(m => {
  if (m.subject === "Mathematics" && mathWeakStudents.includes(m.studentId)) {
    m.internal = Math.floor(Math.random() * 10) + 5;
    m.external = Math.floor(Math.random() * 20) + 10;
    m.total = m.internal + m.external;
    m.grade = m.total >= 50 ? "C" : "F";
  }
});

// Attendance data
export const attendance = students.map(student => {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const monthlyData = months.map(month => ({
    month,
    present: Math.floor(Math.random() * 8) + 17,
    total: 25,
  }));
  const totalPresent = monthlyData.reduce((a, m) => a + m.present, 0);
  const totalDays = monthlyData.length * 25;
  return {
    studentId: student.id,
    monthlyData,
    totalPresent,
    totalDays,
    percentage: Math.round((totalPresent / totalDays) * 100),
  };
});

// Fix low attendance for some students
const lowAttStudents = ["S005", "S009", "S003"];
attendance.forEach(a => {
  if (lowAttStudents.includes(a.studentId)) {
    a.monthlyData = a.monthlyData.map(m => ({ ...m, present: Math.floor(Math.random() * 5) + 10 }));
    a.totalPresent = a.monthlyData.reduce((s, m) => s + m.present, 0);
    a.percentage = Math.round((a.totalPresent / a.totalDays) * 100);
  }
});

// MongoDB-like collections
export const performanceLogs = students.map(student => ({
  _id: `log_${student.id}`,
  studentId: student.id,
  semester: student.semester,
  trend: student.gpa > 7.5 ? "improving" : student.gpa > 6 ? "stable" : "declining",
  gpaHistory: [
    { sem: 1, gpa: +(Math.random() * 3 + 5.5).toFixed(1) },
    { sem: 2, gpa: +(Math.random() * 3 + 6).toFixed(1) },
    { sem: 3, gpa: +(Math.random() * 3 + 6.5).toFixed(1) },
    { sem: Math.min(student.semester, 4), gpa: student.gpa },
  ].slice(0, student.semester),
  flags: [
    ...(student.gpa < 6 ? ["low_gpa"] : []),
    ...(attendance.find(a => a.studentId === student.id)?.percentage < 75 ? ["low_attendance"] : []),
  ],
  lastUpdated: new Date().toISOString(),
}));

export const analyticsData = {
  deptDistribution: [
    { dept: "Computer Science", count: 4 },
    { dept: "Electronics", count: 3 },
    { dept: "Mechanical", count: 2 },
    { dept: "Civil", count: 2 },
  ],
  semesterPerformance: [1,2,3,4,5,6,7,8].map(sem => ({
    semester: `Sem ${sem}`,
    avgGpa: +(Math.random() * 2 + 7).toFixed(2),
    passRate: +(Math.random() * 15 + 80).toFixed(1),
  })),
  gradeDistribution: [
    { grade: "A+", count: 12 },
    { grade: "A", count: 28 },
    { grade: "B+", count: 35 },
    { grade: "B", count: 22 },
    { grade: "C", count: 14 },
    { grade: "F", count: 5 },
  ],
  monthlyAttendance: [
    { month: "Jan", avg: 88 }, { month: "Feb", avg: 85 },
    { month: "Mar", avg: 90 }, { month: "Apr", avg: 78 },
    { month: "May", avg: 82 }, { month: "Jun", avg: 86 },
  ],
};

// Semantic search embeddings (simulated vector search)
export const studentEmbeddings = [
  { studentId: "S003", tags: ["weak_mathematics", "needs_support", "low_gpa", "cs_student"] },
  { studentId: "S005", tags: ["weak_mathematics", "low_gpa", "low_attendance", "civil_student"] },
  { studentId: "S009", tags: ["weak_mathematics", "low_gpa", "probation", "mechanical_student"] },
  { studentId: "S006", tags: ["top_performer", "high_gpa", "cs_student", "excellent_attendance"] },
  { studentId: "S002", tags: ["top_performer", "high_gpa", "electronics_student", "rank_holder"] },
  { studentId: "S012", tags: ["top_performer", "high_gpa", "cs_student", "final_year"] },
  { studentId: "S001", tags: ["good_performer", "cs_student", "consistent"] },
  { studentId: "S010", tags: ["good_performer", "civil_student", "high_gpa"] },
];

// Semantic search function (simulates vector similarity)
export function semanticSearch(query) {
  const q = query.toLowerCase();
  const keywords = {
    "weak.*math|math.*weak|struggling.*math|poor.*math": ["weak_mathematics"],
    "top.*perform|best.*student|rank.*holder|excellent|high.*gpa": ["top_performer", "high_gpa", "rank_holder"],
    "low.*attend|absent|attendance": ["low_attendance"],
    "probation|at.risk|struggling": ["low_gpa", "probation", "needs_support"],
    "computer science|cs": ["cs_student"],
    "electronics": ["electronics_student"],
    "final.year": ["final_year"],
  };

  let matchTags = [];
  for (const [pattern, tags] of Object.entries(keywords)) {
    if (new RegExp(pattern).test(q)) matchTags.push(...tags);
  }

  if (matchTags.length === 0) {
    // Fallback: fuzzy general match
    return students.slice(0, 4).map(s => ({ student: s, score: 0.5 }));
  }

  const results = studentEmbeddings
    .map(emb => {
      const score = matchTags.filter(t => emb.tags.includes(t)).length / matchTags.length;
      return { studentId: emb.studentId, score };
    })
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(r => ({
      student: students.find(s => s.id === r.studentId),
      score: r.score,
      matchedTags: studentEmbeddings.find(e => e.studentId === r.studentId)?.tags || [],
    }));

  return results;
}
