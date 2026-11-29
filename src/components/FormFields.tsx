import type { ReactNode } from 'react';

export function FieldLabel({ children }: { children: ReactNode }) {
  return <span className="block text-[13px] font-medium text-ink-2 dark:text-[#aeaeb2] mb-1.5">{children}</span>;
}

export function TextField({
  value,
  onChange,
  placeholder,
  autoComplete,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  autoComplete?: string;
  label: string;
}) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <input
        className="mac-field"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
      />
    </label>
  );
}

export function MobileField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="mac-field flex items-center !px-0">
      <span className="sr-only">Mobile number</span>
      <span className="pl-3 pr-2.5 text-[15px] text-ink-2 dark:text-[#aeaeb2] border-r mac-hairline h-5 flex items-center">
        +91
      </span>
      <input
        className="flex-1 min-w-0 h-full bg-transparent px-2.5 text-[15px] placeholder:text-[#a1a1a6] outline-none"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d\s]/g, '').slice(0, 12))}
        placeholder="Mobile number"
        inputMode="numeric"
        autoComplete="tel-national"
      />
    </label>
  );
}

export function DateField({
  value,
  onChange,
  min,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  min?: string;
  label: string;
}) {
  return (
    <label className="block">
      <FieldLabel>{label}</FieldLabel>
      <input type="date" className="mac-field" value={value} min={min} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

/** macOS segmented control. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  hideLabel,
  className = '',
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  hideLabel?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      {hideLabel ? <span className="sr-only">{label}</span> : <FieldLabel>{label}</FieldLabel>}
      <div role="group" aria-label={label} className="mac-segmented w-full">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={value === o.id}
            onClick={() => onChange(o.id)}
            className="mac-segment whitespace-nowrap"
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function FormNote({ children }: { children: ReactNode }) {
  return <p className="text-[12px] leading-snug text-ink-3 text-center">{children}</p>;
}

export function FieldError({ children }: { children: ReactNode }) {
  return (
    <p className="text-[13px] text-[#d70015] dark:text-[#ff6961]" role="alert">
      {children}
    </p>
  );
}

export function PrimaryButton({
  children,
  onClick,
  type = 'button',
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  className?: string;
}) {
  return (
    <button type={type} onClick={onClick} className={`mac-btn-primary w-full ${className}`}>
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button type="button" onClick={onClick} className={`mac-btn ${className}`}>
      {children}
    </button>
  );
}
