import { useStudentStore } from '../../store/studentStore';
import { Avatar, Badge, ProgressBar, Tabs } from './index.jsx';
import { statusBadge, gpaColor, gradeColor, attColor, formatDate } from '../../utils/index.js';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';
import { X, Phone, Mail, MapPin, Calendar, BookOpen, TrendingUp } from 'lucide-react';
import { useState } from 'react';

export default function StudentDetail({ student, onClose }) {
  const { getStudentMarks, getStudentAttendance, getStudentPerformanceLog } = useStudentStore();
  const [tab, setTab] = useState('overview');
  const att = getStudentAttendance(student.id);
  const marks = getStudentMarks(student.id);
  const log = getStudentPerformanceLog(student.id);
  const sb = statusBadge(student.status);

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={`${student.name} details`}>
        <div className="drawer__header">
          <div className="drawer__student">
            <Avatar initials={student.avatar} size={52} />
            <div>
              <h2 className="drawer__name">{student.name}</h2>
              <div className="drawer__meta">{student.id} · {student.dept} · Sem {student.semester}</div>
            </div>
          </div>
          <button className="modal__close" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>

        <div className="drawer__badges">
          <Badge color={sb.color} bg={sb.bg}>{sb.label}</Badge>
          <Badge color={gpaColor(student.gpa)} bg={`${gpaColor(student.gpa)}20`}>GPA: {student.gpa}</Badge>
          <Badge color={attColor(att?.percentage || 0)} bg={`${attColor(att?.percentage || 0)}20`}>Att: {att?.percentage || 0}%</Badge>
        </div>

        <Tabs
          tabs={[{ id: 'overview', label: 'Overview' }, { id: 'marks', label: 'Marks' }, { id: 'attendance', label: 'Attendance' }, { id: 'performance', label: 'Trend' }]}
          active={tab}
          onChange={setTab}
        />

        <div className="drawer__content">
          {tab === 'overview' && (
            <div className="detail-section">
              <div className="detail-fields">
                <div className="detail-field"><Mail size={13} /><span>{student.email}</span></div>
                <div className="detail-field"><Phone size={13} /><span>{student.phone}</span></div>
                <div className="detail-field"><MapPin size={13} /><span>{student.address}</span></div>
                <div className="detail-field"><Calendar size={13} /><span>{formatDate(student.dob)}</span></div>
              </div>
              {log?.flags.length > 0 && (
                <div className="flags-section">
                  <span className="flags-title">⚠ Flags</span>
                  {log.flags.map(f => (
                    <span key={f} className="flag-tag">{f.replace(/_/g, ' ')}</span>
                  ))}
                </div>
              )}
              <div className="gpa-bar-section">
                <div className="gpa-bar-header">
                  <span>GPA Progress</span>
                  <span style={{ color: gpaColor(student.gpa) }}>{student.gpa}/10.0</span>
                </div>
                <ProgressBar value={student.gpa} max={10} color={gpaColor(student.gpa)} height={8} />
              </div>
            </div>
          )}

          {tab === 'marks' && (
            <div className="marks-list">
              {marks.map((m, i) => (
                <div key={i} className="marks-row">
                  <span className="marks-row__subject">{m.subject}</span>
                  <div className="marks-row__scores">
                    <span className="marks-row__sub-score">Int: {m.internal}/40</span>
                    <span className="marks-row__sub-score">Ext: {m.external}/60</span>
                    <span className="marks-row__total">{m.total}/100</span>
                    <span className="marks-row__grade" style={{ color: gradeColor(m.grade) }}>{m.grade}</span>
                  </div>
                  <ProgressBar value={m.total} max={100} color={gradeColor(m.grade)} height={4} />
                </div>
              ))}
            </div>
          )}

          {tab === 'attendance' && att && (
            <div className="att-section">
              <div className="att-summary">
                <div className="att-stat" style={{ color: attColor(att.percentage) }}>
                  <span className="att-stat__value">{att.percentage}%</span>
                  <span className="att-stat__label">Overall</span>
                </div>
                <div className="att-stat">
                  <span className="att-stat__value">{att.totalPresent}</span>
                  <span className="att-stat__label">Days Present</span>
                </div>
                <div className="att-stat">
                  <span className="att-stat__value">{att.totalDays - att.totalPresent}</span>
                  <span className="att-stat__label">Days Absent</span>
                </div>
              </div>
              {att.percentage < 75 && (
                <div className="att-warning">⚠ Attendance below 75% — may be barred from exams</div>
              )}
              <div className="monthly-att">
                {att.monthlyData.map(m => (
                  <div key={m.month} className="monthly-item">
                    <span className="monthly-item__month">{m.month}</span>
                    <ProgressBar value={m.present} max={m.total} color={attColor(Math.round(m.present / m.total * 100))} height={6} />
                    <span className="monthly-item__count">{m.present}/{m.total}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'performance' && log && (
            <div className="perf-section">
              <div className="perf-trend-badge" style={{ color: log.trend === 'improving' ? '#00d4aa' : log.trend === 'stable' ? '#60a5fa' : '#f87171' }}>
                Trend: {log.trend}
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={log.gpaHistory}>
                  <XAxis dataKey="sem" stroke="#4a5568" fontSize={11} label={{ value: 'Semester', position: 'insideBottom', offset: -2, fill: '#4a5568', fontSize: 11 }} />
                  <YAxis stroke="#4a5568" fontSize={11} domain={[0, 10]} />
                  <Tooltip contentStyle={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 8 }} itemStyle={{ color: "#00d4aa" }} />
                  <Line type="monotone" dataKey="gpa" stroke="#00d4aa" strokeWidth={2} dot={{ fill: "#00d4aa", r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
