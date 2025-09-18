import React, { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { Activity, Send, Satellite, Database, ServerCog, Search, ThermometerSun, MapPin, CheckCircle2, AlertTriangle } from 'lucide-react'

function SectionTitle({ icon: Icon, title, subtitle }:{ icon:any, title:string, subtitle?:string }) {
  return (<div className='flex items-center gap-3'><div className='p-2 rounded-xl bg-muted'><Icon className='h-5 w-5' /></div><div><div className='text-lg font-semibold leading-none'>{title}</div>{subtitle && <div className='text-xs text-muted-foreground mt-0.5'>{subtitle}</div>}</div></div>)
}
function Field({ id, label, children }:{ id:string, label:string|React.ReactNode, children:React.ReactNode }) {
  return (<div className='grid gap-1.5'><Label htmlFor={id as string}>{label}</Label>{children}</div>)
}
function Stat({ label, value, good }:{ label:string, value:any, good?:boolean }){ return (<div className='flex items-center justify-between text-sm'><span className='text-muted-foreground'>{label}</span><span className={`font-medium ${good===undefined? '': good? 'text-green-600':'text-red-600'}`}>{value}</span></div>) }

export default function EDHexCqrsTwinUI(){
  const [cmdUrl, setCmdUrl]   = useState('/cmd')
  const [projUrl, setProjUrl] = useState('/proj')
  const [twinUrl, setTwinUrl] = useState('/twin')

  const [assetId, setAssetId] = useState('A-42')
  const [missionId, setMissionId] = useState('M-9')
  const [by, setBy] = useState('ops@acme')
  const [assignResult, setAssignResult] = useState<any>(null)

  const [queryAssetId, setQueryAssetId] = useState('A-42')
  const [missionView, setMissionView] = useState<any|null>(null)
  const [queryError, setQueryError] = useState<string|null>(null)

  const [teleAssetId, setTeleAssetId] = useState('A-42')
  const [lat, setLat] = useState('43.12')
  const [lon, setLon] = useState('5.93')
  const [temp, setTemp] = useState('61.3')
  const [twinState, setTwinState] = useState<Record<string,any> | null>(null)
  const [telemetrySeries, setTelemetrySeries] = useState<{ ts:number; temp?: number }[]>([])

  const [hCmd, setHCmd] = useState<null|boolean>(null)
  const [hProj, setHProj] = useState<null|boolean>(null)
  const [hTwin, setHTwin] = useState<null|boolean>(null)

  async function checkHealth(base:string, set:(ok:boolean)=>void){
    try { const res = await fetch((base.startsWith('http')? base: '') + '/actuator/health'); set(res.ok) } catch { set(false) }
  }

  async function handleAssign(){
    setAssignResult(null)
    try {
      const url = (cmdUrl.startsWith('http')? cmdUrl: '/cmd') + '/assignMission'
      const res = await fetch(url, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ assetId, missionId, by }) })
      const json = await res.json()
      setAssignResult({ ok: res.ok, json })
    } catch (e:any) { setAssignResult({ ok:false, json: { error: e.message } }) }
  }

  async function handleQuery(){
    setQueryError(null); setMissionView(null)
    try {
      const url = (projUrl.startsWith('http')? projUrl: '/proj') + '/missions/' + encodeURIComponent(queryAssetId)
      const res = await fetch(url)
      if(!res.ok) { const txt = await res.text(); setQueryError(`HTTP ${res.status}: ${txt || 'Not Found'}`); return }
      const json = await res.json()
      setMissionView(json)
    } catch (e:any) { setQueryError(e.message) }
  }

  async function handleTelemetry(){
    try {
      const sensors: Record<string,any> = {}
      if(lat!=='') sensors.lat = parseFloat(lat)
      if(lon!=='') sensors.lon = parseFloat(lon)
      if(temp!=='') sensors.temp = parseFloat(temp)
      const url = (twinUrl.startsWith('http')? twinUrl: '/twin') + '/telemetry'
      const res = await fetch(url, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ assetId: teleAssetId, sensors }) })
      const json = await res.json()
      setTwinState(json.state || json)
      if(sensors.temp!==undefined && !Number.isNaN(sensors.temp)) setTelemetrySeries(prev => [...prev.slice(-99), { ts: Date.now(), temp: sensors.temp }])
    } catch (e:any) { setTwinState({ error: e.message }) }
  }

  useEffect(()=>{ checkHealth(cmdUrl,setHCmd); checkHealth(projUrl,setHProj); checkHealth(twinUrl,setHTwin) }, [])

  return (
    <div className='min-h-screen bg-gradient-to-b from-slate-50 to-white p-6'>
      <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.4 }} className='mx-auto max-w-7xl'>
        <div className='flex items-start justify-between mb-6'>
          <div>
            <h1 className='text-2xl md:text-3xl font-bold tracking-tight'>ED Hexagonal + CQRS + Digital Twin</h1>
            <p className='text-sm text-muted-foreground mt-1'>Operator console: assign missions, inspect projections, and push telemetry to the twin.</p>
          </div>
          <div className='flex gap-2'>
            <Badge variant={hCmd ? 'default' : hCmd===null ? 'secondary' : 'destructive'} className='gap-1'><ServerCog className='h-3.5 w-3.5'/> cmd</Badge>
            <Badge variant={hProj ? 'default' : hProj===null ? 'secondary' : 'destructive'} className='gap-1'><Database className='h-3.5 w-3.5'/> read</Badge>
            <Badge variant={hTwin ? 'default' : hTwin===null ? 'secondary' : 'destructive'} className='gap-1'><Satellite className='h-3.5 w-3.5'/> twin</Badge>
          </div>
        </div>

        <Card className='mb-6'>
          <CardHeader><SectionTitle icon={ServerCog} title='Endpoints' subtitle='Use /cmd, /proj, /twin to avoid CORS in dev & docker' /></CardHeader>
          <CardContent className='grid md:grid-cols-3 gap-4'>
            <Field id='cmdUrl' label='Command API base'><Input id='cmdUrl' value={cmdUrl} onChange={e=>setCmdUrl(e.target.value)} placeholder='/cmd or http://host:8081' /></Field>
            <Field id='projUrl' label='Projector / Query base'><Input id='projUrl' value={projUrl} onChange={e=>setProjUrl(e.target.value)} placeholder='/proj or http://host:8082' /></Field>
            <Field id='twinUrl' label='Twin base'><Input id='twinUrl' value={twinUrl} onChange={e=>setTwinUrl(e.target.value)} placeholder='/twin or http://host:8083' /></Field>
          </CardContent>
          <CardFooter className='justify-end gap-2'><Button variant='secondary' onClick={()=>{ checkHealth(cmdUrl,setHCmd); checkHealth(projUrl,setHProj); checkHealth(twinUrl,setHTwin) }}>Check health</Button></CardFooter>
        </Card>

        <Tabs defaultValue='assign' className='w-full'>
          <TabsList className='grid w-full grid-cols-3'>
            <TabsTrigger value='assign'>Assign Mission</TabsTrigger>
            <TabsTrigger value='query'>Query Read Model</TabsTrigger>
            <TabsTrigger value='telemetry'>Twin Telemetry</TabsTrigger>
          </TabsList>

          <TabsContent value='assign'>
            <Card>
              <CardHeader><SectionTitle icon={Send} title='Assign Mission' subtitle='Write side → domain event' /></CardHeader>
              <CardContent className='grid md:grid-cols-3 gap-4'>
                <Field id='assetId' label='Asset ID'><Input id='assetId' value={assetId} onChange={e=>setAssetId(e.target.value)} /></Field>
                <Field id='missionId' label='Mission ID'><Input id='missionId' value={missionId} onChange={e=>setMissionId(e.target.value)} /></Field>
                <Field id='by' label='By (operator)'><Input id='by' value={by} onChange={e=>setBy(e.target.value)} /></Field>
              </CardContent>
              <CardFooter className='flex items-center justify-between'>
                <div className='flex items-center gap-2 text-sm text-muted-foreground'><Activity className='h-4 w-4'/> Emits <code>domain.MissionAssigned</code></div>
                <Button onClick={handleAssign}>Send</Button>
              </CardFooter>
            </Card>

            {assignResult && (
              <Card className='mt-4'>
                <CardHeader><SectionTitle icon={assignResult.ok ? CheckCircle2 : AlertTriangle} title={assignResult.ok ? 'Assigned' : 'Error'} subtitle='Server response' /></CardHeader>
                <CardContent><pre className='text-xs bg-muted p-3 rounded-xl overflow-auto'>{JSON.stringify(assignResult.json,null,2)}</pre></CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value='query'>
            <Card>
              <CardHeader><SectionTitle icon={Search} title='Query mission_view' subtitle='Read side projection' /></CardHeader>
              <CardContent className='grid md:grid-cols-3 gap-4'>
                <Field id='queryAssetId' label='Asset ID'><Input id='queryAssetId' value={queryAssetId} onChange={e=>setQueryAssetId(e.target.value)} /></Field>
                <div className='md:col-span-2 flex items-end justify-end'><Button onClick={handleQuery}>Fetch</Button></div>
              </CardContent>
            </Card>

            <div className='grid md:grid-cols-2 gap-4 mt-4'>
              <Card>
                <CardHeader><CardTitle>Result</CardTitle></CardHeader>
                <CardContent>
                  {queryError && <div className='text-sm text-red-600'>{queryError}</div>}
                  {missionView ? (
                    <div className='text-sm grid gap-2'>
                      <Stat label='asset_id' value={<code>{missionView.asset_id}</code>} />
                      <Stat label='mission_id' value={<code>{missionView.mission_id}</code>} />
                      <Stat label='updated_at' value={<code>{missionView.updated_at}</code>} />
                    </div>
                  ) : !queryError ? <div className='text-sm text-muted-foreground'>No data yet. Fetch to see the projection.</div> : null}
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>How it flows</CardTitle></CardHeader>
                <CardContent><ol className='text-sm list-decimal ml-5 space-y-1'>
                  <li>Command API appends events to <em>event_store</em></li>
                  <li>Outbox publisher emits <code>domain.MissionAssigned</code> to NATS</li>
                  <li>Projector upserts <em>mission_view</em> in edread</li>
                </ol></CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value='telemetry'>
            <Card>
              <CardHeader><SectionTitle icon={Satellite} title='Send telemetry' subtitle='Twin updates state and emits TwinStateChanged' /></CardHeader>
              <CardContent className='grid md:grid-cols-5 gap-4'>
                <Field id='teleAssetId' label='Asset ID'><Input id='teleAssetId' value={teleAssetId} onChange={e=>setTeleAssetId(e.target.value)} /></Field>
                <Field id='lat' label={<span className='inline-flex items-center gap-1'><MapPin className='h-3.5 w-3.5'/> lat</span>}><Input id='lat' value={lat} onChange={e=>setLat(e.target.value)} /></Field>
                <Field id='lon' label={<span className='inline-flex items-center gap-1'><MapPin className='h-3.5 w-3.5'/> lon</span>}><Input id='lon' value={lon} onChange={e=>setLon(e.target.value)} /></Field>
                <Field id='temp' label={<span className='inline-flex items-center gap-1'><ThermometerSun className='h-3.5 w-3.5'/> temp (°C)</span>}><Input id='temp' value={temp} onChange={e=>setTemp(e.target.value)} /></Field>
                <div className='md:col-span-1 flex items-end justify-end'><Button onClick={handleTelemetry}>Send</Button></div>
              </CardContent>
            </Card>

            <div className='grid md:grid-cols-2 gap-4 mt-4'>
              <Card>
                <CardHeader><CardTitle>Live twin state</CardTitle></CardHeader>
                <CardContent className='space-y-3'>
                  {twinState ? (<><div className='grid gap-2'>{Object.entries(twinState).map(([k,v]) => <Stat key={k} label={k} value={<code>{String(v)}</code>} />)}</div><Separator /><div className='text-sm text-muted-foreground'>Last update reflects the response from <code>/telemetry</code>.</div></>) : (<div className='text-sm text-muted-foreground'>No twin data yet. Submit telemetry.</div>)}
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>Temperature trend</CardTitle></CardHeader>
                <CardContent className='h-56'>
                  <ResponsiveContainer width='100%' height='100%'>
                    <LineChart data={telemetrySeries} margin={{ left:8, right:8, top:8, bottom:8 }}>
                      <XAxis dataKey='ts' type='number' domain={['dataMin','dataMax']} tickFormatter={(v)=> new Date(v).toLocaleTimeString()} />
                      <YAxis allowDecimals={false} />
                      <Tooltip labelFormatter={(v)=> new Date(v).toLocaleTimeString()} />
                      <Line type='monotone' dataKey='temp' dot={false} strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  )
}
