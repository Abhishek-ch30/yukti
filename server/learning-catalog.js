import {topics as coreTopics} from './topic-content.js';
import {branchTopics,branchSubjects} from './branch-content.js';
import {expandedTopics} from './expanded-content.js';
import {pilots,references} from './lesson-pilots.js';
import {engineeringPilots} from './engineering-pilots.js';
import {foundationPilots} from './engineering-foundations.js';
import {studyNotes} from './topic-depth.js';
import {systemDesignUnits,designArchitectures} from './system-design-course.js';
import {dsaUnits} from './dsa-course.js';
import {multilingualExamples} from './multi-language.js';
import {coreDeepUnits} from './core-deep-course.js';

const branchSources=new Map(branchSubjects.map(s=>[s.id,{title:s.creator,url:s.source,type:'Further reading'}]));
const tcp={id:'tcp-handshake',module:'network',subject:'network',title:'TCP connection establishment',tier:1,minutes:45,explanation:'TCP negotiates initial sequence numbers before normal data transfer.',example:'A SYN at 100 is acknowledged with 101.',exercise:'Trace initial sequence numbers in both directions.',questions:[{id:'topic-tcp-handshake-0',text:'What does SYN initiate?',options:['Connection establishment','DNS resolution','File compression'],answer:0},{id:'topic-tcp-handshake-1',text:'What normally follows a SYN?',options:['FIN only','SYN-ACK','HTTP response'],answer:1}]};
const existing=[...coreTopics,...branchTopics,...expandedTopics,tcp];
const existingIds=new Set(existing.map(t=>t.id));
const systemDesignById=new Map(systemDesignUnits.map(t=>[t.id,t]));
const newDesignTopics=systemDesignUnits.filter(unit=>!existingIds.has(unit.id)).map(unit=>({
 id:unit.id,module:'hld',subject:'design',title:unit.title,tier:unit.tier,minutes:unit.minutes,
 explanation:unit.intro,example:unit.example.conclusion,exercise:unit.practice.prompt,
 questions:unit.terms.slice(0,2).map(([term,definition],index)=>{
  const options=unit.terms.map(t=>t[0]);
  return {id:`topic-${unit.id}-${index}`,text:`Which term means: ${definition}`,options,answer:options.indexOf(term)};
 })
}));
const previous=[...existing,...newDesignTopics];
const byId=new Map(previous.map(t=>[t.id,t]));
const editions=new Map([...pilots,...engineeringPilots,...foundationPilots,...systemDesignUnits,...dsaUnits,...coreDeepUnits].map(p=>[p.id,p]));
const feedback=new Map();

export const topics=previous.map(topic=>{
 const unit=editions.get(topic.id);
 const design=systemDesignById.get(topic.id);
 const notes=design?{insight:design.sections[0][1],interview:design.interview,diagram:design.diagram}:studyNotes[topic.id];
 const subjectRefs={dsa:references.algorithms,development:references.language,oop:references.oop,os:references.os,dbms:references.acid,network:references.tcp,design:references.balance};
 const fallback=topic.references||[branchSources.get(topic.subject)||subjectRefs[topic.subject]].filter(Boolean);
 if(!unit)return {...topic,studyNotes:notes,references:fallback,contentKind:'recall'};
 const {questions,interview,diagram,...lesson}=unit;
 const source=references[unit.source];
 const sources=[source,...(branchSources.has(topic.subject)?[branchSources.get(topic.subject)]:[])].filter(Boolean).filter((s,i,all)=>all.findIndex(x=>x.url===s.url)===i);
 const application=questions.map(([text,options,answer,hint,explanation,wrong],index)=>{
  const id='topic-'+topic.id+'-'+(topic.questions.length+index);
  feedback.set(id,{hint,explanation,wrong});
  return {id,text,options,answer,kind:'application'};
 });
 const visual=unit.id==='ml-validation'?'split':unit.visual;
 return {...topic,studyNotes:notes,...(unit.model?{visual:unit.model}:{}),title:unit.title,tier:unit.tier??topic.tier,minutes:unit.minutes,prerequisites:unit.prerequisites,contentKind:'teaching',references:sources,questions:[...topic.questions,...application],lesson:{...lesson,codeExamples:multilingualExamples[topic.id],architecture:designArchitectures[topic.id],visual,version:1,status:'Author edition · review pending',license:'MIT — original Yukti explanation and examples',references:sources,applicationCount:application.length,checkpoints:application.map(q=>({id:q.id,hint:feedback.get(q.id).hint}))}};
});

export function assessmentFeedback(id,choice,correct){
 const details=feedback.get(id);
 if(!details)return null;
 return {explanation:details.explanation,remediation:correct?null:details.wrong?.[choice]||'Review the governing concept and repeat the worked example.'};
}

export function validateCurriculum(catalog=topics){
 const ids=new Set(),questions=new Set();
 for(const t of catalog){
  if(ids.has(t.id))throw Error('Duplicate topic: '+t.id);ids.add(t.id);
  if(!t.studyNotes?.insight||!t.studyNotes?.interview||t.studyNotes.diagram.length!==3)throw Error('Missing concept or interview explanation: '+t.id);
  for(const q of t.questions){if(questions.has(q.id)||!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.options.length||new Set(q.options).size!==q.options.length)throw Error('Invalid question: '+q.id);questions.add(q.id)}
  if(t.contentKind!=='teaching')continue;
  const l=t.lesson;
  if(l.version!==1||!l.intro||l.objectives.length<2||l.terms.length<2||l.sections.length<3||l.example.steps.length<3||!l.practice.prompt||!l.practice.solution||!l.mistakes.length||!l.references.length||!l.license||!l.checkpoints.length)throw Error('Incomplete lesson: '+t.id);
  for(const [heading,body] of l.sections)if(typeof heading!=='string'||typeof body!=='string'||!body.trim())throw Error('Invalid section: '+t.id);
  for(const ref of l.references)if(new URL(ref.url).protocol!=='https:')throw Error('Invalid source: '+t.id);
 }
 const map=new Map(catalog.map(t=>[t.id,t])),visited=new Set(),visiting=new Set();
 function walk(id){if(visiting.has(id))throw Error('Prerequisite cycle at '+id);if(visited.has(id))return;if(!map.has(id))throw Error('Missing prerequisite '+id);visiting.add(id);for(const pre of map.get(id).prerequisites||[])walk(pre);visiting.delete(id);visited.add(id)}
 for(const id of ids)walk(id);
 for(const id of editions.keys())if(!byId.has(id))throw Error('Unmapped lesson: '+id);
 return true;
}
validateCurriculum();

export const topicMetadata=topics.map(({id,module,subject,title,tier,minutes,prerequisites=[],contentKind,questions})=>({id,module,subject,title,tier,minutes,prerequisites,contentKind,questionCount:questions.length}));
