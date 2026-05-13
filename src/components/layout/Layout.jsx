import { NavLink, Outlet } from 'react-router-dom';
import { useState } from 'react';
import { useStudentStore } from '../../store/studentStore';
import { GraduationCap, LayoutDashboard, Users, BookOpen, CalendarCheck, BarChart3, Search, Bell, Menu, X, ChevronRight, Zap } from 'lucide-react';
import clsx from 'clsx';
import Notifications from '../ui/Notifications';

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard", end: true },
  { to: "/students", icon: Users, label: "Students" },
  { to: "/marks", icon: BookOpen, label: "Marks & Grades" },
  { to: "/attendance", icon: CalendarCheck, label: "Attendance" },
  { to: "/analytics", icon: BarChart3, label: "Analytics" },
  { to: "/search", icon: Search, label: "AI Search" },
];

export default function Layout() {
  const { sidebarOpen, toggleSidebar, notifications } = useStudentStore();
  const [mobileSidebar, setMobileSidebar] = useState(false);

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className={clsx("sidebar", sidebarOpen ? "sidebar--open" : "sidebar--collapsed", mobileSidebar && "sidebar--mobile-open")}>
        <div className="sidebar__header">
          <div className="sidebar__logo">
            <div className="logo-icon"><GraduationCap size={20} /></div>
            {sidebarOpen && <span className="logo-text">AcademiQ</span>}
          </div>
          <button className="sidebar__toggle" onClick={toggleSidebar} aria-label="Toggle sidebar">
            {sidebarOpen ? <ChevronRight size={16} /> : <ChevronRight size={16} style={{ transform: 'rotate(180deg)' }} />}
          </button>
        </div>

        <nav className="sidebar__nav" role="navigation" aria-label="Main navigation">
          {navItems.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => clsx("nav-item", isActive && "nav-item--active")}
              aria-label={label}
            >
              <Icon size={18} className="nav-item__icon" />
              {sidebarOpen && <span className="nav-item__label">{label}</span>}
              {!sidebarOpen && <span className="nav-item__tooltip">{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__footer">
          {sidebarOpen && (
            <div className="sidebar__badge">
              <Zap size={12} />
              <span>AI-Powered Search Active</span>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile backdrop */}
      {mobileSidebar && <div className="mobile-backdrop" onClick={() => setMobileSidebar(false)} />}

      {/* Main content */}
      <div className={clsx("main-wrapper", !sidebarOpen && "main-wrapper--expanded")}>
        <header className="topbar">
          <button className="topbar__menu-btn" onClick={() => setMobileSidebar(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>
          <div className="topbar__title">
            <span>Student Information Management</span>
          </div>
          <div className="topbar__actions">
            <div className="topbar__notif-btn">
              <Bell size={18} />
              {notifications.length > 0 && <span className="notif-dot" />}
            </div>
            <div className="topbar__avatar">SA</div>
          </div>
        </header>

        <main className="page-content" role="main">
          <Outlet />
        </main>
      </div>

      <Notifications />
    </div>
  );
}
