import * as React from 'react'
import { cn } from '@/lib/utils'
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'default'|'secondary'|'destructive'|'ghost' }
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant='default', ...props }, ref) => {
  const base='inline-flex items-center justify-center rounded-2xl px-4 py-2 text-sm font-medium shadow-sm transition-colors disabled:opacity-50 disabled:pointer-events-none'
  const variants:Record<string,string>={ default:'bg-black text-white hover:bg-black/90', secondary:'bg-muted text-black hover:bg-muted/80', destructive:'bg-red-600 text-white hover:bg-red-600/90', ghost:'hover:bg-muted' }
  return <button ref={ref} className={cn(base, variants[variant], className)} {...props} />
})
Button.displayName='Button'
