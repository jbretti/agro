import * as React from 'react';

export function Badge({ className = '', variant = 'default', ...props }: React.HTMLAttributes<HTMLDivElement> & { variant?: 'default' | 'secondary' | 'outline' }) {
  const styles = {
    default: 'bg-slate-900 text-white border border-slate-900',
    secondary: 'bg-slate-100 text-slate-900 border border-slate-200',
    outline: 'bg-transparent text-slate-700 border border-slate-200',
  }[variant];
  return <div className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${styles} ${className}`} {...props} />;
}
