import clsx from 'clsx';
import { useStudentStore } from '../../store/studentStore';
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

// Card
export function Card({ children, className, onClick, hover = false }) {
  return (
    <div className={clsx("card", hover && "card--hover", onClick && "card--clickable", className)} onClick={onClick} role={onClick ? "button" : undefined} tabIndex={onClick ? 0 : undefined} onKeyDown={onClick ? e => e.key === 'Enter' && onClick() : undefined}>
      {children}
    </div>
  );
}

// Badge
export function Badge({ children, color, bg }) {
  return (
    <span className="badge" style={{ color, background: bg, border: `1px solid ${color}30` }}>{children}</span>
  );
}

// Avatar
export function Avatar({ initials, size = 36, color }) {
  const colors = ["#00d4aa", "#60a5fa", "#a78bfa", "#fb7185", "#fbbf24", "#34d399"];
  const bg = color || colors[initials.charCodeAt(0) % colors.length];
  return (
    <div className="avatar" style={{ width: size, height: size, background: `${bg}20`, border: `1.5px solid ${bg}40`, color: bg, fontSize: size * 0.35 }}>
      {initials}
    </div>
  );
}

// Progress bar
export function ProgressBar({ value, max = 100, color = "#00d4aa", height = 6 }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="progress-track" style={{ height }}>
      <div className="progress-fill" style={{ width: `${pct}%`, background: color, height }} />
    </div>
  );
}

// Stat card
export function StatCard({ label, value, sub, icon: Icon, color = "#00d4aa", trend }) {
  return (
    <Card className="stat-card">
      <div className="stat-card__header">
        <span className="stat-card__label">{label}</span>
        {Icon && <div className="stat-card__icon" style={{ background: `${color}18`, color }}><Icon size={16} /></div>}
      </div>
      <div className="stat-card__value" style={{ color }}>{value}</div>
      {sub && <div className="stat-card__sub">{sub}</div>}
      {trend !== undefined && (
        <div className={clsx("stat-card__trend", trend >= 0 ? "stat-card__trend--up" : "stat-card__trend--down")}>
          {trend >= 0 ? "↑" : "↓"} {Math.abs(trend)}% vs last sem
        </div>
      )}
    </Card>
  );
}

// Table
export function Table({ headers, rows, onRowClick }) {
  return (
    <div className="table-wrap">
      <table className="data-table" role="grid">
        <thead>
          <tr>{headers.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} onClick={() => onRowClick?.(row)} className={clsx(onRowClick && "table-row--clickable")} tabIndex={onRowClick ? 0 : undefined} onKeyDown={onRowClick ? e => e.key === 'Enter' && onRowClick(row) : undefined} role={onRowClick ? "button" : undefined}>
              {row.cells.map((cell, j) => <td key={j}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Notifications
export function Notifications() {
  const { notifications } = useStudentStore();
  const icons = { success: CheckCircle, error: AlertCircle, info: Info, warning: AlertTriangle };
  const colors = { success: "#00d4aa", error: "#f87171", info: "#60a5fa", warning: "#fbbf24" };

  return (
    <div className="notifications" role="region" aria-label="Notifications" aria-live="polite">
      {notifications.map(n => {
        const Icon = icons[n.type] || Info;
        const color = colors[n.type] || colors.info;
        return (
          <div key={n.id} className="notification" style={{ borderColor: `${color}40` }}>
            <Icon size={15} style={{ color, flexShrink: 0 }} />
            <span>{n.msg}</span>
          </div>
        );
      })}
    </div>
  );
}

// Loading skeleton
export function Skeleton({ width = "100%", height = 20, className }) {
  return <div className={clsx("skeleton", className)} style={{ width, height }} />;
}

// Empty state
export function EmptyState({ icon: Icon, title, subtitle }) {
  return (
    <div className="empty-state">
      {Icon && <div className="empty-state__icon"><Icon size={32} /></div>}
      <div className="empty-state__title">{title}</div>
      {subtitle && <div className="empty-state__sub">{subtitle}</div>}
    </div>
  );
}

// Modal
export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal__header">
          <h2 className="modal__title">{title}</h2>
          <button className="modal__close" onClick={onClose} aria-label="Close modal"><X size={16} /></button>
        </div>
        <div className="modal__body">{children}</div>
      </div>
    </div>
  );
}

// Input
export function Input({ label, id, error, ...props }) {
  return (
    <div className="field">
      {label && <label className="field__label" htmlFor={id}>{label}</label>}
      <input id={id} className={clsx("field__input", error && "field__input--error")} {...props} />
      {error && <span className="field__error" role="alert">{error}</span>}
    </div>
  );
}

// Select
export function Select({ label, id, options, error, ...props }) {
  return (
    <div className="field">
      {label && <label className="field__label" htmlFor={id}>{label}</label>}
      <select id={id} className={clsx("field__input", error && "field__input--error")} {...props}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {error && <span className="field__error" role="alert">{error}</span>}
    </div>
  );
}

// Tabs
export function Tabs({ tabs, active, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map(tab => (
        <button key={tab.id} role="tab" aria-selected={active === tab.id} className={clsx("tab", active === tab.id && "tab--active")} onClick={() => onChange(tab.id)}>
          {tab.label}
        </button>
      ))}
    </div>
  );
}
