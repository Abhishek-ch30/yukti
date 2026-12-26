import {DatabaseSync} from "node:sqlite";
import {mkdirSync} from "node:fs";
import {dirname,resolve} from "node:path";
import {subjects,companies} from "./catalog-seed.js";
import {branchSubjects} from "./branch-content.js";
import {topics} from "./learning-catalog.js";
import {employerEvidence} from "./company-research.js";
import {decodeLearningProgress,readingInsights} from "./reading.js";

export const databasePath=process.env.YUKTI_DB_PATH||resolve("data/yukti.sqlite");
export function openDatabase(path=databasePath){
 if(path!==":memory:")mkdirSync(dirname(path),{recursive:true});
 const db=new DatabaseSync(path);
 db.exec("PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;");
 db.exec(`
 CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, college TEXT NOT NULL, branch TEXT NOT NULL,
  graduation_year INTEGER NOT NULL, target_role TEXT NOT NULL, provider TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('student','admin')), created_at INTEGER NOT NULL
 );
 CREATE TABLE IF NOT EXISTS settings (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  duration INTEGER NOT NULL, daily_minutes INTEGER NOT NULL DEFAULT 60, plan_start INTEGER NOT NULL,
  finished_modules TEXT NOT NULL DEFAULT '[]', theme TEXT NOT NULL DEFAULT 'light',
  resume TEXT NOT NULL DEFAULT '{}', code_drafts TEXT NOT NULL DEFAULT '{}', drive_tasks TEXT NOT NULL DEFAULT '{}',
  updated_at INTEGER NOT NULL
 );
 CREATE TABLE IF NOT EXISTS subjects (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, icon TEXT NOT NULL, topics TEXT NOT NULL, level TEXT NOT NULL,
  lesson TEXT NOT NULL, explanation TEXT NOT NULL, creator TEXT NOT NULL, source TEXT NOT NULL
 );
 CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY, subject_id TEXT NOT NULL REFERENCES subjects(id), text TEXT NOT NULL,
  options TEXT NOT NULL, answer INTEGER NOT NULL, provenance TEXT NOT NULL DEFAULT 'Original practice question'
 );
 CREATE TABLE IF NOT EXISTS companies (
  id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE, role TEXT NOT NULL, initial TEXT NOT NULL, topics TEXT NOT NULL, career TEXT NOT NULL
 );
 CREATE TABLE IF NOT EXISTS attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id), subject_id TEXT NOT NULL REFERENCES subjects(id),
  selected INTEGER NOT NULL, correct INTEGER NOT NULL CHECK(correct IN(0,1)), attempted_at INTEGER NOT NULL,
  request_id TEXT NOT NULL, feedback TEXT NOT NULL, UNIQUE(user_id,request_id)
 );
 CREATE INDEX IF NOT EXISTS attempts_user ON attempts(user_id,attempted_at);
 CREATE TABLE IF NOT EXISTS reviews (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, subject_id TEXT NOT NULL REFERENCES subjects(id),
  round INTEGER NOT NULL, due INTEGER NOT NULL, mistakes INTEGER NOT NULL, PRIMARY KEY(user_id,subject_id)
 );
 CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, title TEXT NOT NULL, body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN('draft','pending','published','rejected')), created_at INTEGER NOT NULL,
  reviewed_by TEXT REFERENCES users(id), review_note TEXT, reviewed_at INTEGER
 );
 CREATE INDEX IF NOT EXISTS posts_status ON posts(status,created_at);
 CREATE TABLE IF NOT EXISTS replies (
  id TEXT PRIMARY KEY, post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN('pending','published','rejected')), created_at INTEGER NOT NULL
 );
 CREATE TABLE IF NOT EXISTS interview_reports (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, company_id TEXT NOT NULL REFERENCES companies(id),
  role TEXT NOT NULL, interview_date TEXT NOT NULL, round TEXT NOT NULL, topics TEXT NOT NULL, summary TEXT NOT NULL,
  source_url TEXT, status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN('pending','published','rejected')),
  created_at INTEGER NOT NULL, reviewed_at INTEGER, reviewed_by TEXT REFERENCES users(id), review_note TEXT
 );
 CREATE TABLE IF NOT EXISTS sources (
  id TEXT PRIMARY KEY, subject_id TEXT REFERENCES subjects(id), url TEXT NOT NULL UNIQUE, title TEXT NOT NULL, creator TEXT NOT NULL,
  kind TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'unchecked', last_checked INTEGER, http_status INTEGER,
  etag TEXT,last_modified TEXT, note TEXT, active INTEGER NOT NULL DEFAULT 1
 );
 CREATE TABLE IF NOT EXISTS pipeline_runs (
  id TEXT PRIMARY KEY, started_at INTEGER NOT NULL, finished_at INTEGER, status TEXT NOT NULL, checked INTEGER NOT NULL DEFAULT 0, errors INTEGER NOT NULL DEFAULT 0
 );
 CREATE TABLE IF NOT EXISTS source_checks (
  id INTEGER PRIMARY KEY AUTOINCREMENT, run_id TEXT NOT NULL REFERENCES pipeline_runs(id),
  source_id TEXT NOT NULL REFERENCES sources(id), checked_at INTEGER NOT NULL, status TEXT NOT NULL, http_status INTEGER, note TEXT
 );
 CREATE TABLE IF NOT EXISTS content_proposals (
  id TEXT PRIMARY KEY, url TEXT NOT NULL UNIQUE, title TEXT NOT NULL, creator TEXT NOT NULL, subject_id TEXT REFERENCES subjects(id),
  reason TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN('pending','approved','rejected')),
  submitted_by TEXT REFERENCES users(id), created_at INTEGER NOT NULL, reviewed_at INTEGER, reviewed_by TEXT REFERENCES users(id)
 );
 `);
 seed(db);
 return db;
}
export function transaction(db,fn){
 if(typeof db.transaction==="function")return db.transaction(fn);
 db.exec("BEGIN IMMEDIATE");
 try{const result=fn();db.exec("COMMIT");return result}catch(error){db.exec("ROLLBACK");throw error}
}
function seed(db){
 transaction(db,()=>{
  const subject=db.prepare("INSERT OR IGNORE INTO subjects VALUES(?,?,?,?,?,?,?,?,?)");
  const question=db.prepare("INSERT OR IGNORE INTO questions VALUES(?,?,?,?,?,?)");
  const source=db.prepare("INSERT OR IGNORE INTO sources(id,subject_id,url,title,creator,kind) VALUES(?,?,?,?,?,?)");
  const company=db.prepare("INSERT OR IGNORE INTO companies VALUES(?,?,?,?,?,?)");
  for(const s of [...subjects,...branchSubjects]){
   subject.run(s.id,s.name,s.icon,s.topics,s.level,s.lesson,s.explain,s.creator,s.source);
   for(const q of s.questions)question.run(q.id,s.id,q.text,JSON.stringify(q.options),q.answer,"Original Yukti practice question");
   source.run("lesson-"+s.id,s.id,s.source,s.creator,s.creator,"learning");
  }
  for(const topic of topics)for(const q of topic.questions)question.run(q.id,topic.subject,q.text,JSON.stringify(q.options),q.answer,"Original Yukti topic assessment");
  for(const c of companies){
   const id=c.id||c.name.toLowerCase();
   company.run(id,c.name,c.role,c.initial,JSON.stringify(c.topics),c.career);
   source.run("career-"+id,null,c.career,c.name+" careers",c.name,"official-careers");
  }
  for(const evidence of employerEvidence)source.run('research-'+evidence.id,null,evidence.url,evidence.title,evidence.company,'official-hiring');
  for(const topic of topics.filter(t=>t.lesson))for(const [index,ref] of topic.lesson.references.entries())source.run('teaching-'+topic.id+'-'+index,topic.subject,ref.url,ref.title,ref.title,'learning');
  const additional=[
   ["opendsa","dsa","https://opendsa.org/","OpenDSA","Virginia Tech"],
   ["progit","development","https://git-scm.com/book/en/v2","Pro Git","Git community"],
   ["kunal-dsa","dsa","https://www.youtube.com/playlist?list=PL9gnSGHSqcnr_DxHsP7AW9ftq0AtAyYqJ","Java + DSA + interview preparation","Kunal Kushwaha"],
   ["postgres-sql","dbms","https://www.postgresql.org/docs/current/tutorial.html","PostgreSQL SQL tutorial","PostgreSQL Global Development Group"],
   ["mdn-http","network","https://developer.mozilla.org/en-US/docs/Web/HTTP","HTTP reference","MDN contributors"],
   ["ostep","os","https://pages.cs.wisc.edu/~remzi/OSTEP/","Operating Systems: Three Easy Pieces","Remzi and Andrea Arpaci-Dusseau"]
  ];
  for(const [id,sid,url,title,creator] of additional)source.run(id,sid,url,title,creator,"learning");
 });
}
export async function publicCatalog(db){const subjects=await db.prepare("SELECT id,name,icon,topics,level FROM subjects ORDER BY rowid").all();return {subjects,companies:[],topics:[]}}
export async function catalog(db){
 const questions=(await db.prepare("SELECT id,subject_id,text,options,provenance FROM questions ORDER BY id").all());
 const subjects=(await db.prepare("SELECT * FROM subjects ORDER BY rowid").all()).map(s=>({
  id:s.id,name:s.name,icon:s.icon,topics:s.topics,level:s.level,lesson:s.lesson,explain:s.explanation,
  creator:s.creator,source:s.source,questions:questions.filter(q=>q.subject_id===s.id&&!q.id.startsWith("topic-")).map(q=>({id:q.id,text:q.text,options:JSON.parse(q.options),provenance:q.provenance}))
 }));
 const companies=(await db.prepare("SELECT * FROM companies ORDER BY rowid").all()).map(c=>({id:c.id,name:c.name,role:c.role,initial:c.initial,topics:JSON.parse(c.topics),career:c.career,evidence:employerEvidence.filter(e=>e.company===c.id)}));
 const questionMap=new Map(questions.map(q=>[q.id,q]));
 const publicTopics=topics.map(({questions:definitions,...topic})=>({...topic,questions:definitions.flatMap(def=>{const q=questionMap.get(def.id);return q?[{id:q.id,text:q.text,options:JSON.parse(q.options),kind:def.kind||'recall'}]:[]})}));
 return {subjects,companies,topics:publicTopics};
}
export async function sourceRegistry(db){
 return (await db.prepare("SELECT id,subject_id,url,title,creator,kind,status,last_checked,http_status,note FROM sources WHERE active=1 ORDER BY rowid").all());
}
export async function stateFor(db,userId){
 const p=(await db.prepare("SELECT s.*,u.target_role,u.branch FROM settings s JOIN users u ON u.id=s.user_id WHERE s.user_id=?").get(userId));
 const attempts=(await db.prepare("SELECT subject_id AS id,question_id AS question,correct,attempted_at AS date FROM attempts WHERE user_id=? ORDER BY id").all(userId)).map(a=>({...a,correct:Boolean(a.correct)}));
 const doneLessons=(await db.prepare("SELECT subject_id FROM attempts WHERE user_id=? AND correct=1 GROUP BY subject_id HAVING count(DISTINCT question_id)>=2").all(userId)).map(x=>x.subject_id);
 const revision=(await db.prepare("SELECT subject_id AS id,round,due,mistakes FROM reviews WHERE user_id=?").all(userId));
 const learningProgress=decodeLearningProgress(p.finished_modules);
 return {branch:p.branch,targetRole:p.target_role,duration:p.duration,dailyMinutes:p.daily_minutes,planStart:p.plan_start,finishedModules:learningProgress.modules,theme:p.theme,resume:JSON.parse(p.resume),codeDraft:null,codeDrafts:JSON.parse(p.code_drafts),driveTasks:JSON.parse(p.drive_tasks),posts:[],attempts,doneLessons,revision,readingInsights:readingInsights(learningProgress)};
}
