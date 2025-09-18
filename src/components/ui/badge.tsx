import * as React from 'react'
import { cn } from '@/lib/utils'
export function Badge({ className, children, variant='default' }:{ className?:string, children:React.ReactNode, variant?:'default'|'secondary'|'destructive' }){
  const base='inline-flex items-center rounded-full px-2 py-1 text-xs border'
  const styles:any={ default:'bg-black text-white border-black', secondary:'bg-muted text-black border-transparent', destructive:'bg-red-600 text-white border-red-600' }
  return <span className={cn(base, styles[variant], className)}>{children}</span>
}
