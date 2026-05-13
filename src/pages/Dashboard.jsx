import { useStudentStore } from '../store/studentStore';
import { StatCard, Card } from '../components/ui/index.jsx';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { Users, TrendingUp, BookOpen, CalendarCheck, AlertTriangle, Award } from 'lucide-react';
import { gpaColor, attColor } from '../utils/index.js';

const COLORS = ["#00d4aa", "#60a5fa", "#a78bfa", "#fb7185", "#fbbf24", "#f97316"];

export default function Dashboard() {
  const { students, analyticsData, attendance, marks } = useStudentStore();

  const activeStudents = students.filter(s => s.status === 'active').length;
  const probationStudents = students.filter(s => s.status === 'probation').length;
  const avgGpa = (students.reduce((s, st) => s + st.gpa, 0) / students.length).toFixed(2);
  const avgAtt = Math.round(attendance.reduce((s, a) => s + a.percentage, 0) / attendance.length);
  const atRisk = students.filter(s => s.gpa < 6 || attendance.find(a => a.studentId === s.id)?.percentage < 75).length;

  const topStudents = [...students].sort((a, b) => b.gpa - a.gpa).slice(0, 5);

  const recentActivity = [
    { text: "Marks uploaded for Semester 4 CS batch", time: "2h ago", type: "info" },
    { text: "Attendance marked for today - 88% present", time: "4h ago", type: "success" },
    { text: "2 students flagged for low attendance", time: "6h ago", type: "warning" },
    { text: "Semester results published", time: "1d ago", type: "info" },
  ];

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Dashboard</h1>
          <p className="page__sub">Academic Year 2024–25 · Semester 4</p>
        </div>
        <div className="page__header-badge">
          <AlertTriangle size={14} />
          <span>{atRisk} students at risk</span>
        </div>
      </div>

      {/* Stats grid */}
      <div className="stats-grid">
        <StatCard label="Total Students" value={students.length} sub={`${activeStudents} active · ${probationStudents} on probation`} icon={Users} color="#60a5fa" trend={8} />
        <StatCard label="Average GPA" value={avgGpa} sub="Out of 10.0" icon={TrendingUp} color="#00d4aa" trend={3} />
        <StatCard label="Attendance Rate" value={`${avgAtt}%`} sub="Monthly average" icon={CalendarCheck} color="#a78bfa" trend={-2} />
        <StatCard label="Pass Rate" value="87.4%" sub="All subjects combined" icon={BookOpen} color="#fbbf24" trend={5} />
        <StatCard label="Top GPA" value={topStudents[0]?.gpa} sub={topStudents[0]?.name} icon={Award} color="#fb7185" />
        <StatCard label="At Risk" value={atRisk} sub="Needs immediate attention" icon={AlertTriangle} color="#f97316" />
      </div>

      {/* Charts row */}
      <div className="charts-grid">
        <Card className="chart-card chart-card--wide">
          <h3 className="chart-card__title">Attendance Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={analyticsData.monthlyAttendance}>
              <defs>
                <linearGradient id="attGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00d4aa" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00d4aa" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" stroke="#4a5568" fontSize={11} />
              <YAxis stroke="#4a5568" fontSize={11} domain={[70, 100]} />
              <Tooltip contentStyle={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 8 }} labelStyle={{ color: "#e2e8f0" }} itemStyle={{ color: "#00d4aa" }} />
              <Area type="monotone" dataKey="avg" stroke="#00d4aa" fill="url(#attGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card className="chart-card">
          <h3 className="chart-card__title">Grade Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={analyticsData.gradeDistribution} dataKey="count" nameKey="grade" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                {analyticsData.gradeDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 8 }} labelStyle={{ color: "#e2e8f0" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pie-legend">
            {analyticsData.gradeDistribution.map((g, i) => (
              <span key={g.grade} className="pie-legend__item">
                <span className="pie-legend__dot" style={{ background: COLORS[i] }} />
                {g.grade} ({g.count})
              </span>
            ))}
          </div>
        </Card>

        <Card className="chart-card chart-card--wide">
          <h3 className="chart-card__title">Semester Performance</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={analyticsData.semesterPerformance}>
              <XAxis dataKey="semester" stroke="#4a5568" fontSize={11} />
              <YAxis stroke="#4a5568" fontSize={11} domain={[5, 10]} />
              <Tooltip contentStyle={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 8 }} labelStyle={{ color: "#e2e8f0" }} />
              <Bar dataKey="avgGpa" fill="#60a5fa" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Bottom row */}
      <div className="bottom-grid">
        <Card className="leaderboard-card">
          <h3 className="chart-card__title">Top Performers</h3>
          <div className="leaderboard">
            {topStudents.map((s, i) => (
              <div key={s.id} className="leaderboard__item">
                <span className="leaderboard__rank" style={{ color: i === 0 ? "#fbbf24" : i === 1 ? "#94a3b8" : i === 2 ? "#b45309" : "#4a5568" }}>#{i + 1}</span>
                <div className="leaderboard__info">
                  <span className="leaderboard__name">{s.name}</span>
                  <span className="leaderboard__dept">{s.dept}</span>
                </div>
                <span className="leaderboard__gpa" style={{ color: gpaColor(s.gpa) }}>{s.gpa}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="activity-card">
          <h3 className="chart-card__title">Recent Activity</h3>
          <div className="activity-list">
            {recentActivity.map((a, i) => (
              <div key={i} className="activity-item">
                <div className={`activity-dot activity-dot--${a.type}`} />
                <div className="activity-item__content">
                  <span className="activity-item__text">{a.text}</span>
                  <span className="activity-item__time">{a.time}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
