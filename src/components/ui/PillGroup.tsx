import React from 'react';

export interface PillOption<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface PillGroupProps<T extends string> {
  options: PillOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  variant?: 'segmented' | 'chips';
  className?: string;
}

export function PillGroup<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  variant = 'chips',
  className = '',
}: PillGroupProps<T>) {
  const sizeStyles =
    size === 'sm' ? 'px-3 py-1.5 text-xs gap-1.5' : 'px-4 py-2 text-sm gap-2';

  if (variant === 'segmented') {
    return (
      <div
        className={[
          'inline-flex flex-wrap items-center p-1 rounded-pill bg-surface-muted border border-border',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        role="radiogroup"
      >
        {options.map((opt) => {
          const isSelected = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={opt.disabled}
              onClick={() => !opt.disabled && onChange(opt.value)}
              className={[
                'inline-flex items-center justify-center font-medium rounded-pill transition-all duration-150 cursor-pointer select-none active:scale-[0.98]',
                sizeStyles,
                isSelected
                  ? 'bg-surface text-text-primary shadow-sm'
                  : 'text-text-secondary hover:text-text-primary',
                opt.disabled ? 'opacity-40 cursor-not-allowed' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {opt.icon}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={['flex flex-wrap items-center gap-2', className]
        .filter(Boolean)
        .join(' ')}
      role="radiogroup"
    >
      {options.map((opt) => {
        const isSelected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={opt.disabled}
            onClick={() => !opt.disabled && onChange(opt.value)}
            className={[
              'inline-flex items-center justify-center font-medium rounded-pill border transition-all duration-150 cursor-pointer select-none active:scale-[0.98]',
              sizeStyles,
              isSelected
                ? 'bg-accent text-text-inverse border-accent shadow-sm'
                : 'bg-surface text-text-secondary border-border hover:border-border-strong hover:text-text-primary',
              opt.disabled ? 'opacity-40 cursor-not-allowed' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
