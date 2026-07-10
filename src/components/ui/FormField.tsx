'use client'

import { cn } from '@/lib/utils'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  inputSize?: 'sm' | 'md'
}

export function Input({ className, inputSize = 'md', ...props }: InputProps) {
  return (
    <input
      className={cn(
        'w-full rounded-md border border-border-secondary bg-surface-secondary text-foreground placeholder:text-tertiary',
        'focus:outline-none focus:border-foreground focus:ring-1 focus:ring-primary/30 transition-colors duration-fast',
        inputSize === 'sm' ? 'h-9 px-3 text-sm' : 'h-10 px-3 text-sm',
        className
      )}
      {...props}
    />
  )
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        'w-full rounded-md border border-border-secondary bg-surface-secondary px-3 py-2.5 text-sm text-foreground placeholder:text-tertiary',
        'focus:outline-none focus:border-foreground focus:ring-1 focus:ring-primary/30 transition-colors duration-fast resize-y min-h-[100px]',
        className
      )}
      {...props}
    />
  )
}

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'w-full h-10 rounded-md border border-border-secondary bg-surface-secondary px-3 text-sm text-foreground',
        'focus:outline-none focus:border-foreground focus:ring-1 focus:ring-primary/30 transition-colors duration-fast',
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
}

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn('block text-xs font-medium uppercase tracking-wide text-tertiary mb-1.5', className)}
      {...props}
    />
  )
}

export function FormField({
  label,
  htmlFor,
  children,
  hint,
}: {
  label: string
  htmlFor?: string
  children: React.ReactNode
  hint?: string
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-tertiary">{hint}</p>}
    </div>
  )
}
