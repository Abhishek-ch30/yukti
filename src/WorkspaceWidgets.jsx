import React,{useState} from 'react';
import {addDays,dayKey} from './learning.js';
import {studyActivity} from './session.js';

const paths={
 dashboard:<><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
 roadmap:<><circle cx="5" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 5h7a4 4 0 0 1 0 8h-4a3 3 0 0 0 0 6h7"/></>,
 learn:<><path d="M12 6c-3-3-6-3-9-2v15c3-1 6-1 9 2 3-3 6-3 9-2V4c-3-1-6-1-9 2v15"/></>,
 lab:<><path d="M9 3h6M10 3v7l-6 9a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3M7 15h10"/><circle cx="11" cy="17.5" r=".6"/></>,
 code:<><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m8 9-3 3 3 3m8-6 3 3-3 3m-3-7-2 10"/></>,
 revision:<><path d="M3 12a9 9 0 1 1 4 7M3 6v6h6M12 7v5l3 2"/></>,
 analytics:<><path d="M3 20h18M6 16V9m6 7V4m6 12v-5"/></>,
 companies:<><rect x="4" y="7" width="16" height="14" rx="2"/><path d="M9 7V3h6v4M8 11h2m4 0h2m-8 5h2m4 0h2"/></>,
 career:<><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></>,
 resume:<><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h7"/></>,
 community:<><path d="M20 15a7 7 0 0 0 1-4c0-4-4-8-9-8s-9 4-9 8 4 8 9 8c1 0 2 0 3-.5l5 2z"/><path d="M8 11h8"/></>,
 sources:<><path d="M8 3h9v17H8zM4 6h4m-4 5h4m-4 5h4m4-9h3m-3 4h3"/></>,
 moderation:<><path d="M12 3 21 7v5c0 5-4 8-9 10-5-2-9-5-9-10V7zM8 12l3 3 5-6"/></>,
 search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
 check:<path d="m5 12 4 4 10-10"/>,calendar:<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M8 14h2m4 0h2m-8 3h2"/></>,
 flame:<path d="M12 2c1 5 6 6 6 12a6 6 0 0 1-12 0c0-3 2-6 4-8 0 4 2 4 2 0z"/>,
 chevron:<path d="m9 18 6-6-6-6"/>,down:<path d="m6 9 6 6 6-6"/>,logout:<><path d="M13 4H5v16h8M10 12h11m-4-4 4 4-4 4"/></>,sun:<><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/></>
};
export function Icon({name,size=20}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]||paths.learn}</svg>}
export function StreakCalendar({state,compact=false}){
 const activity=studyActivity(state),now=new Date(),[offset,setOffset]=useState(0);
 const first=new Date(now.getFullYear(),now.getMonth()+offset,1,12),last=new Date(first.getFullYear(),first.getMonth()+1,0,12);
 const padding=(first.getDay()+6)%7,days=Array.from({length:Math.ceil((padding+last.getDate())/7)*7},(_,i)=>i<padding||i>=padding+last.getDate()?null:new Date(first.getFullYear(),first.getMonth(),i-padding+1,12));
 const monthLabel=first.toLocaleDateString('en-IN',{month:'long',year:'numeric'}),active=days.filter(d=>d&&activity.days.has(dayKey(d))).length;
 const plural=(n,word)=>`${n} ${word}${n===1?'':'s'}`;
 return <section className={'streak-card month-streak '+(compact?'streak-compact':'')} aria-label="Study consistency"><div className="widget-heading"><div><h2>Study streak</h2><p>{plural(active,'active day')} {offset===0?'this month':'in selected month'}</p></div><span className="streak-emblem"><Icon name="flame" size={23}/></span></div><div className="month-streak-body"><div className="month-streak-summary"><div className="streak-count"><strong>{activity.current}</strong><span>{activity.current===1?'day':'days'}<small>Best: {plural(activity.longest,'day')}</small></span></div><p><b>{Math.min(activity.today,2)}/2</b> answers today</p><div className="month-streak-legend"><span><i className="legend-completed"/> Complete</span><span><i className="legend-partial"/> Partial</span></div></div><div className="calendar-panel"><div className="calendar-heading"><button type="button" aria-label="Previous month" onClick={()=>setOffset(v=>v-1)}><span>‹</span></button><b aria-live="polite">{monthLabel}</b><button type="button" aria-label="Next month" disabled={offset===0} onClick={()=>setOffset(v=>Math.min(0,v+1))}><span>›</span></button></div><div className="month-calendar" role="table" aria-label={`${monthLabel} study activity`}><div role="row" className="calendar-week">{['M','T','W','T','F','S','S'].map((label,i)=><span role="columnheader" aria-label={['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][i]} key={i} className="calendar-weekday">{label}</span>)}</div>{Array.from({length:days.length/7},(_,week)=><div role="row" className="calendar-week" key={week}>{days.slice(week*7,week*7+7).map((d,i)=>{if(!d)return <span role="cell" key={'empty'+i} className="calendar-blank"/>;const key=dayKey(d),count=activity.sessions.get(key)?.size||0,today=key===dayKey(now),future=key>dayKey(now);return <span role="cell" key={key} className={'calendar-day '+(count>=2?'active':count===1?'partial':'')+(today?' today':'')+(future?' future':'')} aria-current={today?'date':undefined} aria-label={`${d.toLocaleDateString('en-IN',{dateStyle:'long'})}, ${count} distinct answers`} title={`${count} distinct answers`}><span>{d.getDate()}</span>{count>=2&&<span className="calendar-mark" aria-hidden="true">✓</span>}</span>})}</div>)}</div></div></div><p className="streak-caption">Answer two different questions each day.</p></section>
}
export function ProgressPath({plan,compact=false}){
 const percent=plan.totalTopics?Math.round(plan.mastered/plan.totalTopics*100):0;
 const deadline=new Date(plan.deadline).toLocaleDateString('en-IN',{day:'numeric',month:'short'});
 return <section className={'path-card '+(compact?'path-compact':'')}><div className="widget-heading"><div><h2>Preparation progress</h2><p>Target {deadline}</p></div><a className="widget-link" href="#roadmap">My roadmap</a></div><div className="path-overall"><div className="path-ring" style={{'--progress':percent+'%'}}><div><strong>{percent}%</strong><small>complete</small></div></div><div className="path-levels">{['Foundation','Intermediate','Advanced'].map((name,tier)=>{const selected=plan.topics.filter(t=>t.tier===tier),done=selected.filter(t=>t.completed).length;return <div key={name}><div><span>{name}</span><b>{done}/{selected.length}</b></div><span className="path-level-track"><i style={{width:(selected.length?done/selected.length*100:0)+'%'}}/></span></div>})}</div></div><div className="path-caption"><b>{plan.mastered} of {plan.totalTopics}</b> scheduled topic checks passed</div></section>
}
