import * as React from 'react'
import { cn } from '@/lib/utils'
export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>){ return <div className={cn('rounded-2xl border bg-white shadow-sm', className)} {...props} /> }
export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>){ return <div className={cn('p-4 border-b bg-muted/50 rounded-t-2xl', className)} {...props} /> }
export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLDivElement>){ return <div className={cn('text-base font-semibold', className)} {...props} /> }
export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>){ return <div className={cn('p-4', className)} {...props} /> }
export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>){ return <div className={cn('p-4 border-t bg-muted/30 rounded-b-2xl', className)} {...props} /> }
