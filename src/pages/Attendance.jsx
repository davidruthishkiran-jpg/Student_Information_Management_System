import { useState } from 'react';
import { useStudentStore } from '../store/studentStore';
import { Card, Avatar, Badge, ProgressBar, EmptyState } from '../components/ui/index.jsx';
import { attColor } from '../utils/index.js';
import { CalendarCheck, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, ReferenceLine } from 'recharts';

export default function Attendance() {
  const { students, attendance } = useStudentStore();
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [view, setView] = useState('grid');

  const sortedByAtt = [...students].map(s => ({
    ...s,
    att: attendance.find(a => a.studentId === s.id),
  })).sort((a, b) => (b.att?.percentage || 0) - (a.att?.percentage || 0));

  const lowAtt = sortedByAtt.filter(s => (s.att?.percentage || 0) < 75);
  const goodAtt = sortedByAtt.filter(s => (s.att?.percentage || 0) >= 85);
  const selected = selectedStudentId ? sortedByAtt.find(s => s.id === selectedStudentId) : null;

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Attendance</h1>
          <p className="page__sub">Monthly tracking & summaries</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className={`view-btn ${view === 'grid' ? 'view-btn--active' : ''}`} onClick={() => setView('grid')}>Grid</button>
          <button className={`view-btn ${view === 'table' ? 'view-btn--active' : ''}`} onClick={() => setView('table')}>Table</button>
        </div>
      </div>

      {/* Alert banner */}
      {lowAtt.length > 0 && (
        <div className="alert-banner">
          <AlertTriangle size={16} />
          <strong>{lowAtt.length} students</strong> have attendance below 75% and may be barred from exams.
          <span className="alert-banner__names">{lowAtt.map(s => s.name).join(', ')}</span>
        </div>
      )}

      {/* Summary cards */}
      <div className="att-overview">
        <Card className="att-overview-card">
          <CheckCircle size={20} style={{ color: '#00d4aa' }} />
          <div>
            <div className="att-overview-val" style={{ color: '#00d4aa' }}>{goodAtt.length}</div>
            <div className="att-overview-label">Above 85%</div>
          </div>
        </Card>
        <Card className="att-overview-card">
          <AlertTriangle size={20} style={{ color: '#fbbf24' }} />
          <div>
            <div className="att-overview-val" style={{ color: '#fbbf24' }}>{sortedByAtt.filter(s => s.att?.percentage >= 75 && s.att?.percentage < 85).length}</div>
            <div className="att-overview-label">75% – 85%</div>
          </div>
        </Card>
        <Card className="att-overview-card">
          <XCircle size={20} style={{ color: '#f87171' }} />
          <div>
            <div className="att-overview-val" style={{ color: '#f87171' }}>{lowAtt.length}</div>
            <div className="att-overview-label">Below 75%</div>
          </div>
        </Card>
      </div>

      {view === 'grid' ? (
        <div className="att-grid">
          {sortedByAtt.map(({ id, name, avatar, dept, semester, att }) => {
            const pct = att?.percentage || 0;
            return (
              <Card key={id} hover className={`att-card ${pct < 75 ? 'att-card--danger' : ''}`} onClick={() => setSelectedStudentId(id === selectedStudentId ? null : id)}>
                <div className="att-card__header">
                  <Avatar initials={avatar} size={36} />
                  <div>
                    <div className="att-card__name">{name}</div>
                    <div className="att-card__sub">{dept} · Sem {semester}</div>
                  </div>
                  <div className="att-card__pct" style={{ color: attColor(pct) }}>{pct}%</div>
                </div>
                <ProgressBar value={pct} max={100} color={attColor(pct)} height={6} />
                <div className="att-card__stats">
                  <span>{att?.totalPresent}/{att?.totalDays} days</span>
                  {pct < 75 && <span className="att-card__warn">⚠ Low attendance</span>}
                </div>

                {/* Monthly breakdown */}
                {selectedStudentId === id && att && (
                  <div className="att-monthly-chart" onClick={e => e.stopPropagation()}>
                    <ResponsiveContainer width="100%" height={120}>
                      <BarChart data={att.monthlyData}>
                        <XAxis dataKey="month" stroke="#4a5568" fontSize={10} />
                        <YAxis stroke="#4a5568" fontSize={10} domain={[0, 25]} />
                        <Tooltip contentStyle={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 8 }} itemStyle={{ color: "#60a5fa" }} />
                        <ReferenceLine y={19} stroke="#fbbf24" strokeDasharray="3 3" label={{ value: "75%", fontSize: 9, fill: "#fbbf24" }} />
                        <Bar dataKey="present" fill={attColor(pct)} radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <div className="table-wrap">
            <table className="data-table" role="grid">
              <thead>
                <tr>
                  <th scope="col">Student</th>
                  <th scope="col">Department</th>
                  {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map(m => <th key={m} scope="col">{m}</th>)}
                  <th scope="col">Overall</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {sortedByAtt.map(({ id, name, avatar, dept, att }) => {
                  const pct = att?.percentage || 0;
                  return (
                    <tr key={id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Avatar initials={avatar} size={28} />
                          {name}
                        </div>
                      </td>
                      <td style={{ color: '#94a3b8', fontSize: 12 }}>{dept}</td>
                      {att?.monthlyData.map(m => (
                        <td key={m.month} style={{ color: attColor(Math.round(m.present/m.total*100)), textAlign: 'center' }}>{m.present}</td>
                      ))}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ color: attColor(pct), fontWeight: 700 }}>{pct}%</span>
                          <ProgressBar value={pct} max={100} color={attColor(pct)} height={4} />
                        </div>
                      </td>
                      <td><Badge color={pct >= 75 ? '#00d4aa' : '#f87171'} bg={pct >= 75 ? 'rgba(0,212,170,0.1)' : 'rgba(248,113,113,0.1)'}>{pct >= 75 ? 'OK' : 'Low'}</Badge></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
