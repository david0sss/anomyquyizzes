import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  muted?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingClasses: Record<NonNullable<CardProps['padding']>, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6 sm:p-8',
};

export const Card: React.FC<CardProps> = ({
  interactive = false,
  muted = false,
  padding = 'md',
  className = '',
  children,
  ...props
}) => {
  return (
    <div
      className={[
        'rounded-xl border border-border transition-all duration-200',
        muted ? 'bg-surface-muted/70' : 'bg-surface shadow-sm',
        interactive
          ? 'cursor-pointer hover:border-accent-border hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]'
          : '',
        paddingClasses[padding],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </div>
  );
};
