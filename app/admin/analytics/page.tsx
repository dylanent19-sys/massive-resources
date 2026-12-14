"use client";

import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {ArrowLeft,BarChart3,MousePointerClick,TrendingUp} from "lucide-react";
import {getSupabase} from "../../../lib/supabase";

type AnalyticsRow={resource_id:string;title:string;category:string;is_affiliate:boolean;total_clicks:number;clicks_today:number;clicks_7d:number;clicks_30d:number};
type ConversionInsight={is_affiliate:boolean;clicks_7d:number;clicks_previous_7d:number;clicks_30d:number};
const number=(value:number)=>Number(value||0).toLocaleString();

export default function AnalyticsPage(){
 const [checking,setChecking]=useState(true);
 const [rows,setRows]=useState<AnalyticsRow[]>([]);
 const [insights,setInsights]=useState<ConversionInsight[]>([]);
 const [insightsMessage,setInsightsMessage]=useState("");
 const [message,setMessage]=useState("");
 const [loading,setLoading]=useState(false);
 useEffect(()=>{
  let alive=true;
  async function load(){
   const db=getSupabase();
   const {data:userData}=await db.auth.getUser();
   if(!alive)return;
   if(!userData.user){setMessage("Please sign in through the administrator page first.");setChecking(false);return}
   const {data:admin,error:adminError}=await db.from("admin_users").select("user_id").eq("user_id",userData.user.id).maybeSingle();
   if(!alive)return;
   if(adminError||!admin){setMessage("This account is not authorised to view analytics.");setChecking(false);return}
   setChecking(false);setLoading(true);
   const [analyticsResult,insightsResult]=await Promise.all([
    db.rpc("get_admin_click_analytics"),
    db.rpc("get_admin_conversion_insights")
   ]);
   if(!alive)return;
   if(analyticsResult.error)setMessage(analyticsResult.error.message);
   else setRows((analyticsResult.data||[]) as AnalyticsRow[]);
   if(insightsResult.error)setInsightsMessage("Trend insights are not available yet. Apply the conversion insights SQL setup to enable them.");
   else setInsights((insightsResult.data||[]) as ConversionInsight[]);
   setLoading(false);
  }
  void load();
  return()=>{alive=false};
 },[]);
 const totals=useMemo(()=>rows.reduce((sum,row)=>({all:sum.all+Number(row.total_clicks||0),today:sum.today+Number(row.clicks_today||0),week:sum.week+Number(row.clicks_7d||0),month:sum.month+Number(row.clicks_30d||0),affiliate:sum.affiliate+(row.is_affiliate?Number(row.total_clicks||0):0)}),{all:0,today:0,week:0,month:0,affiliate:0}),[rows]);
 const categories=useMemo(()=>{
  const grouped:Record<string,number>={};
  rows.forEach(row=>{grouped[row.category]=(grouped[row.category]||0)+Number(row.total_clicks||0)});
  return Object.entries(grouped).sort((a,b)=>b[1]-a[1]);
 },[rows]);
 const trend=useMemo(()=>insights.reduce((sum,row)=>({current:sum.current+Number(row.clicks_7d||0),previous:sum.previous+Number(row.clicks_previous_7d||0)}),{current:0,previous:0}),[insights]);
 const trendChange=trend.previous===0?(trend.current>0?null:0):((trend.current-trend.previous)/trend.previous)*100;
 if(checking)return <main className="admin-shell">Checking administrator access…</main>;
 if(message&&!rows.length)return <main className="admin-shell"><section className="analytics-access"><BarChart3 size={30}/><h1>Analytics unavailable</h1><p>{message}</p><Link className="admin-secondary" href="/admin"><ArrowLeft size={15}/> Back to admin</Link></section></main>;
 return <main className="admin-shell analytics-shell">
  <div className="admin-top"><div><div className="section-kicker">MASSIVE RESOURCES</div><h1>Affiliate performance</h1><p>Outbound clicks recorded by your resource directory.</p></div><div className="analytics-header-actions"><Link className="admin-secondary" href="/admin"><ArrowLeft size={15}/> Admin dashboard</Link><button className="admin-secondary" onClick={()=>window.location.reload()}>Refresh</button></div></div>
  {message&&<p className="admin-message">{message}</p>}
  {loading?<p>Loading click analytics…</p>:<>
   <div className="analytics-stat-grid">
    <article className="analytics-stat"><span>All-time outbound clicks</span><strong>{number(totals.all)}</strong><small><MousePointerClick size={13}/> Total tracked visits</small></article>
    <article className="analytics-stat"><span>Today</span><strong>{number(totals.today)}</strong><small>Since midnight (database time)</small></article>
    <article className="analytics-stat"><span>Last 7 days</span><strong>{number(totals.week)}</strong><small><TrendingUp size={13}/> Recent activity</small></article>
    <article className="analytics-stat"><span>Last 30 days</span><strong>{number(totals.month)}</strong><small>Monthly activity</small></article>
    <article className="analytics-stat"><span>Affiliate resource clicks</span><strong>{number(totals.affiliate)}</strong><small>Clicks on listings marked affiliate</small></article>
   </div>
   <section className="analytics-panel"><div className="analytics-panel-heading"><div><div className="section-kicker">CONVERSION INSIGHTS</div><h2>Affiliate vs standard resources</h2></div></div>
    {insightsMessage?<p className="analytics-empty">{insightsMessage}</p>:<div className="analytics-table-wrap"><table className="analytics-table"><thead><tr><th>Resource type</th><th>Last 7 days</th><th>Previous 7 days</th><th>Last 30 days</th></tr></thead><tbody>{insights.map(row=><tr key={String(row.is_affiliate)}><td><strong>{row.is_affiliate?"Affiliate":"Standard"}</strong></td><td>{number(Number(row.clicks_7d))}</td><td>{number(Number(row.clicks_previous_7d))}</td><td>{number(Number(row.clicks_30d))}</td></tr>)}</tbody></table></div>}
   </section>
   <section className="analytics-panel"><div className="analytics-panel-heading"><div><div className="section-kicker">PERFORMANCE TREND</div><h2>Last 7 days vs previous 7 days</h2></div></div>
    {insightsMessage?<p className="analytics-empty">Trend comparison will appear after the SQL setup is complete.</p>:<div className="analytics-stat-grid" style={{margin:"0",gridTemplateColumns:"repeat(2,minmax(0,1fr))"}}><article className="analytics-stat"><span>Current 7 days</span><strong>{number(trend.current)}</strong></article><article className="analytics-stat"><span>Change vs previous 7 days</span><strong>{trendChange===null?"New activity":`${trendChange>0?"+":""}${trendChange.toFixed(1)}%`}</strong><small>{number(trend.previous)} clicks in the previous period</small></article></div>}
   </section>
   <section className="analytics-panel"><div className="analytics-panel-heading"><div><div className="section-kicker">TOP PERFORMERS</div><h2>Resource performance</h2></div><span>{rows.length} resources</span></div>
    {rows.length?<div className="analytics-table-wrap"><table className="analytics-table"><thead><tr><th>Resource</th><th>Type</th><th>All time</th><th>Today</th><th>7 days</th><th>30 days</th></tr></thead><tbody>{[...rows].sort((a,b)=>Number(b.total_clicks)-Number(a.total_clicks)).slice(0,20).map(row=><tr key={row.resource_id}><td><strong>{row.title}</strong><small>{row.category}</small></td><td>{row.is_affiliate?"Affiliate":"Standard"}</td><td>{number(row.total_clicks)}</td><td>{number(row.clicks_today)}</td><td>{number(row.clicks_7d)}</td><td>{number(row.clicks_30d)}</td></tr>)}</tbody></table></div>:<p className="analytics-empty">No tracked clicks yet. Clicks will appear here as visitors use resource links.</p>}
   </section>
   <section className="analytics-panel"><div className="analytics-panel-heading"><div><div className="section-kicker">CATEGORY INSIGHTS</div><h2>Clicks by category</h2></div></div>
    {categories.length?<div className="analytics-category-list">{categories.map(([category,count])=><div className="analytics-category-row" key={category}><span>{category}</span><div className="analytics-category-track"><i style={{width:`${totals.all?Math.max(2,count/totals.all*100):0}%`}}/></div><strong>{number(count)}</strong></div>)}</div>:<p className="analytics-empty">Category statistics will appear when clicks are recorded.</p>}
   </section>
  </>}
  <p className="analytics-note">These insights measure outbound clicks recorded by MASSIVE RESOURCES, not sales or commissions. Click-through rate requires resource page-view tracking, which is not yet enabled. Confirm sales and commissions in each affiliate network.</p>
 </main>;
}
