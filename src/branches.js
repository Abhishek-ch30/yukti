export const branchTracks={
 computing:{label:"Computer science / Information science / IT",subjects:[],modules:[]},
 ai:{label:"AI / Machine learning / Data science",subjects:["ai-data"],modules:["ai-data"]},
 electronics:{label:"Electronics and communication",subjects:["electronics"],modules:["electronics"]},
 electrical:{label:"Electrical and electronics",subjects:["electrical","electronics"],modules:["electrical","electronics"]},
 mechanical:{label:"Mechanical engineering",subjects:["mechanical"],modules:["mechanical"]},
 civil:{label:"Civil engineering",subjects:["civil"],modules:["civil"]},
 chemical:{label:"Chemical engineering",subjects:["chemical"],modules:["chemical"]},
 aerospace:{label:"Aerospace / Aeronautical / Automobile",subjects:["mechanical","aerospace"],modules:["mechanical","aerospace"]},
 robotics:{label:"Robotics / Mechatronics",subjects:["electronics","mechanical","robotics"],modules:["electronics","mechanical","robotics"]},
 biomedical:{label:"Biomedical / Biotechnology",subjects:["biomedical"],modules:["biomedical"]},
 materials:{label:"Materials / Metallurgical engineering",subjects:["materials"],modules:["materials"]},
 environmental:{label:"Environmental / Agricultural engineering",subjects:["environmental"],modules:["environmental"]},
 industrial:{label:"Industrial / Production engineering",subjects:["industrial","mechanical"],modules:["industrial","mechanical"]},
 energy:{label:"Energy / Petroleum / Nuclear engineering",subjects:["energy"],modules:["energy"]},
 textile:{label:"Textile engineering",subjects:["textile"],modules:["textile"]},
 general:{label:"General engineering",subjects:[],modules:[]}
};
export const branchOptions=["Computer Science and Engineering (CSE)","Information Science and Engineering (ISE)","Information Technology (IT)","Artificial Intelligence and Machine Learning (AI/ML)","Data Science","Electronics and Communication Engineering (ECE)","Electrical and Electronics Engineering (EEE)","Mechanical Engineering","Civil Engineering","Chemical Engineering","Aerospace Engineering","Automobile Engineering","Robotics and Mechatronics","Biomedical Engineering","Biotechnology","Materials and Metallurgical Engineering","Environmental Engineering","Agricultural Engineering","Industrial and Production Engineering","Energy Engineering","Petroleum Engineering","Nuclear Engineering","Textile Engineering","Other engineering"];
export function branchKey(value){
 const s=String(value||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
 if(!s)return "computing";
 if(/artificial intelligence|machine learning|data science|\b(ai|aiml|aids)\b/.test(s))return "ai";
 if(/robotic|mechatronic/.test(s))return "robotics";
 if(/aerospace|aeronaut|automobile|automotive/.test(s))return "aerospace";
 if(/biomedical|biotech|bioengineering/.test(s))return "biomedical";
 if(/material|metallurg/.test(s))return "materials";
 if(/environment|agricultur/.test(s))return "environmental";
 if(/industrial|production|manufactur/.test(s))return "industrial";
 if(/petroleum|nuclear|energy/.test(s))return "energy";
 if(/textile/.test(s))return "textile";
 if(/chemical/.test(s))return "chemical";
 if(/civil|structural/.test(s))return "civil";
 if(/mechanical|\b(me|mech)\b/.test(s))return "mechanical";
 if(/electrical|\b(eee|ee)\b/.test(s))return "electrical";
 if(/electronics|communication|\bece\b/.test(s))return "electronics";
 if(/computer|information (science|technology)|\b(cse|cs|ise|is|it|cst|ict)\b/.test(s))return "computing";
 return "general";
}
export const engineeringModules=Object.values(branchTracks).flatMap(t=>t.modules).filter((id,i,a)=>a.indexOf(id)===i);
export const sharedModules=["foundation","aptitude","career"];
export function branchModules(value){const key=branchKey(value);if(key==="computing")return null;if(key==="ai")return ["ai-data","foundation","arrays","search","dbms","aptitude","career"];const modules=branchTracks[key].modules;return [...modules.filter(id=>id===key),...modules.filter(id=>id!==key),"foundation","aptitude","career"]}
export function branchLabel(value){return branchTracks[branchKey(value)].label}
export function topicAllowedForBranch(value,topic){
 const name=String(value||'').toLowerCase();
 if(/petroleum/.test(name)&&topic.id==='energy-nuclear')return false;
 if(/nuclear/.test(name)&&topic.id==='energy-petroleum')return false;
 if(/automobile|automotive/.test(name)&&['aero-load','aero-propulsion'].includes(topic.id))return false;
 if(/aerospace|aeronaut/.test(name)&&topic.id==='aero-torque')return false;
 return true;
}
export const targetRoles=["Software engineer","Frontend developer","Backend developer","Full-stack developer","Data analyst","Data engineer","Machine learning engineer","Electronics engineer","Electrical engineer","Mechanical engineer","Civil engineer","Chemical engineer","Embedded systems engineer","Robotics engineer","Core engineering role","Other technology role"];

export function companiesForBranch(companies,branch){
 const key=branchKey(branch);
 const subjects=branchTracks[key].subjects;
 if(key==="computing")return companies.filter(c=>c.topics.some(id=>["dsa","dbms","design","network","oop","os"].includes(id)));
 if(key==="ai")return companies.filter(c=>c.topics.includes("ai-data")||["microsoft","amazon"].includes(c.id));
 if(key==="general")return companies;
 return companies.filter(c=>c.topics.some(id=>subjects.includes(id))).sort((a,b)=>Number(b.topics.includes(subjects.at(-1)))-Number(a.topics.includes(subjects.at(-1))));
}
