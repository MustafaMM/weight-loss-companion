import { useEffect, useMemo, useRef, useState } from 'react'
import { CalendarDays, Check, ChevronRight, Download, History, Home, Leaf, Plus, Scale, Settings, Sprout, Trash2, TrendingUp, Upload } from 'lucide-react'
import { completionRate, dateKey, defaults, emptyDay, fromKg, reminderState, toKg } from './data'
import { exportData, importData, LocalStorageAdapter } from './storage'
import type { AppData, Tab } from './models'

const store = new LocalStorageAdapter()
const prettyDate = (key: string) => new Date(`${key}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })

export default function App({ updateSW }: { updateSW: (reload?: boolean) => Promise<void> }) {
  const [data, setData] = useState<AppData>(() => store.load())
  const [tab, setTab] = useState<Tab>('today')
  const [updateReady, setUpdateReady] = useState(false)
  const [toast, setToast] = useState('')
  useEffect(() => store.save(data), [data])
  useEffect(() => { const fn = () => setUpdateReady(true); addEventListener('kindly-update', fn); return () => removeEventListener('kindly-update', fn) }, [])
  const patch = (change: Partial<AppData>) => setData(d => ({ ...d, ...change }))
  if (!data.onboarded) return <Onboarding data={data} finish={setData} />
  return <div className="app-shell">
    <header className="topbar"><div className="brand"><span className="brand-mark"><Leaf size={20}/></span><span>kindly</span></div><button className="avatar" onClick={() => setTab('settings')} aria-label="Open settings">{data.name?.[0]?.toUpperCase() || 'K'}</button></header>
    <main>{tab === 'today' && <Today data={data} setData={setData} setTab={setTab}/>} {tab === 'progress' && <Progress data={data} setData={setData}/>} {tab === 'history' && <HistoryView data={data} setData={setData}/>} {tab === 'settings' && <SettingsView data={data} setData={setData} patch={patch} toast={setToast}/>}</main>
    <nav className="bottom-nav" aria-label="Main navigation">
      {([{id:'today',icon:Home,label:'Today'},{id:'progress',icon:TrendingUp,label:'Progress'},{id:'history',icon:History,label:'History'},{id:'settings',icon:Settings,label:'Settings'}] as const).map(i => <button key={i.id} className={tab===i.id?'active':''} onClick={()=>setTab(i.id)}><i.icon size={21}/><span>{i.label}</span></button>)}
    </nav>
    {updateReady && <div className="update-bar">A fresh version is ready.<button onClick={()=>updateSW(true)}>Update now</button></div>}
    {toast && <div className="toast" role="status" onAnimationEnd={()=>setToast('')}>{toast}</div>}
  </div>
}

function Onboarding({ data, finish }: { data: AppData; finish: (d: AppData)=>void }) {
  const [step, setStep] = useState(0), [draft, setDraft] = useState(data)
  const active = draft.habits.filter(h=>h.enabled).length
  return <main className="onboarding">
    <div className="onboard-art"><span className="sun"/><span className="hill hill-one"/><span className="hill hill-two"/><Sprout className="sprout" size={84}/></div>
    {step===0 ? <section><p className="eyebrow">A gentler way forward</p><h1>Small choices.<br/><em>Real momentum.</em></h1><p>Kindly helps you build food habits that fit real life—without counting every bite or judging imperfect days.</p><label>Your first name <input value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})} placeholder="What should we call you?" autoFocus/></label><button className="primary" onClick={()=>setStep(1)}>Choose my habits <ChevronRight size={18}/></button></section>
    : <section><p className="eyebrow">Make it yours</p><h1>What feels helpful<br/><em>right now?</em></h1><p>Start small. You can change these any time.</p><div className="select-habits">{draft.habits.map(h=><button key={h.id} className={h.enabled?'selected':''} onClick={()=>setDraft({...draft,habits:draft.habits.map(x=>x.id===h.id?{...x,enabled:!x.enabled}:x)})}><span>{h.emoji}</span>{h.name}<i>{h.enabled&&<Check size={16}/>}</i></button>)}</div><button className="primary" disabled={!active} onClick={()=>finish({...draft,onboarded:true})}>Begin with {active} habit{active===1?'':'s'} <ChevronRight size={18}/></button><p className="privacy">Your progress stays privately on this device.</p></section>}
  </main>
}

function Today({ data, setData, setTab }: {data:AppData;setData:(d:AppData)=>void;setTab:(t:Tab)=>void}) {
  const key=dateKey(), day=data.days[key]||emptyDay(key), habits=data.habits.filter(h=>h.enabled), done=day.completed.length, pct=habits.length?Math.round(done/habits.length*100):0
  const updateDay=(changes:Partial<typeof day>)=>setData({...data,days:{...data.days,[key]:{...day,...changes}}})
  const toggle=(id:string)=>updateDay({completed:day.completed.includes(id)?day.completed.filter(x=>x!==id):[...day.completed,id]})
  const hour=new Date().getHours(), greeting=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening'
  return <div className="page today-page"><section className="hero"><p>{greeting}{data.name?`, ${data.name}`:''}</p><h1>{done===habits.length&&done?'You showed up for yourself.':'Let’s make today feel doable.'}</h1><div className="hero-progress"><div className="ring" style={{'--p':`${pct*3.6}deg`} as React.CSSProperties}><strong>{pct}%</strong></div><div><strong>{done} of {habits.length} choices</strong><span>{done===0?'One small step is enough to begin.':done===habits.length?'Beautifully done. Let that be enough.':'Each check is a vote for the life you want.'}</span></div></div></section>
    <section className="section"><div className="section-heading"><div><p className="eyebrow">Today’s rhythm</p><h2>Your gentle checklist</h2></div><span className="date-pill"><CalendarDays size={14}/>{prettyDate(key)}</span></div>
      <div className="habit-list">{habits.map(h=>{const complete=day.completed.includes(h.id), due=reminderState(h.reminder)==='due';return <button key={h.id} className={`habit ${complete?'complete':''}`} onClick={()=>toggle(h.id)}><span className="habit-emoji">{h.emoji}</span><span><strong>{h.name}</strong><small>{complete?'Done for today':h.reminder?`${due?'Ready now':'Later'} · ${new Date(`2000-01-01T${h.reminder}`).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}`:'Whenever it fits'}</small></span><i>{complete&&<Check size={18}/>}</i></button>})}</div>
    </section>
    <section className="section intention-card"><p className="eyebrow">A little preparation</p><h2>Set yourself up kindly</h2><label>My food intention today<textarea value={day.intention} onChange={e=>updateDay({intention:e.target.value})} placeholder="e.g. I’ll make lunch before I get too hungry."/></label><label>If things get tricky…<textarea value={day.obstacle} onChange={e=>updateDay({obstacle:e.target.value})} placeholder="e.g. I’ll pause, breathe, and choose what helps next."/></label></section>
    <button className="coach-card" onClick={()=>setTab('progress')}><span><Sprout size={22}/></span><div><small>A note from Kindly</small><strong>{done?'Momentum is built by returning, not by being perfect.':'The next helpful choice matters more than the last one.'}</strong></div><ChevronRight/></button>
  </div>
}

function Progress({data,setData}:{data:AppData;setData:(d:AppData)=>void}) {
  const rate=completionRate(data), recent=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));const k=dateKey(d), enabled=data.habits.filter(h=>h.enabled).length;return {k,label:d.toLocaleDateString([],{weekday:'narrow'}),v:enabled?(data.days[k]?.completed.length||0)/enabled:0}})
  const [weight,setWeight]=useState(''), latest=[...data.weights].sort((a,b)=>a.date.localeCompare(b.date)).at(-1)
  const addWeight=()=>{const value=Number(weight);if(value>0){setData({...data,weights:[...data.weights.filter(w=>w.date!==dateKey()),{date:dateKey(),kg:toKg(value,data.unit)}]});setWeight('')}}
  return <div className="page"><header className="page-title"><p className="eyebrow">Your progress</p><h1>Notice what’s growing.</h1><p>No perfect streaks required. We’re looking for patterns, not proof.</p></header>
    <section className="metric-grid"><article><span>7-day consistency</span><strong>{rate}%</strong><small>{rate<40?'A beginning is still progress.':rate<75?'A steady rhythm is taking shape.':'You’ve been showing up consistently.'}</small></article><article><span>Days checked in</span><strong>{Object.keys(data.days).filter(k=>data.days[k].completed.length).length}</strong><small>Every return counts.</small></article></section>
    <section className="section chart-card"><div className="section-heading"><div><p className="eyebrow">Last 7 days</p><h2>Your rhythm</h2></div></div><div className="bars">{recent.map(x=><div key={x.k}><span style={{height:`${Math.max(8,x.v*100)}%`}} className={x.k===dateKey()?'today':''}/><small>{x.label}</small></div>)}</div></section>
    {data.weightEnabled&&<section className="section weight-card"><div className="weight-icon"><Scale/></div><div><p className="eyebrow">Optional weekly check-in</p><h2>{latest?`${fromKg(latest.kg,data.unit).toFixed(1)} ${data.unit}`:'Log your weight gently'}</h2><p>One data point—not a grade. Weekly trends tell a kinder story than daily fluctuations.</p></div><div className="inline-form"><input type="number" inputMode="decimal" value={weight} onChange={e=>setWeight(e.target.value)} placeholder={`Weight in ${data.unit}`}/><button onClick={addWeight}>Save</button></div></section>}
  </div>
}

function HistoryView({data,setData}:{data:AppData;setData:(d:AppData)=>void}) {
  const keys=useMemo(()=>Array.from({length:14},(_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return dateKey(d)}),[])
  const [open,setOpen]=useState('')
  return <div className="page"><header className="page-title"><p className="eyebrow">Your history</p><h1>Every day belongs here.</h1><p>Quiet days and full days are both part of the story.</p></header><div className="history-list">{keys.map(k=>{const day=data.days[k]||emptyDay(k), expanded=open===k;return <article key={k}><button onClick={()=>setOpen(expanded?'':k)}><span className="calendar-tile"><b>{new Date(`${k}T12:00`).getDate()}</b><small>{new Date(`${k}T12:00`).toLocaleDateString([],{month:'short'})}</small></span><span><strong>{k===dateKey()?'Today':prettyDate(k)}</strong><small>{day.completed.length?`${day.completed.length} choices completed`:'A quiet day'}</small></span><ChevronRight className={expanded?'rotated':''}/></button>{expanded&&<div className="history-edit"><label>Reflection<textarea value={day.note} onChange={e=>setData({...data,days:{...data.days,[k]:{...day,note:e.target.value}}})} placeholder="Anything you want to remember?"/></label><div>{data.habits.filter(h=>h.enabled).map(h=><button key={h.id} className={day.completed.includes(h.id)?'checked':''} onClick={()=>{const completed=day.completed.includes(h.id)?day.completed.filter(x=>x!==h.id):[...day.completed,h.id];setData({...data,days:{...data.days,[k]:{...day,completed}}})}}>{h.emoji} {h.name}<Check size={14}/></button>)}</div></div>}</article>})}</div></div>
}

function SettingsView({data,setData,patch,toast}:{data:AppData;setData:(d:AppData)=>void;patch:(x:Partial<AppData>)=>void;toast:(s:string)=>void}) {
  const fileRef=useRef<HTMLInputElement>(null), [newHabit,setNewHabit]=useState('')
  const download=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([exportData(data)],{type:'application/json'}));a.download=`kindly-backup-${dateKey()}.json`;a.click();URL.revokeObjectURL(a.href);toast('Backup downloaded')}
  const upload=async(e:React.ChangeEvent<HTMLInputElement>)=>{const file=e.target.files?.[0];if(!file)return;try{setData(importData(await file.text()));toast('Backup restored')}catch(err){toast(err instanceof Error?err.message:'Could not import backup')}e.target.value=''}
  const add=()=>{if(!newHabit.trim())return;patch({habits:[...data.habits,{id:crypto.randomUUID(),name:newHabit.trim(),emoji:'✦',enabled:true}]});setNewHabit('')}
  const clear=()=>{if(confirm('Remove all Kindly data from this device? This cannot be undone.')){store.clear();setData(structuredClone(defaults))}}
  return <div className="page settings-page"><header className="page-title"><p className="eyebrow">Settings</p><h1>Make Kindly yours.</h1></header>
    <section className="section"><h2>Your habits</h2><div className="settings-habits">{data.habits.map(h=><div key={h.id}><button className={`toggle ${h.enabled?'on':''}`} aria-label={`${h.enabled?'Disable':'Enable'} ${h.name}`} onClick={()=>patch({habits:data.habits.map(x=>x.id===h.id?{...x,enabled:!x.enabled}:x)})}><span/></button><input value={h.name} onChange={e=>patch({habits:data.habits.map(x=>x.id===h.id?{...x,name:e.target.value}:x)})}/><input className="time" type="time" value={h.reminder||''} onChange={e=>patch({habits:data.habits.map(x=>x.id===h.id?{...x,reminder:e.target.value}:x)})}/><button aria-label={`Delete ${h.name}`} onClick={()=>patch({habits:data.habits.filter(x=>x.id!==h.id)})}><Trash2 size={17}/></button></div>)}</div><div className="add-habit"><input value={newHabit} onChange={e=>setNewHabit(e.target.value)} onKeyDown={e=>e.key==='Enter'&&add()} placeholder="Add another habit"/><button onClick={add}><Plus size={18}/> Add</button></div><p className="hint">Reminders appear when you open the app; background notifications aren’t enabled yet.</p></section>
    <section className="section preference-list"><h2>Preferences</h2><label><span>Weight tracking<small>Optional weekly check-ins</small></span><button className={`toggle ${data.weightEnabled?'on':''}`} onClick={()=>patch({weightEnabled:!data.weightEnabled})}><span/></button></label><label><span>Weight unit</span><select value={data.unit} onChange={e=>patch({unit:e.target.value as 'lb'|'kg'})}><option value="lb">Pounds (lb)</option><option value="kg">Kilograms (kg)</option></select></label></section>
    <section className="section"><h2>Your private data</h2><p>Everything stays in this browser. Export a backup before clearing browser data or changing phones.</p><div className="data-buttons"><button onClick={download}><Download size={18}/>Export backup</button><button onClick={()=>fileRef.current?.click()}><Upload size={18}/>Restore backup</button><input ref={fileRef} hidden type="file" accept="application/json" onChange={upload}/></div><button className="danger" onClick={clear}><Trash2 size={17}/>Clear all data</button></section>
    <p className="disclaimer">Kindly supports general wellness habits and is not medical advice. If weight changes or eating feel concerning, consider speaking with a qualified health professional.</p>
  </div>
}
