import React, { useEffect, useMemo, useState } from "react";
import { Activity, Bell, CheckCircle2, ChevronDown, CircleHelp, Clock3, Command, LayoutDashboard, LifeBuoy, Menu, MoreHorizontal, Plus, Search, Settings, ShieldCheck, SlidersHorizontal, Ticket, Users, X, Zap } from "lucide-react";

const API = "/api/tickets";
const seed = [
  { _id:"demo1", subject:"Unable to connect to office Wi-Fi", requester:"Aarav Mehta", department:"Operations", category:"Network", priority:"High", status:"Open", createdAt:new Date(Date.now()-1000*60*28).toISOString() },
  { _id:"demo2", subject:"Laptop running very slowly", requester:"Sarah Khan", department:"Finance", category:"Hardware", priority:"Medium", status:"In Progress", createdAt:new Date(Date.now()-1000*60*60*2).toISOString() },
  { _id:"demo3", subject:"Request access to shared drive", requester:"Omar Farooq", department:"Marketing", category:"Access", priority:"Low", status:"Resolved", createdAt:new Date(Date.now()-1000*60*60*5).toISOString() },
  { _id:"demo4", subject:"Email not syncing on mobile", requester:"Maya Thomas", department:"Human Resources", category:"Software", priority:"Urgent", status:"Open", createdAt:new Date(Date.now()-1000*60*60*7).toISOString() },
  { _id:"demo5", subject:"Printer showing offline", requester:"Zain Ali", department:"Operations", category:"Hardware", priority:"Medium", status:"In Progress", createdAt:new Date(Date.now()-1000*60*60*24).toISOString() }
];
const initials = name => (name || "U").split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase();
const dateLabel = date => new Intl.DateTimeFormat("en",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}).format(new Date(date));
function App(){
  const [tickets,setTickets]=useState(seed), [live,setLive]=useState(false), [query,setQuery]=useState(""), [filter,setFilter]=useState("All tickets"), [showModal,setShowModal]=useState(false), [selected,setSelected]=useState(null), [notice,setNotice]=useState("");
  const [form,setForm]=useState({subject:"",requester:"",department:"Operations",category:"Network",priority:"Medium",description:""});
  async function load(){
    try { const r=await fetch(API); if(!r.ok) throw new Error(); const data=await r.json(); setTickets(data); setLive(true); }
    catch { setLive(false); }
  }
  useEffect(()=>{load(); const t=setInterval(load,15000); return ()=>clearInterval(t);},[]);
  const filtered=useMemo(()=>tickets.filter(t=>{
    const matches=[t.subject,t.requester,t.department,t.category].join(" ").toLowerCase().includes(query.toLowerCase());
    return matches && (filter==="All tickets" || t.status===filter);
  }),[tickets,query,filter]);
  const counts={all:tickets.length,open:tickets.filter(t=>t.status==="Open").length,progress:tickets.filter(t=>t.status==="In Progress").length,resolved:tickets.filter(t=>t.status==="Resolved").length};
  function flash(message){setNotice(message);setTimeout(()=>setNotice(""),2800);}
  async function createTicket(e){
    e.preventDefault();
    const payload={...form,status:"Open"};
    try{
      const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      if(!r.ok) throw new Error();
      const item=await r.json(); setTickets(v=>[item,...v]); setLive(true); flash("Ticket created successfully.");
    }catch{const item={...payload,_id:"local"+Date.now(),createdAt:new Date().toISOString()};setTickets(v=>[item,...v]);flash("Preview mode: start the API to save tickets.");}
    setShowModal(false);setForm({subject:"",requester:"",department:"Operations",category:"Network",priority:"Medium",description:""});
  }
  async function changeStatus(ticket,status){
    try{const r=await fetch(`${API}/${ticket._id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status})});if(!r.ok)throw new Error();const updated=await r.json();setTickets(v=>v.map(t=>t._id===ticket._id?updated:t));}
    catch{setTickets(v=>v.map(t=>t._id===ticket._id?{...t,status}:t));}
    setSelected(null);flash("Ticket status updated.");
  }
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><LifeBuoy size={21}/></div><span>support<span className="brand-light">desk</span></span></div>
      <div className="workspace"><div className="workspace-icon">N</div><div><b>Northstar Studio</b><small>IT workspace</small></div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>
        <a className="nav-item active"><LayoutDashboard size={18}/> Overview</a>
        <a className="nav-item"><Ticket size={18}/> Tickets <span className="nav-count">{counts.open}</span></a>
        <a className="nav-item"><Users size={18}/> Customers</a>
        <a className="nav-item"><Activity size={18}/> Reports</a>
      </nav>
      <div className="nav-label tools-label">PREFERENCES</div>
      <nav><a className="nav-item"><Settings size={18}/> Settings</a><a className="nav-item"><CircleHelp size={18}/> Help center</a></nav>
      <div className="sidebar-bottom"><div className="upgrade-card"><div className="upgrade-icon"><Zap size={16}/></div><b>Make support faster</b><p>Keep every request moving with a clear view of your team's work.</p><button onClick={()=>flash("You're all set — keep up the great work!")}>Explore workspace <span>→</span></button></div><div className="profile"><div className="avatar avatar-purple">BR</div><div><b>Barik Ratherr</b><small>Administrator</small></div><MoreHorizontal size={18}/></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="crumb"><span>Workspace</span><b>/</b><strong>Overview</strong></div><div className="top-actions"><div className="system-status"><span className={live?"dot green":"dot amber"}></span>{live?"API connected":"Preview data"}</div><button className="icon-button" aria-label="Notifications"><Bell size={18}/><i></i></button><div className="avatar avatar-purple small-avatar">BR</div></div></header>
      <div className="content">
        <section className="welcome-row"><div><div className="eyebrow">TUESDAY, DECEMBER 2, 2026</div><h1>Good afternoon, Barik <span>✦</span></h1><p>Here's what's happening with your support team today.</p></div><button className="primary-btn" onClick={()=>setShowModal(true)}><Plus size={18}/> Create ticket</button></section>
        <section className="stats-grid">
          <Stat title="Total tickets" value={counts.all} sub="Across all requests" icon={<Ticket/>} tone="violet" trend="All time"/>
          <Stat title="Open tickets" value={counts.open} sub="Needs attention" icon={<Clock3/>} tone="orange" trend="Active queue"/>
          <Stat title="In progress" value={counts.progress} sub="Being worked on" icon={<Activity/>} tone="blue" trend="In progress"/>
          <Stat title="Resolved" value={counts.resolved} sub="Successfully closed" icon={<CheckCircle2/>} tone="green" trend="Completed"/>
        </section>
        <section className="panel">
          <div className="panel-heading"><div><h2>Recent tickets</h2><p>Track and manage your team's support requests.</p></div><button className="secondary-btn" onClick={()=>flash("You're viewing the latest tickets.")}><SlidersHorizontal size={16}/> View report</button></div>
          <div className="toolbar"><div className="tabs">{["All tickets","Open","In Progress","Resolved"].map(x=><button key={x} className={filter===x?"tab active-tab":"tab"} onClick={()=>setFilter(x)}>{x}{x==="All tickets"&&<span>{counts.all}</span>}</button>)}</div><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tickets..."/><kbd>⌘ K</kbd></div></div>
          <div className="table-wrap"><table><thead><tr><th><input type="checkbox" aria-label="Select all"/></th><th>SUBJECT</th><th>REQUESTER</th><th>PRIORITY</th><th>STATUS</th><th>CREATED</th><th></th></tr></thead><tbody>
            {filtered.map(t=><tr key={t._id}><td><input type="checkbox" aria-label={`Select ${t.subject}`}/></td><td><button className="ticket-subject" onClick={()=>setSelected(t)}>{t.subject}</button><small className="category">{t.category} · {t.department}</small></td><td><div className="requester"><div className="avatar avatar-soft">{initials(t.requester)}</div><span>{t.requester}</span></div></td><td><span className={`priority p-${t.priority.toLowerCase().replace(" ","-")}`}><i/>{t.priority}</span></td><td><button className={`status s-${t.status.toLowerCase().replace(" ","-")}`} onClick={()=>setSelected(t)}>{t.status}<ChevronDown size={13}/></button></td><td className="date-cell">{dateLabel(t.createdAt)}</td><td><button className="more-btn" onClick={()=>setSelected(t)}><MoreHorizontal size={18}/></button></td></tr>)}
            {filtered.length===0&&<tr><td colSpan="7" className="empty">No tickets match your search.</td></tr>}
          </tbody></table></div>
          <div className="table-footer"><span>Showing <b>{filtered.length}</b> of <b>{tickets.length}</b> tickets</span><div className="pagination"><button disabled>← Previous</button><button className="page-current">1</button><button disabled>Next →</button></div></div>
        </section>
        <footer><span>© 2026 SupportDesk. Built for better support.</span><span><ShieldCheck size={14}/> All systems operational</span></footer>
      </div>
    </main>
    {showModal&&<div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&setShowModal(false)}><form className="modal" onSubmit={createTicket}><div className="modal-head"><div><span className="eyebrow">NEW REQUEST</span><h2>Create a ticket</h2><p>Tell us what needs attention and we'll take it from here.</p></div><button type="button" className="close-btn" onClick={()=>setShowModal(false)}><X/></button></div><label>Subject<input required value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} placeholder="e.g. Laptop won't connect to Wi-Fi"/></label><label>Requester name<input required value={form.requester} onChange={e=>setForm({...form,requester:e.target.value})} placeholder="Full name"/></label><div className="form-grid"><label>Department<select value={form.department} onChange={e=>setForm({...form,department:e.target.value})}>{["Operations","Finance","Marketing","Human Resources","IT"].map(x=><option>{x}</option>)}</select></label><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{["Network","Hardware","Software","Access","Other"].map(x=><option>{x}</option>)}</select></label></div><label>Priority<select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>{["Low","Medium","High","Urgent"].map(x=><option>{x}</option>)}</select></label><label>Description<textarea rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Add details that will help the support team..."/></label><div className="modal-actions"><button type="button" className="secondary-btn" onClick={()=>setShowModal(false)}>Cancel</button><button className="primary-btn" type="submit"><Plus size={17}/> Create ticket</button></div></form></div>}
    {selected&&<div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&setSelected(null)}><div className="modal detail-modal"><div className="modal-head"><div><span className="eyebrow">TICKET DETAILS</span><h2>{selected.subject}</h2><p>Submitted by {selected.requester} · {selected.department}</p></div><button className="close-btn" onClick={()=>setSelected(null)}><X/></button></div><div className="detail-meta"><span className={`priority p-${selected.priority.toLowerCase()}`}><i/>{selected.priority} priority</span><span className="category">{selected.category}</span></div><p className="description">{selected.description||"No additional description provided."}</p><label>Update status<select value={selected.status} onChange={e=>changeStatus(selected,e.target.value)}>{["Open","In Progress","Resolved"].map(x=><option>{x}</option>)}</select></label><div className="modal-actions"><button className="secondary-btn" onClick={()=>setSelected(null)}>Close</button></div></div></div>}
    {notice&&<div className="toast"><CheckCircle2 size={17}/>{notice}</div>}
  </div>
}
function Stat({title,value,sub,icon,tone,trend}){return <div className="stat-card"><div className="stat-top"><span>{title}</span><div className={`stat-icon ${tone}`}>{icon}</div></div><div className="stat-value">{value}</div><div className="stat-bottom"><span>{sub}</span><span className="trend">{trend}</span></div></div>}
export default App;