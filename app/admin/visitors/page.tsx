"use client";

import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {ArrowLeft,Eye,Users,CalendarDays,Globe,RefreshCw} from "lucide-react";
import {getSupabase} from "../../../lib/supabase";

type Summary={total_visitors:number;total_page_views:number;visitors_today:number;visitors_7d:number;visitors_30d:number;page_views_today:number;page_views_7d:number;page_views_30d:number};
type Trend={day:string;visitors:number;page_views:number};
type PageStat={path:string;page_views:number;unique_visitors:number};
type SourceStat={source:string;page_views:number;unique_visitors:number};
type Retention={new_visitors_30d:number;returning_visitors_30d:number};
const n=(v:number)=>Number(v||0).toLocaleString();
const dateLabel=(v:string)=>new Date(v+"T12:00:00").toLocaleDateString(undefined,{month:"short",day:"numeric"});

export default function VisitorAnalyticsPage(){
 const [checking,setChecking]=useState(true),[loading,setLoading]=useState(false),[message,setMessage]=useState("");
 const [summary,setSummary]=useState<Summary|null>(null),[trends,setTrends]=useState<Trend[]>([]),[pages,setPages]=useState<PageStat[]>([]),[sources,setSources]=useState<SourceStat[]>([]),[retention,setRetention]=useState<Retention|null>(null);
 async function load(){
  setLoading(true);setMessage("");
  const db=getSupabase();
  const results=await Promise.all([
   db.rpc("get_admin_visitor_analytics"),
   db.rpc("get_admin_visitor_daily_trends"),
   db.rpc("get_admin_visitor_page_stats"),
   db.rpc("get_admin_visitor_source_stats"),
   db.rpc("get_admin_visitor_retention_stats")
  ]);
  const failed=results.find(r=>r.error);
  if(failed){setMessage(failed.error?.message||"Some visitor analytics could not be loaded.");setLoading(false);return}
  setSummary(((results[0].data||[])[0]||null) as Summary|null);
  setTrends((results[1].data||[]) as Trend[]);
  setPages((results[2].data||[]) as PageStat[]);
  setSources((results[3].data||[]) as SourceStat[]);
  setRetention(((results[4].data||[])[0]||null) as Retention|null);
  setLoading(false);
 }
 useEffect(()=>{
  let alive=true;
  async function verify(){
   const db=getSupabase();const {data}=await db.auth.getUser();
   if(!alive)return;
   if(!data.user){setMessage("Please sign in through the administrator page first.");setChecking(false);return}
   const {data:admin,error}=await db.from("admin_users").select("user_id").eq("user_id",data.user.id).maybeSingle();
   if(!alive)return;
   if(error||!admin){setMessage("This account is not authorised to view visitor analytics.");setChecking(false);return}
   setChecking(false);await load();
  }
  void verify();return()=>{alive=false};
 },[]);
 const maxViews=Math.max(1,...trends.map(x=>Number(x.page_views||0)));
 const chartPoints=useMemo(()=>trends.map((x,i)=>({x:12+(i/Math.max(1,trends.length-1))*576,y:150-(Number(x.page_views||0)/maxViews)*126})),[trends,maxViews]);
 const line=chartPoints.map(p=>p.x+","+p.y).join(" ");
 if(checking)return <main className="admin-shell">Checking administrator access…</main>;
 if(message&&!summary)return <main className="admin-shell"><section className="analytics-access"><Eye size={30}/><h1>Visitor analytics unavailable</h1><p>{message}</p><Link className="admin-secondary" href="/admin"><ArrowLeft size={15}/> Back to admin</Link></section></main>;
 return <main className="admin-shell analytics-shell">
  <div className="admin-top"><div><div className="section-kicker">MASSIVE RESOURCES</div><h1>Visitor analytics</h1><p>Understand your audience and how people discover the directory.</p></div><div className="analytics-header-actions"><Link className="admin-secondary" href="/admin"><ArrowLeft size={15}/> Admin dashboard</Link><button className="admin-secondary" onClick={()=>void load()} disabled={loading}><RefreshCw size={14}/> {loading?"Refreshing…":"Refresh"}</button></div></div>
  {message&&<p className="admin-message">{message}</p>}
  {loading&&!summary?<p>Loading visitor analytics…</p>:<>
   <div className="analytics-stat-grid visitor-stat-grid">
    <article className="analytics-stat"><span>Total unique visitors</span><strong>{n(summary?.total_visitors||0)}</strong><small><Users size={13}/> All recorded time</small></article>
    <article className="analytics-stat"><span>Total page views</span><strong>{n(summary?.total_page_views||0)}</strong><small><Eye size={13}/> All recorded time</small></article>
    <article className="analytics-stat"><span>Visitors today</span><strong>{n(summary?.visitors_today||0)}</strong><small>Since midnight · database time</small></article>
    <article className="analytics-stat"><span>Visitors · 7 days</span><strong>{n(summary?.visitors_7d||0)}</strong><small>Rolling 7-day period</small></article>
    <article className="analytics-stat"><span>Visitors · 30 days</span><strong>{n(summary?.visitors_30d||0)}</strong><small>Rolling 30-day period</small></article>
    <article className="analytics-stat"><span>Page views today</span><strong>{n(summary?.page_views_today||0)}</strong><small>Since midnight · database time</small></article>
   </div>
   <section className="analytics-panel"><div className="analytics-panel-heading"><div><div className="section-kicker">AUDIENCE ACTIVITY</div><h2>Daily page views · last 30 days</h2></div><span><CalendarDays size={13}/> 30 days</span></div>
    {trends.length?<div className="visitor-chart-wrap"><svg viewBox="0 0 600 180" role="img" aria-label="Daily page views over the last 30 days"><line x1="12" y1="150" x2="588" y2="150" stroke="rgba(148,174,213,.2)" strokeWidth="1"/><line x1="12" y1="87" x2="588" y2="87" stroke="rgba(148,174,213,.12)" strokeDasharray="4 5"/><polyline points={line} fill="none" stroke="#55c8ef" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>{chartPoints.map((p,i)=><circle key={i} cx={p.x} cy={p.y} r="2.8" fill="#8bdcff"/>)}</svg><div className="visitor-chart-labels"><span>{dateLabel(trends[0].day)}</span><span>{dateLabel(trends[Math.floor((trends.length-1)/2)].day)}</span><span>{dateLabel(trends[trends.length-1].day)}</span></div></div>:<p className="analytics-empty">Daily activity will appear as visitors browse the website.</p>}
   </section>
   <div className="visitor-insight-grid">
    <section className="analytics-panel"><div className="analytics-panel-heading"><div><div className="section-kicker">TOP CONTENT</div><h2>Most viewed pages</h2></div><span>Top 20</span></div>
     {pages.length?<div className="analytics-table-wrap"><table className="analytics-table"><thead><tr><th>Page</th><th>Views</th><th>Visitors</th></tr></thead><tbody>{pages.map(row=><tr key={row.path}><td><strong>{row.path}</strong></td><td>{n(row.page_views)}</td><td>{n(row.unique_visitors)}</td></tr>)}</tbody></table></div>:<p className="analytics-empty">No page data yet.</p>}
    </section>
    <section className="analytics-panel"><div className="analytics-panel-heading"><div><div className="section-kicker">DISCOVERY</div><h2>Traffic sources</h2></div><Globe size={17}/></div>
     {sources.length?<div className="analytics-table-wrap"><table className="analytics-table"><thead><tr><th>Source</th><th>Views</th><th>Visitors</th></tr></thead><tbody>{sources.map(row=><tr key={row.source}><td><strong>{row.source||"Unknown"}</strong></td><td>{n(row.page_views)}</td><td>{n(row.unique_visitors)}</td></tr>)}</tbody></table></div>:<p className="analytics-empty">Traffic source data will appear as visits are recorded.</p>}
    </section>
   </div>
   <section className="analytics-panel"><div className="analytics-panel-heading"><div><div className="section-kicker">AUDIENCE RETENTION</div><h2>New vs returning visitors</h2></div><span>Last 30 days</span></div>
    <div className="analytics-stat-grid visitor-retention-grid"><article className="analytics-stat"><span>New visitors</span><strong>{n(retention?.new_visitors_30d||0)}</strong><small>First recorded visit within 30 days</small></article><article className="analytics-stat"><span>Returning visitors</span><strong>{n(retention?.returning_visitors_30d||0)}</strong><small>First recorded before the last 30 days</small></article></div>
   </section>
  </>}
  <p className="analytics-note">Visitor counts use anonymous browser identifiers. Clearing browser storage or changing devices can cause one person to be counted as a new visitor. Traffic sources are based on the source value recorded by the tracker.</p>
 </main>;
}
