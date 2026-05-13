import { useState } from 'react';
import { useStudentStore } from '../store/studentStore';
import { Card, Avatar, Badge, ProgressBar, EmptyState } from '../components/ui/index.jsx';
import { gradeColor, gpaColor, depts } from '../utils/index.js';
import { BookOpen, Search } from 'lucide-react';
import { ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';

export default function Marks() {
  const { students, getStudentMarks, getFilteredStudents } = useStudentStore();
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [searchQ, setSearchQ] = useState('');

  const filtered = students.filter(s =>
    !searchQ || s.name.toLowerCase().includes(searchQ.toLowerCase()) || s.id.toLowerCase().includes(searchQ.toLowerCase())
  );

  const student = students.find(s => s.id === selectedStudentId);
  const marks = getStudentMarks(selectedStudentId);

  const radarData = marks.map(m => ({ subject: m.subject.split(' ')[0], score: m.total }));
  const avgMark = marks.length ? Math.round(marks.reduce((s, m) => s + m.total, 0) / marks.length) : 0;
  const passCount = marks.filter(m => m.total >= 50).length;
  const failCount = marks.filter(m => m.total < 50).length;

  const gradeCount = {};
  marks.forEach(m => { gradeCount[m.grade] = (gradeCount[m.grade] || 0) + 1; });
  const gradeSummary = Object.entries(gradeCount).map(([grade, count]) => ({ grade, count }));

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Marks & Grades</h1>
          <p className="page__sub">Subject-wise performance tracking</p>
        </div>
      </div>

      <div className="marks-layout">
        {/* Left: student list */}
        <Card className="student-list-panel">
          <div className="panel__search">
            <Search size={13} />
            <input placeholder="Search student…" value={searchQ} onChange={e => setSearchQ(e.target.value)} className="panel__search-input" aria-label="Search students" />
          </div>
          <div className="student-list" role="listbox" aria-label="Student list">
            {filtered.map(s => (
              <div
                key={s.id}
                role="option"
                aria-selected={s.id === selectedStudentId}
                className={`student-list-item ${s.id === selectedStudentId ? 'student-list-item--active' : ''}`}
                onClick={() => setSelectedStudentId(s.id)}
                tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && setSelectedStudentId(s.id)}
              >
                <Avatar initials={s.avatar} size={32} />
                <div className="student-list-item__info">
                  <span className="student-list-item__name">{s.name}</span>
                  <span className="student-list-item__sub">{s.dept}</span>
                </div>
                <span style={{ color: gpaColor(s.gpa), fontSize: 12, fontWeight: 600 }}>{s.gpa}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Right: marks detail */}
        <div className="marks-detail">
          {student ? (
            <>
              <Card className="marks-summary-card">
                <div className="marks-student-header">
                  <Avatar initials={student.avatar} size={48} />
                  <div>
                    <h2 className="marks-student-name">{student.name}</h2>
                    <div className="marks-student-sub">{student.dept} · Semester {student.semester}</div>
                  </div>
                  <div className="marks-summary-stats">
                    <div className="marks-stat"><span className="marks-stat__val">{avgMark}%</span><span className="marks-stat__label">Avg Score</span></div>
                    <div className="marks-stat"><span className="marks-stat__val" style={{ color: '#00d4aa' }}>{passCount}</span><span className="marks-stat__label">Passed</span></div>
                    <div className="marks-stat"><span className="marks-stat__val" style={{ color: '#f87171' }}>{failCount}</span><span className="marks-stat__label">Failed</span></div>
                  </div>
                </div>
              </Card>

              <div className="marks-charts-row">
                <Card className="marks-chart">
                  <h3 className="chart-card__title">Subject Scores</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={marks} layout="vertical" margin={{ left: 60 }}>
                      <XAxis type="number" domain={[0, 100]} stroke="#4a5568" fontSize={10} />
                      <YAxis type="category" dataKey="subject" stroke="#4a5568" fontSize={10} width={70} />
                      <Tooltip contentStyle={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 8 }} itemStyle={{ color: "#60a5fa" }} />
                      <Bar dataKey="total" radius={[0, 4, 4, 0]}>
                        {marks.map((m, i) => (
                          <rect key={i} fill={gradeColor(m.grade)} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Card>

                <Card className="marks-chart">
                  <h3 className="chart-card__title">Grade Distribution</h3>
                  <div className="grade-bars">
                    {gradeSummary.map(g => (
                      <div key={g.grade} className="grade-bar-item">
                        <span className="grade-bar-label" style={{ color: gradeColor(g.grade) }}>{g.grade}</span>
                        <div className="grade-bar-track">
                          <div className="grade-bar-fill" style={{ width: `${(g.count / marks.length) * 100}%`, background: gradeColor(g.grade) }} />
                        </div>
                        <span className="grade-bar-count">{g.count}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>

              {/* Marks table */}
              <Card>
                <h3 className="chart-card__title">Subject-wise Marks</h3>
                <div className="table-wrap">
                  <table className="data-table" role="grid">
                    <thead>
                      <tr>
                        <th scope="col">Subject</th>
                        <th scope="col">Internal (40)</th>
                        <th scope="col">External (60)</th>
                        <th scope="col">Total (100)</th>
                        <th scope="col">Grade</th>
                        <th scope="col">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {marks.map((m, i) => (
                        <tr key={i}>
                          <td>{m.subject}</td>
                          <td>{m.internal}</td>
                          <td>{m.external}</td>
                          <td>
                            <div className="table-score">
                              {m.total}
                              <ProgressBar value={m.total} max={100} color={gradeColor(m.grade)} height={3} />
                            </div>
                          </td>
                          <td><span style={{ color: gradeColor(m.grade), fontWeight: 700 }}>{m.grade}</span></td>
                          <td><Badge color={m.total >= 50 ? '#00d4aa' : '#f87171'} bg={m.total >= 50 ? 'rgba(0,212,170,0.1)' : 'rgba(248,113,113,0.1)'}>{m.total >= 50 ? 'Pass' : 'Fail'}</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          ) : (
            <EmptyState icon={BookOpen} title="Select a student" subtitle="Choose a student from the list to view marks" />
          )}
        </div>
      </div>
    </div>
  );
}
