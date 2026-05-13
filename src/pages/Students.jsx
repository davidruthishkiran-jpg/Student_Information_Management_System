import { useState, useCallback } from 'react';
import { useStudentStore } from '../store/studentStore';
import { Card, Avatar, Badge, ProgressBar, Modal, Input, Select, EmptyState } from '../components/ui/index.jsx';
import { statusBadge, gpaColor, attColor, depts } from '../utils/index.js';
import { usePagination, useDebounce } from '../hooks/index.js';
import { Search, Plus, Filter, ChevronLeft, ChevronRight, Trash2, Edit2, Eye, Users } from 'lucide-react';
import clsx from 'clsx';
import StudentDetail from '../components/ui/StudentDetail.jsx';

export default function Students() {
  const { getFilteredStudents, searchQuery, setSearchQuery, filterDept, setFilterDept, filterStatus, setFilterStatus, getStudentAttendance, addStudent, deleteStudent, addNotification } = useStudentStore();

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [viewStudent, setViewStudent] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', dept: 'Computer Science', semester: '1', year: '1', phone: '', dob: '', address: '', status: 'active' });
  const [errors, setErrors] = useState({});

  const debouncedSearch = useDebounce(searchQuery, 200);
  const filtered = getFilteredStudents();
  const { page, totalPages, paginated, goTo } = usePagination(filtered, 8);

  const validate = () => {
    const e = {};
    if (!formData.name.trim()) e.name = "Name is required";
    if (!formData.email.includes('@')) e.email = "Valid email required";
    if (!formData.phone || formData.phone.length < 10) e.phone = "Valid phone required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleAdd = useCallback(() => {
    if (!validate()) return;
    addStudent({ ...formData, semester: +formData.semester, year: +formData.year });
    setShowAddModal(false);
    setFormData({ name: '', email: '', dept: 'Computer Science', semester: '1', year: '1', phone: '', dob: '', address: '', status: 'active' });
  }, [formData]);

  const handleDelete = useCallback((id, e) => {
    e.stopPropagation();
    if (confirm("Remove this student?")) deleteStudent(id);
  }, []);

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Students</h1>
          <p className="page__sub">{filtered.length} students found</p>
        </div>
        <button className="btn btn--primary" onClick={() => setShowAddModal(true)}>
          <Plus size={15} /> Add Student
        </button>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <Search size={15} className="search-box__icon" />
          <input
            type="search"
            placeholder="Search by name, ID, email…"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="search-box__input"
            aria-label="Search students"
          />
        </div>
        <div className="filter-group">
          <Filter size={14} />
          <select value={filterDept} onChange={e => setFilterDept(e.target.value)} className="filter-select" aria-label="Filter by department">
            <option value="all">All Depts</option>
            {depts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="filter-select" aria-label="Filter by status">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="probation">Probation</option>
          </select>
        </div>
      </div>

      {/* Student grid */}
      {paginated.length === 0 ? (
        <EmptyState icon={Users} title="No students found" subtitle="Try adjusting your search or filters" />
      ) : (
        <div className="student-grid">
          {paginated.map(student => {
            const att = getStudentAttendance(student.id);
            const sb = statusBadge(student.status);
            return (
              <Card key={student.id} className="student-card" hover onClick={() => setViewStudent(student)}>
                <div className="student-card__header">
                  <Avatar initials={student.avatar} size={44} />
                  <div className="student-card__info">
                    <span className="student-card__name">{student.name}</span>
                    <span className="student-card__id">{student.id} · Sem {student.semester}</span>
                  </div>
                  <div className="student-card__actions" onClick={e => e.stopPropagation()}>
                    <button className="icon-btn" onClick={() => setViewStudent(student)} aria-label="View student"><Eye size={14} /></button>
                    <button className="icon-btn icon-btn--danger" onClick={e => handleDelete(student.id, e)} aria-label="Delete student"><Trash2 size={14} /></button>
                  </div>
                </div>
                <div className="student-card__dept">{student.dept}</div>
                <div className="student-card__metrics">
                  <div className="metric">
                    <span className="metric__label">GPA</span>
                    <span className="metric__value" style={{ color: gpaColor(student.gpa) }}>{student.gpa}</span>
                  </div>
                  <div className="metric">
                    <span className="metric__label">Attendance</span>
                    <span className="metric__value" style={{ color: attColor(att?.percentage || 0) }}>{att?.percentage || 0}%</span>
                  </div>
                  <Badge color={sb.color} bg={sb.bg}>{sb.label}</Badge>
                </div>
                <ProgressBar value={student.gpa} max={10} color={gpaColor(student.gpa)} />
              </Card>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination" role="navigation" aria-label="Pagination">
          <button className="page-btn" onClick={() => goTo(page - 1)} disabled={page === 1} aria-label="Previous page"><ChevronLeft size={15} /></button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button key={p} className={clsx("page-btn", p === page && "page-btn--active")} onClick={() => goTo(p)} aria-label={`Page ${p}`} aria-current={p === page ? "page" : undefined}>{p}</button>
          ))}
          <button className="page-btn" onClick={() => goTo(page + 1)} disabled={page === totalPages} aria-label="Next page"><ChevronRight size={15} /></button>
        </div>
      )}

      {/* Add student modal */}
      <Modal open={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Student">
        <div className="form-grid">
          <Input label="Full Name" id="name" value={formData.name} onChange={e => setFormData(f => ({ ...f, name: e.target.value }))} error={errors.name} placeholder="e.g. Rahul Kumar" />
          <Input label="Email" id="email" type="email" value={formData.email} onChange={e => setFormData(f => ({ ...f, email: e.target.value }))} error={errors.email} placeholder="student@edu.in" />
          <Select label="Department" id="dept" value={formData.dept} onChange={e => setFormData(f => ({ ...f, dept: e.target.value }))} options={depts.map(d => ({ value: d, label: d }))} />
          <Select label="Semester" id="sem" value={formData.semester} onChange={e => setFormData(f => ({ ...f, semester: e.target.value }))} options={[1,2,3,4,5,6,7,8].map(s => ({ value: s, label: `Semester ${s}` }))} />
          <Input label="Phone" id="phone" value={formData.phone} onChange={e => setFormData(f => ({ ...f, phone: e.target.value }))} error={errors.phone} placeholder="10-digit mobile" />
          <Input label="Date of Birth" id="dob" type="date" value={formData.dob} onChange={e => setFormData(f => ({ ...f, dob: e.target.value }))} />
          <Input label="Address" id="addr" value={formData.address} onChange={e => setFormData(f => ({ ...f, address: e.target.value }))} placeholder="City, State" />
          <Select label="Status" id="status" value={formData.status} onChange={e => setFormData(f => ({ ...f, status: e.target.value }))} options={[{ value: 'active', label: 'Active' }, { value: 'probation', label: 'Probation' }]} />
        </div>
        <div className="modal__footer">
          <button className="btn btn--ghost" onClick={() => setShowAddModal(false)}>Cancel</button>
          <button className="btn btn--primary" onClick={handleAdd}>Add Student</button>
        </div>
      </Modal>

      {/* Student detail drawer */}
      {viewStudent && <StudentDetail student={viewStudent} onClose={() => setViewStudent(null)} />}
    </div>
  );
}
