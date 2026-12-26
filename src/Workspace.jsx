import React,{useEffect,useRef,useState} from "react";
import {pages,workspacePage} from "./session.js";
import {LearningDashboard,CourseDirectory} from "./LearningHome.jsx";
import {LessonReader} from "./LessonReader.jsx";
import {useCatalog} from "./CatalogContext.js";
import {makePlan} from "./learning.js";
import {Knowledge,Revision,Analytics} from "./StudyViews.jsx";
import {Companies,Community,Career,Resume,Sources,Moderation} from "./OtherPages.jsx";
import PersonalRoadmap from "./PersonalRoadmap.jsx";
import VisualWorkbench from "./VisualWorkbench.jsx";
import CodeStudio from "./CodeStudio.jsx";
import {Icon} from "./WorkspaceWidgets.jsx";

function SearchDialog({open,onClose,openLesson,isAdmin,state}){
 const {subjects,topics:topicCatalog=[]}=useCatalog();
 const ref=useRef(null),[query,setQuery]=useState("");
 const q=query.trim().toLowerCase();
 const plan=makePlan(state),allowed=new Set([...plan.topics,...plan.topicsOmitted].map(t=>t.id)),allowedSubjects=new Set(plan.modules.map(m=>m.subject));
 useEffect(()=>{const dialog=ref.current;if(open&&!dialog.open){setQuery("");dialog.showModal()}else if(!open&&dialog.open)dialog.close()},[open]);
 const matches=pages.filter(p=>(p[0]!=="moderation"||isAdmin)&&p[2].toLowerCase().includes(q));
 const topics=[...subjects.filter(s=>allowedSubjects.has(s.id)&&(s.name.toLowerCase().includes(q)||s.lesson.toLowerCase().includes(q))),...topicCatalog.filter(t=>allowed.has(t.id)&&t.title.toLowerCase().includes(q)).map(t=>({id:"topic:"+t.id,name:t.title}))].slice(0,18);
 return <dialog id="searchDialog" ref={ref} onCancel={onClose}><label htmlFor="searchInput">Search workspace</label><input id="searchInput" placeholder="Subjects, lab, companies..." autoFocus value={query} onChange={e=>setQuery(e.target.value)}/><div id="searchResults">{open&&<>{matches.map(p=><a key={p[0]} href={"#"+p[0]} onClick={onClose}>{p[2]}</a>)}{topics.map(s=><button key={s.id} className="task" data-lesson={s.id} onClick={()=>{openLesson(s.id);onClose()}}>{s.name}</button>)}{!matches.length&&!topics.length&&<p className="empty">No matching results.</p>}</>}</div><button id="closeSearch" onClick={onClose}>Close</button></dialog>;
}
export default function Workspace({route,profile,state,update,savePlan,submitAttempt,recordReading,navigate,logout,toast,reloadCatalog,verifyEmail,refreshEmail,emailVerified}){
 const page=workspacePage(route),{topics=[]}=useCatalog();
 let detail=null;
 try{if(route.includes("/"))detail=decodeURIComponent(route.slice(route.indexOf("/")+1))}catch{}
 function canonicalTopic(subject){return topics.find(t=>t.subject===subject&&t.lesson)||topics.find(t=>t.subject===subject)}
 const activeTopic=page==="learn"&&detail?(detail.startsWith("topic:")?topics.find(t=>t.id===detail.slice(6)):detail.startsWith("legacy:")?null:canonicalTopic(detail)):null;
 const [menu,setMenu]=useState(false),[search,setSearch]=useState(false),[selectedTask,setSelectedTask]=useState(null),[labType,setLabType]=useState("binary"),[labMode,setLabMode]=useState("branch");
 useEffect(()=>{setMenu(false)},[route]);
 useEffect(()=>{
  function key(event){if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="k"){event.preventDefault();setSearch(true)}}
  addEventListener("keydown",key);return()=>removeEventListener("keydown",key);
 },[]);
 function openLesson(id,task=null){
  setSelectedTask(task);
  const topic=id.startsWith("topic:")||id.startsWith("legacy:")?null:canonicalTopic(id);
  const destination=task&&!task.topic&&!id.startsWith("topic:")&&!id.startsWith("legacy:")?"legacy:"+id:topic?"topic:"+topic.id:id;
  navigate("learn/"+encodeURIComponent(destination));
 }
 function openCompany(id){navigate("companies/"+encodeURIComponent(id))}
 function openLab(type){setLabType(type);setLabMode("code");navigate("lab")}
 const due=makePlan(state).due.length;
 let screen;
 switch(page){
 case "dashboard":screen=<LearningDashboard profile={profile} state={state} openLesson={openLesson} openCompany={openCompany} reloadCatalog={reloadCatalog}/>;break;
 case "roadmap":screen=<PersonalRoadmap state={state} savePlan={savePlan} openLesson={openLesson} toast={toast}/>;break;
 case "learn":screen=activeTopic?<LessonReader key={activeTopic.id} topic={activeTopic} state={state} activity={selectedTask?.topic===activeTopic.id?selectedTask:null} submitAttempt={submitAttempt} recordReading={recordReading} openLesson={openLesson} clearLesson={()=>navigate("learn")} openLab={openLab}/>:detail?.startsWith("legacy:")?<Knowledge state={state} submitAttempt={submitAttempt} selectedLesson={detail.slice(7)} selectedTask={selectedTask} openLesson={openLesson} clearLesson={()=>navigate("learn")} openLab={openLab} reloadCatalog={reloadCatalog}/>:<CourseDirectory state={state} openLesson={openLesson} reloadCatalog={reloadCatalog}/>;break;
 case "lab":screen=<VisualWorkbench state={state} openLesson={openLesson} type={labType} setType={setLabType} initialMode={labMode}/>;break;
 case "code":screen=<CodeStudio state={state} update={update}/>;break;
 case "companies":screen=<Companies state={state} update={update} selectedCompany={detail} openCompany={openCompany} clearCompany={()=>navigate("companies")} openLesson={openLesson}/>;break;
 case "revision":screen=<Revision state={state} openLesson={openLesson}/>;break;
 case "analytics":screen=<Analytics state={state}/>;break;
 case "community":screen=<Community toast={toast}/>;break;
 case "career":screen=<Career state={state}/>;break;
 case "resume":screen=<Resume state={state} profile={profile} update={update}/>;break;
 case "sources":screen=<Sources toast={toast} state={state}/>;break;
 case "moderation":screen=profile.role==="admin"?<Moderation toast={toast} reloadCatalog={reloadCatalog}/>:<div className="card">Moderator access required.</div>;break;
 default: screen=<LearningDashboard profile={profile} state={state} openLesson={openLesson} openCompany={openCompany} reloadCatalog={reloadCatalog}/>;
 }
 return <><div className="shell" id="workspace" data-page={page}><aside className={"sidebar"+(menu?" open":"")} id="sidebar"><a className="brand" href="#dashboard"><span className="workspace-wordmark">yukti<span>.</span></span></a><nav id="nav" aria-label="Workspace">{pages.filter(p=>p[0]!=="moderation"||profile.role==="admin").map(([id,,label])=><React.Fragment key={id}>{({dashboard:"LEARNING",companies:"PLACEMENT",community:"COMMUNITY",sources:"LIBRARY"})[id]&&<div className="nav-section-label">{({dashboard:"LEARNING",companies:"PLACEMENT",community:"COMMUNITY",sources:"LIBRARY"})[id]}</div>}<a key={id} href={"#"+id} onClick={()=>{if(id==="learn")setSelectedTask(null);if(id==="lab")setLabMode("branch")}} className={"navitem "+(page===id?"active":"")} aria-current={page===id?"page":undefined}><span className="ico"><Icon name={id} size={19}/></span>{label}{id==="revision"&&due>0&&<span className="count">{due}</span>}</a></React.Fragment>)}</nav><div className="profile"><div className="avatar" id="avatar">{profile.name[0].toUpperCase()}</div><div><b id="profileName">{profile.name}</b><small>{profile.role==="admin"?"Moderator":"Student account"}</small></div><button title="Theme" aria-label="Toggle theme" id="theme" onClick={()=>update(s=>{s.theme=s.theme==="dark"?"light":"dark"})}><Icon name="sun" size={18}/></button><button id="logout" aria-label="Sign out" title="Sign out" onClick={logout}><Icon name="logout" size={18}/></button></div></aside>
 <main><header className="topbar"><button id="menu" className="iconbutton" aria-label="Menu" aria-expanded={menu} aria-controls="sidebar" onClick={()=>setMenu(!menu)}>☰</button><div id="breadcrumb"><b>{pages.find(p=>p[0]===page)?.[2]}</b></div><div className="headeractions"><button id="searchButton" className="searchbutton" onClick={()=>setSearch(true)}><Icon name="search" size={17}/> Search <kbd>Ctrl K</kbd></button></div></header><div id="app" className="content" tabIndex={-1}>{emailVerified===false&&<aside className="verification-notice"><span>Verify your email to contribute in the community.</span><button className="textlink" onClick={verifyEmail}>Send verification email</button><button className="textlink" onClick={refreshEmail}>Refresh status</button></aside>}{screen}</div></main></div><SearchDialog state={state} isAdmin={profile.role==="admin"} open={search} onClose={()=>setSearch(false)} openLesson={openLesson}/></>;
}
