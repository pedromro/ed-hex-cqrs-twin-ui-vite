import * as React from 'react'
import { cn } from '@/lib/utils'
export function Tabs({ value, defaultValue, onValueChange, children, className }:{value?:string, defaultValue?:string, onValueChange?:(v:string)=>void, children:React.ReactNode, className?:string}){
  const [v,setV] = React.useState(defaultValue || 'tab1'); React.useEffect(()=>{ if(value!==undefined) setV(value) },[value])
  return <div className={cn('grid gap-3', className)} data-tabs-value={v}>{React.Children.map(children, (c:any)=> React.cloneElement(c, { __tabsValue:v, __setTabsValue:onValueChange||setV }))}</div>
}
export function TabsList({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>){ return <div className={cn('inline-grid grid-flow-col gap-2 rounded-xl bg-muted p-1', className)} {...props}>{children}</div> }
export function TabsTrigger({ value, children, __tabsValue, __setTabsValue }:{ value:string, children:React.ReactNode, __tabsValue?:string, __setTabsValue?:(v:string)=>void }){
  const active = __tabsValue===value; return <button onClick={()=>__setTabsValue && __setTabsValue(value)} className={cn('px-3 py-1.5 rounded-lg text-sm', active ? 'bg-white shadow' : 'text-muted-foreground')}>{children}</button>
}
export function TabsContent({ value, children, __tabsValue }:{ value:string, children:React.ReactNode, __tabsValue?:string }){ if(__tabsValue!==value) return null; return <div className='mt-3'>{children}</div> }
