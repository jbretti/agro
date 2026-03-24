import * as React from 'react';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'default' | 'outline' | 'ghost' | 'secondary';
};

export function Button({ className = '', variant = 'default', ...props }: ButtonProps) {
  const styles = {
    default: 'bg-slate-900 text-white hover:bg-slate-800 border border-slate-900',
    outline: 'bg-white text-slate-900 hover:bg-slate-50 border border-slate-200',
    ghost: 'bg-transparent text-slate-700 hover:bg-slate-100 border border-transparent',
    secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200 border border-slate-200',
  }[variant];

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${styles} ${className}`}
      {...props}
    />
  );
}
