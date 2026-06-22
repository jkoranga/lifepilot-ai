export function Card({ children, className = '', glow = false, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`bg-panel border border-hairline rounded-2xl p-4 transition-colors duration-200 ${
        onClick ? 'cursor-pointer hover:bg-panelhover hover:border-signal/30' : ''
      } ${glow ? 'shadow-glow' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export function Badge({ children, tone = 'default', className = '' }) {
  const tones = {
    default: 'bg-hairline text-muted',
    signal: 'bg-signal/15 text-signal',
    amber: 'bg-amber/15 text-amber',
    coral: 'bg-coral/15 text-coral',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium font-mono ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function Button({ children, variant = 'primary', size = 'md', className = '', ...props }) {
  const variants = {
    primary: 'bg-signal text-base hover:bg-signal-dim font-semibold',
    secondary: 'bg-hairline text-ink hover:bg-hairline/70',
    ghost: 'bg-transparent text-muted hover:text-ink hover:bg-hairline/40',
    danger: 'bg-coral/15 text-coral hover:bg-coral/25',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-3 text-base',
  };
  return (
    <button
      className={`rounded-xl transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function IconButton({ children, className = '', ...props }) {
  return (
    <button
      className={`p-2 rounded-lg text-muted hover:text-ink hover:bg-hairline/50 transition-colors duration-150 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input({ label, className = '', ...props }) {
  return (
    <label className="block">
      {label && <span className="block text-xs font-medium text-muted mb-1.5">{label}</span>}
      <input
        className={`w-full bg-base border border-hairline rounded-xl px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-signal focus:ring-1 focus:ring-signal outline-none transition-colors ${className}`}
        {...props}
      />
    </label>
  );
}

export function Select({ label, children, className = '', ...props }) {
  return (
    <label className="block">
      {label && <span className="block text-xs font-medium text-muted mb-1.5">{label}</span>}
      <select
        className={`w-full bg-base border border-hairline rounded-xl px-3.5 py-2.5 text-sm text-ink focus:border-signal focus:ring-1 focus:ring-signal outline-none transition-colors ${className}`}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function Modal({ open, onClose, title, children, footer }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center animate-fade-in">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-panel border border-hairline rounded-t-2xl sm:rounded-2xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className="flex items-center justify-between px-5 py-4 border-b border-hairline sticky top-0 bg-panel z-10">
          <h2 className="font-display font-semibold text-lg">{title}</h2>
          <button onClick={onClose} className="text-muted hover:text-ink text-xl leading-none p-1">×</button>
        </div>
        <div className="p-5">{children}</div>
        {footer && <div className="px-5 py-4 border-t border-hairline flex justify-end gap-2 sticky bottom-0 bg-panel">{footer}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6">
      {Icon && (
        <div className="w-12 h-12 rounded-full bg-hairline/50 flex items-center justify-center mb-4">
          <Icon size={22} className="text-muted" />
        </div>
      )}
      <h3 className="font-display font-medium text-ink mb-1">{title}</h3>
      {description && <p className="text-sm text-muted max-w-xs mb-4">{description}</p>}
      {action}
    </div>
  );
}
