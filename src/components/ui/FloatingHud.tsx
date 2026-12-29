import React from 'react';

export interface FloatingHudProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'sm' | 'md';
}

export const FloatingHud: React.FC<FloatingHudProps> = ({
  padding = 'md',
  className = '',
  children,
  ...props
}) => {
  return (
    <div
      className={[
        'bg-surface-elevated backdrop-blur-md border border-border/90 rounded-xl shadow-md',
        padding === 'sm' ? 'px-3 py-2' : 'px-4 py-3',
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
