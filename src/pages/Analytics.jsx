import { useStudentStore } from '../store/studentStore';
import { Card, StatCard } from '../components/ui/index.jsx';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line, AreaChart, Area, Legend } from 'recharts';
import { TrendingUp, Users, BookOpen, BarChart3 } from 'lucide-react';

const COLORS = ["#00d4aa", "#60a5fa", "#a78bfa", "#fb7185", "#fbbf24", "#f97316"];

export default function Analytics() {
  const { students, analyticsData, marks, attendance } = useStudentStore();

  const subjectPerf = {};
  marks.forEach(m => {
    if (!subjectPerf[m.subject]) subjectPerf[m.subject] = { total: 0, count: 0 };
    subjectPerf[m.subject].total += m.total;
    subjectPerf[m.subject].count += 1;
  });
  const subjectAvg = Object.entries(subjectPerf).map(([subject, v]) => ({
    subject: subject.split(' ')[0],
    avg: Math.round(v.total / v.count),
    pass: Math.round(marks.filter(m => m.subject === subject && m.total >= 50).length / v.count * 100),
  })).sort((a, b) => b.avg - a.avg);

  const deptPerf = analyticsData.deptDistribution.map(d => ({
    ...d,
    avgGpa: +(students.filter(s => s.dept === d.dept).reduce((s, st) => s + st.gpa, 0) / Math.max(students.filter(s => s.dept === d.dept).length, 1)).toFixed(2),
  }));

  const attVsGpa = students.map(s => ({
    name: s.name.split(' ')[0],
    gpa: s.gpa,
    att: attendance.find(a => a.studentId === s.id)?.percentage || 0,
  }));

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Analytics</h1>
          <p className="page__sub">Comprehensive academic insights</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard label="Students Analyzed" value={students.length} icon={Users} color="#60a5fa" />
        <StatCard label="Subjects Tracked" value={[...new Set(marks.map(m => m.subject))].length} icon={BookOpen} color="#00d4aa" />
        <StatCard label="Avg GPA" value={(students.reduce((s, st) => s + st.gpa, 0) / students.length).toFixed(2)} icon={TrendingUp} color="#a78bfa" />
        <StatCard label="Pass Rate" value={`${Math.round(marks.filter(m => m.total >= 50).length / marks.length * 100)}%`} icon={BarChart3} color="#fbbf24" />
      </div>

      <div className="analytics-grid">
        <Card className="analytics-card analytics-card--wide">
          <h3 className="chart-card__title">Subject-wise Average Scores</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={subjectAvg} margin={{ left: 10 }}>
              <XAxis dataKey="subject" stroke="#4a5568" fontSize={11} />
              <YAxis stroke="#4a5568" fontSize={11} domain={[0, 100]} />
              <Tooltip contentStyle={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 8 }} labelStyle={{ color: "#e2e8f0" }} />
              <Legend />
              <Bar dataKey="avg" fill="#60a5fa" radius={[4, 4, 0, 0]} name="Avg Score" />
              <Bar dataKey="pass" fill="#00d4aa" radius={[4, 4, 0, 0]} name="Pass Rate %" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="analytics-card">
          <h3 className="chart-card__title">Department Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={deptPerf} dataKey="count" nameKey="dept" cx="50%" cy="50%" outerRadius={80} paddingAngle={3} label={({ dept, percent }) => `${dept.split(' ')[0]} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                {deptPerf.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card className="analytics-card analytics-card--wide">
          <h3 className="chart-card__title">Department GPA Comparison</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={deptPerf}>
              <XAxis dataKey="dept" stroke="#4a5568" fontSize={10} />
              <YAxis stroke="#4a5568" fontSize={11} domain={[0, 10]} />
              <Tooltip contentStyle={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 8 }} itemStyle={{ color: "#a78bfa" }} />
              <Bar dataKey="avgGpa" fill="#a78bfa" radius={[4, 4, 0, 0]} name="Avg GPA">
                {deptPerf.map((d, i) => <rect key={i} fill={COLORS[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="analytics-card">
          <h3 className="chart-card__title">GPA Distribution</h3>
          <div className="gpa-dist">
            {[
              { range: "9.0–10.0", students: students.filter(s => s.gpa >= 9), color: "#00d4aa" },
              { range: "7.5–9.0", students: students.filter(s => s.gpa >= 7.5 && s.gpa < 9), color: "#60a5fa" },
              { range: "6.0–7.5", students: students.filter(s => s.gpa >= 6 && s.gpa < 7.5), color: "#fbbf24" },
              { range: "Below 6.0", students: students.filter(s => s.gpa < 6), color: "#f87171" },
            ].map(r => (
              <div key={r.range} className="gpa-dist-row">
                <span className="gpa-dist-range" style={{ color: r.color }}>{r.range}</span>
                <div className="gpa-dist-bar-track">
                  <div className="gpa-dist-bar" style={{ width: `${(r.students.length / students.length) * 100}%`, background: r.color }} />
                </div>
                <span className="gpa-dist-count">{r.students.length}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="analytics-card analytics-card--full">
          <h3 className="chart-card__title">Attendance vs GPA (Individual Students)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={attVsGpa}>
              <defs>
                <linearGradient id="gpaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="attGrad2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00d4aa" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00d4aa" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" stroke="#4a5568" fontSize={10} />
              <YAxis stroke="#4a5568" fontSize={11} />
              <Tooltip contentStyle={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 8 }} />
              <Legend />
              <Area type="monotone" dataKey="gpa" stroke="#a78bfa" fill="url(#gpaGrad)" strokeWidth={2} name="GPA" />
              <Area type="monotone" dataKey="att" stroke="#00d4aa" fill="url(#attGrad2)" strokeWidth={2} name="Attendance %" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}
