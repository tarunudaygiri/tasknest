import { X } from 'lucide-react';
import { initials } from '../utils/metrics';

export function Button({ children, variant = 'primary', className = '', type = 'button', ...props }) {
  return <button type={type} className={`button button-${variant} ${className}`} {...props}>{children}</button>;
}

export function IconButton({ label, children, className = '', ...props }) {
  return <button type="button" className={`icon-button ${className}`} aria-label={label} title={label} {...props}>{children}</button>;
}

export function Avatar({ user, size = 'md' }) {
  const color = user?.color || 'violet';
  return <span className={`avatar avatar-${size} avatar-${color}`}>{user?.initials || initials(user?.name || 'TN')}</span>;
}

export function StatusBadge({ children, tone }) {
  const key = (tone || String(children || '').toLowerCase().replaceAll(' ', '-')).replaceAll(' ', '-');
  return <span className={`status-badge badge-${key}`}>{children}</span>;
}

export function ProgressBar({ value = 0, color = 'violet', height = 'sm' }) {
  const safeValue = Math.min(100, Math.max(0, Number(value) || 0));
  return <div className={`progress-track progress-${height}`} role="progressbar" aria-valuenow={safeValue} aria-valuemin="0" aria-valuemax="100"><span className={`progress-fill fill-${color}`} style={{ width: `${safeValue}%` }} /></div>;
}

export function PageHeader({ eyebrow, title, description, actions }) {
  return <div className="page-header"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{actions && <div className="page-header-actions">{actions}</div>}</div>;
}

export function Card({ children, className = '', ...props }) {
  return <section className={`card ${className}`} {...props}>{children}</section>;
}

export function CardHeading({ title, subtitle, action }) {
  return <div className="card-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>;
}

export function StatCard({ label, value, note, icon: Icon, tone = 'violet', trend }) {
  return <Card className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon tone-${tone}`}><Icon size={18} strokeWidth={1.8} /></span></div><div className="stat-value">{value}</div><div className="stat-note">{trend && <span className="stat-trend">{trend}</span>}{note}</div></Card>;
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return <div className="empty-state"><span className="empty-icon"><Icon size={22} /></span><h3>{title}</h3><p>{description}</p>{action}</div>;
}

export function Modal({ title, description, onClose, children, size = 'md' }) {
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className={`modal-panel modal-${size}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-header"><div><h2 id="modal-title">{title}</h2>{description && <p>{description}</p>}</div><IconButton label="Close dialog" onClick={onClose}><X size={18} /></IconButton></div>
      <div className="modal-content">{children}</div>
    </section>
  </div>;
}

export function Field({ label, hint, className = '', ...props }) {
  return <label className={`field ${className}`}><span>{label}</span>{props.children}{hint && <small>{hint}</small>}</label>;
}

export function FormActions({ onCancel, submitLabel = 'Save changes', busy = false }) {
  return <div className="form-actions"><Button variant="subtle" onClick={onCancel}>Cancel</Button><Button type="submit" disabled={busy}>{busy ? 'Saving…' : submitLabel}</Button></div>;
}

export function SearchBox({ value, onChange, placeholder = 'Search', className = '' }) {
  return <label className={`search-box ${className}`}><span className="sr-only">{placeholder}</span><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /></label>;
}
