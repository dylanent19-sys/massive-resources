"use client";

import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {ArrowLeft,Eye,Users,CalendarDays,Globe,RefreshCw,Activity,MapPin} from "lucide-react";
import {getSupabase} from "../../../lib/supabase";

type Summary={total_visitors:number;total_page_views:number};
type Trend={day:string;visitors:number;page_views:number};
type PageStat={path:string;page_views:number;unique_visitors:number};
type SourceStat={source:string;page_views:number;unique_visitors:number};
type RegionStat={country:string;region:string;page_views:number;unique_visitors:number};
type Retention={new_visitors:number;returning_visitors:number};
type RecentVisit={viewed_at:string;path:string;country:string|null;region:string|null;source:string};
type DashboardData={summary:Summary;trends:Trend[];pages:PageStat[];sources:SourceStat[];regions:RegionStat[];retention:Retention};
const n=(v:number)=>Number(v||0).toLocaleString();
const dateLabel=(v:string)=>new Date(v+"T12:00:00").toLocaleDateString(undefined,{month:"short",day:"numeric"});
const ranges=[{days:1,label:"Today"},{days:7,label:"7 days"},{days:30,label:"30 days"},{days:90,label:"90 days"}];

export default function VisitorAnalyticsPage(){
 const [checking,setChecking]=useState(true),[loading,setLoading]=useState(false),[message,setMessage]=useState("");
 const [range,setRange]=useState(30);
 const [data,setData]=useState<DashboardData|null>(null);
 const [recentVisits,setRecentVisits]=useState<RecentVisit[]>([]);
 const [activityError,setActivityError]=useState("");
 const [onlineCount,setOnlineCount]=useState(0);

 async function loadActivity(){
  const db=getSupabase();
  const {data:result,error}=await db.rpc("get_admin_recent_visitor_activity");
  if(error){setActivityError(error.message||"Live activity could not be loaded.");return}
  setRecentVisits((result||[]) as RecentVisit[]);
  setActivityError("");
 }

 async function loadOnlineCount(){
  const {data:result,error}=await getSupabase().rpc("get_live_visitor_count");
  if(error){console.error("Live visitor count failed:",error.message);return}
  setOnlineCount(Number(result||0));
 }

 async function load(days:number=range){
  setLoading(true);setMessage("");
  const db=getSupabase();
  const {data:result,error}=await db.rpc("get_admin_visitor_range_dashboard",{p_days:days});
  if(error){setMessage(error.message||"Visitor analytics could not be loaded.");setLoading(false);return}
  if(!result){setMessage("No visitor analytics data was returned.");setLoading(false);return}
  setData(result as DashboardData);
  setLoading(false);
 }

 useEffect(()=>{
  let alive=true;
  async function verify(){
   const db=getSupabase();const {data:authData}=await db.auth.getUser();
   if(!alive)return;
   if(!authData.user){setMessage("Please sign in through the administrator page first.");setChecking(false);return}
   const {data:admin,error}=await db.from("admin_users").select("user_id").eq("user_id",authData.user.id).maybeSingle();
   if(!alive)return;
   if(error||!admin){setMessage("This account is not authorised to view visitor analytics.");setChecking(false);return}
   setChecking(false);await load(30);await loadActivity();await loadOnlineCount();
  }
  void verify();return()=>{alive=false};
 },[]);

 useEffect(()=>{const interval=window.setInterval(()=>void loadOnlineCount(),15000);return()=>window.clearInterval(interval)},[]);

 const trends=data?.trends||[];
 const maxViews=Math.max(1,...trends.map(x=>Number(x.page_views||0)));
 const chartPoints=useMemo(()=>trends.map((x,i)=>({x:12+(i/Math.max(1,trends.length-1))*576,y:150-(Number(x.page_views||0)/maxViews)*126})),[trends,maxViews]);
 const line=chartPoints.map(p=>p.x+","+p.y).join(" ");
 if(checking)return <main className="admin-shell">Checking administrator access…</main>;
 if(message&&!data)return <main className="admin-shell"><section className="analytics-access"><Eye size={30}/><h1>Visitor analytics unavailable</h1><p>{message}</p><Link className="admin-secondary" href="/admin"><ArrowLeft size={15}/> Back to admin</Link></section></main>;

 return <main className="admin-shell analytics-shell">
  <div className="admin-top"><div><div className="section-kicker">MASSIVE RESOURCES</div><h1>Visitor analytics</h1><p>Understand your audience and how people discover the directory.</p></div><div className="analytics-header-actions"><Link className="admin-secondary" href="/admin"><ArrowLeft size={15}/> Admin dashboard</Link><button className="admin-secondary" onClick={()=>void load()} disabled={loading}><RefreshCw size={14}/> {loading?"Refreshing…":"Refresh"}</button></div></div>
  <section className="analytics-panel visitor-range-panel"><div><div className="section-kicker">DATE RANGE</div><h2>Analytics period</h2></div><div className="visitor-range-buttons">{ranges.map(item=><button key={item.days} type="button" className={range===item.days?"visitor-range-button active":"visitor-range-button"} onClick={()=>{setRange(item.days);void load(item.days)}} disabled={loading}>{item.label}</button>)}</div></section>
  {message&&<p className="admin-message">{message}</p>}
  <section className="analytics-panel online-visitors-panel"><div><div className="section-kicker">LIVE AUDIENCE</div><h2>Currently online</h2><p>Visitors active in the last two minutes.</p></div><div className="online-visitors-number"><span className="online-count-dot"/>{onlineCount.toLocaleString()} <small>online</small></div></section>
  <section className="analytics-panel live-activity-panel">
   <div className="analytics-panel-heading">
    <div><div className="section-kicker"><Activity size={13}/> LIVE MONITOR</div><h2>Recent visitor activity</h2></div>
    <div className="live-activity-status"><span className="live-activity-dot"/> Auto-refreshes every 30 seconds</div>
   </div>
   {activityError?<p className="analytics-empty">{activityError}</p>:recentVisits.length?
    <div className="analytics-table-wrap"><table className="analytics-table live-activity-table"><thead><tr><th>Visit time</th><th>Page visited</th><th>Location</th><th>Source</th></tr></thead><tbody>
     {recentVisits.map((visit,i)=><tr key={visit.viewed_at+"-"+visit.path+"-"+i}>
      <td><time dateTime={visit.viewed_at}>{new Date(visit.viewed_at).toLocaleString(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}</time></td>
      <td><strong>{visit.path}</strong></td>
      <td><span className="live-activity-location"><MapPin size={12}/>{[visit.region,visit.country].filter(Boolean).join(", ")||"Unknown"}</span></td>
      <td>{visit.source||"Direct"}</td>
     </tr>)}
    </tbody></table></div>:<p className="analytics-empty">Recent visits will appear here as people browse the website.</p>}
   <p className="analytics-note">Shows the latest 30 page visits. Location is approximate. Refresh the page to update immediately.</p>
  </section>

  {loading&&!data?<p>Loading visitor analytics…</p>:data&&<>
   <div className="analytics-stat-grid visitor-stat-grid">
    <article className="analytics-stat"><span>Unique visitors</span><strong>{n(data.summary?.total_visitors||0)}</strong><small><Users size={13}/> Selected period</small></article>
    <article className="analytics-stat"><span>Page views</span><strong>{n(data.summary?.total_page_views||0)}</strong><small><Eye size={13}/> Selected period</small></article>
    <article className="analytics-stat"><span>Countries / regions</span><strong>{n(data.regions?.filter(r=>r.country!=="Unknown").length||0)}</strong><small><Globe size={13}/> Recorded combinations</small></article>
   </div>
   <section className="analytics-panel"><div className="analytics-panel-heading"><div><div className="section-kicker">AUDIENCE ACTIVITY</div><h2>Daily page views</h2></div><span><CalendarDays size={13}/> {ranges.find(x=>x.days===range)?.label}</span></div>
    {trends.length?<div className="visitor-chart-wrap"><svg viewBox="0 0 600 180" role="img" aria-label="Daily page views for selected date range"><line x1="12" y1="150" x2="588" y2="150" stroke="rgba(148,174,213,.2)" strokeWidth="1"/><line x1="12" y1="87" x2="588" y2="87" stroke="rgba(148,174,213,.12)" strokeDasharray="4 5"/><polyline points={line} fill="none" stroke="#55c8ef" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>{chartPoints.map((p,i)=><circle key={i} cx={p.x} cy={p.y} r="2.8" fill="#8bdcff"/>)}</svg><div className="visitor-chart-labels"><span>{dateLabel(trends[0].day)}</span><span>{dateLabel(trends[Math.floor((trends.length-1)/2)].day)}</span><span>{dateLabel(trends[trends.length-1].day)}</span></div></div>:<p className="analytics-empty">Daily activity will appear as visitors browse the website.</p>}
   </section>
   <section className="analytics-panel"><div className="analytics-panel-heading"><div><div className="section-kicker">GEOGRAPHIC REACH</div><h2>Visitors by country and region</h2></div><Globe size={17}/></div>
    {data.regions?.length?<div className="analytics-table-wrap"><table className="analytics-table"><thead><tr><th>Country</th><th>State / region</th><th>Visitors</th><th>Page views</th></tr></thead><tbody>{data.regions.map((row,i)=><tr key={row.country+"-"+row.region+"-"+i}><td><strong>{row.country}</strong></td><td>{row.region}</td><td>{n(row.unique_visitors)}</td><td>{n(row.page_views)}</td></tr>)}</tbody></table></div>:<p className="analytics-empty">Regional data will appear as new visits are recorded.</p>}
    <p className="analytics-note">Location is approximate and depends on the visitor's network. Older visits recorded before regional tracking may appear as Unknown.</p>
   </section>
   <div className="visitor-insight-grid">
    <section className="analytics-panel"><div className="analytics-panel-heading"><div><div className="section-kicker">TOP CONTENT</div><h2>Most viewed pages</h2></div><span>Top 20</span></div>
     {data.pages?.length?<div className="analytics-table-wrap"><table className="analytics-table"><thead><tr><th>Page</th><th>Views</th><th>Visitors</th></tr></thead><tbody>{data.pages.map(row=><tr key={row.path}><td><strong>{row.path}</strong></td><td>{n(row.page_views)}</td><td>{n(row.unique_visitors)}</td></tr>)}</tbody></table></div>:<p className="analytics-empty">No page data yet.</p>}
    </section>
    <section className="analytics-panel"><div className="analytics-panel-heading"><div><div className="section-kicker">DISCOVERY</div><h2>Traffic sources</h2></div><Globe size={17}/></div>
     {data.sources?.length?<div className="analytics-table-wrap"><table className="analytics-table"><thead><tr><th>Source</th><th>Views</th><th>Visitors</th></tr></thead><tbody>{data.sources.map(row=><tr key={row.source}><td><strong>{row.source||"Unknown"}</strong></td><td>{n(row.page_views)}</td><td>{n(row.unique_visitors)}</td></tr>)}</tbody></table></div>:<p className="analytics-empty">Traffic source data will appear as visits are recorded.</p>}
    </section>
   </div>
   <section className="analytics-panel"><div className="analytics-panel-heading"><div><div className="section-kicker">AUDIENCE RETENTION</div><h2>New vs returning visitors</h2></div><span>Selected period</span></div>
    <div className="analytics-stat-grid visitor-retention-grid"><article className="analytics-stat"><span>New visitors</span><strong>{n(data.retention?.new_visitors||0)}</strong><small>First recorded visit during this period</small></article><article className="analytics-stat"><span>Returning visitors</span><strong>{n(data.retention?.returning_visitors||0)}</strong><small>First recorded before this period</small></article></div>
   </section>
  </>}
  <p className="analytics-note">Visitor counts use anonymous browser identifiers. Clearing browser storage or changing devices can cause one person to be counted as a new visitor. Traffic sources are based on the source value recorded by the tracker.</p>
 </main>;
}
