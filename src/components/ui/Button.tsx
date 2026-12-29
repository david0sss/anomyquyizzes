import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-accent text-text-inverse hover:bg-accent-hover shadow-sm border border-transparent',
  secondary:
    'bg-surface text-text-primary hover:bg-surface-muted border border-border-strong shadow-sm',
  ghost:
    'bg-transparent text-text-secondary hover:text-text-primary hover:bg-surface-muted border border-transparent',
  danger:
    'bg-danger-soft text-danger-text hover:bg-danger hover:text-text-inverse border border-transparent',
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-3 py-1.5 text-xs font-medium rounded-sm gap-1.5',
  md: 'px-4 py-2.5 text-sm font-medium rounded-md gap-2',
  lg: 'px-6 py-3 text-base font-semibold rounded-lg gap-2.5',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  disabled,
  children,
  ...props
}) => {
  return (
    <button
      type="button"
      disabled={disabled}
      className={[
        'inline-flex items-center justify-center transition-all duration-150 cursor-pointer select-none active:scale-[0.98]',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </button>
  );
};
