"use client";
import { useState, useEffect, useRef } from "react";

function useInView(ref,t=0.12){const[v,setV]=useState(false);useEffect(()=>{if(!ref.current)return;const o=new IntersectionObserver(([e])=>{if(e.isIntersecting)setV(true)},{threshold:t});o.observe(ref.current);return()=>o.disconnect()},[ref,t]);return v}
function R({children,d=0}){const r=useRef(null);const v=useInView(r);return<div ref={r} style={{opacity:v?1:0,transform:v?"translateY(0)":"translateY(40px)",transition:`all 0.9s cubic-bezier(0.16,1,0.3,1) ${d}s`}}>{children}</div>}

const P={bg:"#FAF8F5",card:"#FFFFFF",copper:"#B45309",copperLight:"#FEF3C7",copperMid:"#D97706",slate:"#1E3A5F",slateMid:"#334155",blue:"#2563EB",blueLight:"#EFF6FF",green:"#059669",greenLight:"#ECFDF5",red:"#DC2626",redLight:"#FEF2F2",text:"#1E293B",textMid:"#64748B",textLight:"#94A3B8",shadow:"0 2px 16px rgba(30,58,95,0.06)",shadowLg:"0 8px 32px rgba(30,58,95,0.08)"};

const jurisdictions=[{level:"Federal",icon:"🏛️",laws:"2,340",bg:"linear-gradient(135deg,#1E3A5F,#2D4A6E)"},{level:"Georgia",icon:"🍑",laws:"856",bg:"linear-gradient(135deg,#B45309,#D97706)"},{level:"Fulton County",icon:"📋",laws:"234",bg:"linear-gradient(135deg,#059669,#34D399)"},{level:"Atlanta",icon:"🏙️",laws:"412",bg:"linear-gradient(135deg,#2563EB,#60A5FA)"}];

const topics=[{name:"Labor & Employment",count:342,hot:true},{name:"Zoning",count:189},{name:"Licensing",count:267},{name:"Health & Safety",count:198,hot:true},{name:"Tax Code",count:445},{name:"Food Service",count:134}];

const updates=[{type:"amendment",title:"Atlanta Minimum Wage Ordinance — Amendment",jurisdiction:"City of Atlanta",date:"Mar 11",color:P.copper,bg:P.copperLight},{type:"new",title:"Georgia Data Privacy Act — Enacted",jurisdiction:"State of Georgia",date:"Mar 8",color:P.blue,bg:P.blueLight},{type:"repeal",title:"Food Truck Permit Cap — Repealed",jurisdiction:"Fulton County",date:"Mar 5",color:P.green,bg:P.greenLight}];

export default function RuleRadar(){
  const[tab,setTab]=useState("home");const[ready,setReady]=useState(false);
  useEffect(()=>{setTimeout(()=>setReady(true),150)},[]);

  return(
    <div style={{background:P.bg,color:P.text,minHeight:"100vh",fontFamily:"'DM Sans', sans-serif"}}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=Cormorant+Garamond:wght@400;500;600;700&display=swap" rel="stylesheet"/>

      <nav style={{position:"sticky",top:0,zIndex:100,padding:"14px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",backdropFilter:"blur(20px)",background:"rgba(250,248,245,0.88)",borderBottom:"1px solid rgba(30,58,95,0.06)"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:36,height:36,borderRadius:10,background:"linear-gradient(135deg,#1E3A5F,#2D4A6E)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,boxShadow:"0 4px 12px rgba(30,58,95,0.2)"}}>⚖️</div>
          <span style={{fontSize:14,fontWeight:800,color:P.slate}}>RULE RADAR</span>
        </div>
        <div style={{display:"flex",gap:8}}>
          <div style={{width:36,height:36,borderRadius:10,background:"#F1F0ED",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>🔔</div>
          <div style={{width:36,height:36,borderRadius:10,background:"linear-gradient(135deg,#B4530920,#D9770620)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,color:P.copper}}>DD</div>
        </div>
      </nav>

      <div style={{maxWidth:480,margin:"0 auto",padding:"0 20px 120px"}}>

        {/* HERO */}
        <div style={{paddingTop:24,opacity:ready?1:0,transform:ready?"translateY(0)":"translateY(30px)",transition:"all 1s cubic-bezier(0.16,1,0.3,1)"}}>
          <div style={{padding:"28px 24px",borderRadius:28,background:"linear-gradient(135deg,#1E3A5F,#2D4A6E,#3D5A80)",color:"#fff",position:"relative",overflow:"hidden",boxShadow:"0 12px 40px rgba(30,58,95,0.25)",marginBottom:24}}>
            <div style={{position:"absolute",top:-40,right:-40,width:140,height:140,borderRadius:"50%",background:"rgba(255,255,255,0.08)"}}/>
            <div style={{fontSize:10,fontWeight:700,letterSpacing:"0.16em",opacity:0.85,marginBottom:10}}>LEGAL INTELLIGENCE PLATFORM</div>
            <h1 style={{fontFamily:"'Cormorant Garamond', serif",fontSize:"clamp(28px,7.5vw,42px)",fontWeight:600,lineHeight:1.1,marginBottom:10}}>Know the law.<br/>Track the change.</h1>
            <p style={{fontSize:13,lineHeight:1.5,opacity:0.85,maxWidth:300,marginBottom:18}}>Search, compare, and monitor laws across city, county, state & federal.</p>
            <div style={{display:"flex",gap:10}}>
              <div style={{padding:"10px 18px",borderRadius:14,background:"#fff",color:P.slate,fontSize:12,fontWeight:800,cursor:"pointer"}}>Search Laws</div>
              <div style={{padding:"10px 18px",borderRadius:14,background:"rgba(255,255,255,0.2)",fontSize:12,fontWeight:700,cursor:"pointer"}}>Compare →</div>
            </div>
          </div>
        </div>

        {/* SEARCH */}
        <R>
          <input placeholder="Search laws, citations, or topics..." style={{width:"100%",padding:"16px 20px 16px 46px",borderRadius:18,border:"2px solid rgba(30,58,95,0.08)",background:"#fff",color:P.text,fontSize:14,outline:"none",boxShadow:P.shadow,boxSizing:"border-box",marginBottom:28}}/>
        </R>

        {/* JURISDICTIONS */}
        <R>
          <h2 style={{fontFamily:"'Cormorant Garamond', serif",fontSize:22,fontWeight:600,color:P.slate,marginBottom:14}}>Jurisdictions</h2>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:32}}>
            {jurisdictions.map(j=>(
              <div key={j.level} style={{borderRadius:18,background:j.bg,padding:18,color:"#fff",cursor:"pointer",boxShadow:P.shadow,position:"relative",overflow:"hidden"}}>
                <div style={{position:"absolute",bottom:-10,right:-10,width:50,height:50,borderRadius:"50%",background:"rgba(255,255,255,0.1)"}}/>
                <div style={{fontSize:26,marginBottom:8}}>{j.icon}</div>
                <div style={{fontSize:13,fontWeight:800,marginBottom:2}}>{j.level}</div>
                <div style={{fontSize:10,opacity:0.8}}>{j.laws} laws</div>
              </div>
            ))}
          </div>
        </R>

        {/* TOPICS */}
        <R>
          <h2 style={{fontFamily:"'Cormorant Garamond', serif",fontSize:22,fontWeight:600,color:P.slate,marginBottom:14}}>Topics</h2>
          <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:32}}>
            {topics.map(t=>(
              <div key={t.name} style={{padding:"10px 14px",borderRadius:12,background:"#fff",border:"1px solid rgba(30,58,95,0.06)",display:"flex",alignItems:"center",gap:8,cursor:"pointer",boxShadow:P.shadow}}>
                <span style={{fontSize:12,fontWeight:700,color:P.slate}}>{t.name}</span>
                <span style={{fontSize:9,color:P.textLight}}>{t.count}</span>
                {t.hot&&<span style={{width:6,height:6,borderRadius:"50%",background:P.copper}}/>}
              </div>
            ))}
          </div>
        </R>

        {/* UPDATES */}
        <R>
          <h2 style={{fontFamily:"'Cormorant Garamond', serif",fontSize:22,fontWeight:600,color:P.slate,marginBottom:14}}>Legal Updates</h2>
          <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:32}}>
            {updates.map((u,i)=>(
              <div key={i} style={{borderRadius:20,background:"#fff",border:"1px solid rgba(30,58,95,0.06)",padding:18,boxShadow:P.shadow,position:"relative",overflow:"hidden"}}>
                <div style={{position:"absolute",top:0,left:0,width:4,height:"100%",background:u.color}}/>
                <div style={{display:"flex",gap:8,marginBottom:8}}>
                  <span style={{padding:"3px 10px",borderRadius:6,background:u.bg,color:u.color,fontSize:9,fontWeight:800,letterSpacing:"0.06em",textTransform:"uppercase"}}>{u.type}</span>
                  <span style={{fontSize:9,color:P.textLight}}>{u.date}</span>
                </div>
                <div style={{fontSize:14,fontWeight:700,color:P.slate,lineHeight:1.3,marginBottom:4}}>{u.title}</div>
                <div style={{fontSize:10,color:P.textMid}}>{u.jurisdiction}</div>
              </div>
            ))}
          </div>
        </R>

        {/* COMPARE */}
        <R>
          <div style={{borderRadius:24,background:"#fff",border:"1px solid rgba(30,58,95,0.06)",padding:24,boxShadow:P.shadow,marginBottom:32}}>
            <div style={{fontSize:10,fontWeight:700,color:P.copper,letterSpacing:"0.12em",marginBottom:10}}>COMPARE TOOL</div>
            <div style={{fontFamily:"'Cormorant Garamond', serif",fontSize:22,fontWeight:600,color:P.slate,lineHeight:1.2,marginBottom:12}}>Compare laws across jurisdictions</div>
            <div style={{display:"flex",gap:8,marginBottom:16}}>
              <div style={{flex:1,padding:14,borderRadius:12,background:P.blueLight,border:"1px dashed rgba(37,99,235,0.2)",textAlign:"center",fontSize:11,color:P.blue,cursor:"pointer",fontWeight:700}}>+ Jurisdiction A</div>
              <div style={{display:"flex",alignItems:"center",fontSize:12,color:P.textLight,fontWeight:700}}>vs</div>
              <div style={{flex:1,padding:14,borderRadius:12,background:P.copperLight,border:"1px dashed rgba(180,83,9,0.2)",textAlign:"center",fontSize:11,color:P.copper,cursor:"pointer",fontWeight:700}}>+ Jurisdiction B</div>
            </div>
            <div style={{padding:"12px 0",borderRadius:14,background:"linear-gradient(135deg,#1E3A5F,#2D4A6E)",textAlign:"center",fontSize:12,fontWeight:800,color:"#fff",cursor:"pointer",boxShadow:"0 4px 12px rgba(30,58,95,0.2)"}}>COMPARE NOW</div>
          </div>
        </R>

        {/* PRO */}
        <R>
          <div style={{borderRadius:24,background:"linear-gradient(135deg,#B45309,#D97706)",padding:28,color:"#fff",textAlign:"center",boxShadow:P.shadowLg,position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:-30,right:-30,width:100,height:100,borderRadius:"50%",background:"rgba(255,255,255,0.1)"}}/>
            <div style={{fontSize:10,fontWeight:700,letterSpacing:"0.15em",marginBottom:10}}>PRO MONITORING</div>
            <div style={{fontFamily:"'Cormorant Garamond', serif",fontSize:22,fontWeight:600,marginBottom:10}}>Watchlists, alerts &<br/>team collaboration</div>
            <p style={{fontSize:12,opacity:0.85,marginBottom:18}}>Track jurisdictions and get notified when laws change.</p>
            <div style={{padding:"12px 24px",borderRadius:14,background:"rgba(255,255,255,0.2)",display:"inline-block",fontSize:11,fontWeight:800,cursor:"pointer"}}>UPGRADE TO PRO →</div>
          </div>
        </R>
      </div>

      <div style={{position:"fixed",bottom:0,left:0,right:0,zIndex:100,backdropFilter:"blur(24px)",background:"rgba(255,255,255,0.92)",borderTop:"1px solid rgba(30,58,95,0.06)",padding:"8px 0 env(safe-area-inset-bottom, 8px)"}}>
        <div style={{maxWidth:480,margin:"0 auto",display:"grid",gridTemplateColumns:"repeat(5,1fr)",textAlign:"center"}}>
          {[{icon:"🏠",label:"Home",key:"home"},{icon:"🔍",label:"Search",key:"search"},{icon:"⚖️",label:"Laws",key:"laws"},{icon:"📊",label:"Compare",key:"compare"},{icon:"👤",label:"Profile",key:"profile"}].map(t=>(
            <div key={t.key} onClick={()=>setTab(t.key)} style={{cursor:"pointer",padding:"6px 0"}}>
              <div style={{fontSize:20,marginBottom:1,opacity:tab===t.key?1:0.4,transform:tab===t.key?"scale(1.15)":"scale(1)",transition:"all 0.3s cubic-bezier(0.16,1,0.3,1)"}}>{t.icon}</div>
              <div style={{fontSize:9,fontWeight:700,color:tab===t.key?P.copper:P.textLight}}>{t.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
