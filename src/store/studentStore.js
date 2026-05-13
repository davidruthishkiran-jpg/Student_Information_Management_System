import { create } from 'zustand';
import { students, marks, attendance, performanceLogs, analyticsData, semanticSearch } from '../data/mockData';

export const useStudentStore = create((set, get) => ({
  // State
  students,
  marks,
  attendance,
  performanceLogs,
  analyticsData,
  selectedStudent: null,
  searchQuery: "",
  filterDept: "all",
  filterStatus: "all",
  semanticResults: [],
  semanticQuery: "",
  isSearching: false,
  notifications: [],
  sidebarOpen: true,

  // Actions
  setSelectedStudent: (student) => set({ selectedStudent: student }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setFilterDept: (dept) => set({ filterDept: dept }),
  setFilterStatus: (status) => set({ filterStatus: status }),
  toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),

  // Semantic search
  runSemanticSearch: async (query) => {
    set({ isSearching: true, semanticQuery: query });
    await new Promise(r => setTimeout(r, 800)); // Simulate API latency
    const results = semanticSearch(query);
    set({ semanticResults: results, isSearching: false });
  },
  clearSemanticSearch: () => set({ semanticResults: [], semanticQuery: "" }),

  // Derived selectors
  getFilteredStudents: () => {
    const { students, searchQuery, filterDept, filterStatus } = get();
    return students.filter(s => {
      const matchesSearch = !searchQuery ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDept = filterDept === "all" || s.dept === filterDept;
      const matchesStatus = filterStatus === "all" || s.status === filterStatus;
      return matchesSearch && matchesDept && matchesStatus;
    });
  },

  getStudentMarks: (studentId) => {
    const { marks } = get();
    return marks.filter(m => m.studentId === studentId);
  },

  getStudentAttendance: (studentId) => {
    const { attendance } = get();
    return attendance.find(a => a.studentId === studentId);
  },

  getStudentPerformanceLog: (studentId) => {
    const { performanceLogs } = get();
    return performanceLogs.find(p => p.studentId === studentId);
  },

  addNotification: (msg, type = "info") => {
    const id = Date.now();
    set(s => ({ notifications: [...s.notifications, { id, msg, type }] }));
    setTimeout(() => set(s => ({ notifications: s.notifications.filter(n => n.id !== id) })), 3500);
  },

  // CRUD operations
  addStudent: (student) => {
    const newStudent = { ...student, id: `S${String(students.length + 1).padStart(3, '0')}`, gpa: 0, avatar: student.name.split(' ').map(n => n[0]).join('').toUpperCase() };
    set(s => ({ students: [...s.students, newStudent] }));
    get().addNotification(`${student.name} added successfully`, "success");
  },

  updateStudent: (id, updates) => {
    set(s => ({ students: s.students.map(st => st.id === id ? { ...st, ...updates } : st) }));
    get().addNotification("Student updated", "success");
  },

  deleteStudent: (id) => {
    set(s => ({ students: s.students.filter(st => st.id !== id), selectedStudent: null }));
    get().addNotification("Student removed", "warning");
  },
}));
