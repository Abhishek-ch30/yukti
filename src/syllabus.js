import {branchKey,branchTracks} from './branches.js';

// Placement-oriented coverage map. A planned unit is a syllabus entry, not a lesson.
const computing=[
 ['Programming and software foundations',['foundation','build'],['Programming languages, control flow, functions, recursion, debugging, Git','Type systems, memory, APIs, testing, authentication, secure deployment','Concurrency, software architecture, CI/CD, observability and cloud fundamentals']],
 ['Data structures and algorithms',['arrays','search','linear','trees','graphs','advanced'],['Arrays, strings, complexity, sorting and binary search','Linked structures, stacks, queues, heaps, trees, tries, hashing and graph traversal','Shortest paths, greedy algorithms, dynamic programming, backtracking, union-find, range structures and bit manipulation']],
 ['Object-oriented and low-level design',['oop','lld'],['Classes, interfaces, encapsulation, inheritance and composition','Polymorphism, contracts, SOLID, object modeling and common design patterns','Domain modeling, extensible APIs, concurrent design and design trade-offs']],
 ['Operating systems',['os'],['Processes, threads and scheduling','Synchronization, deadlocks, virtual memory, paging and storage','File systems, I/O, protection, concurrency and virtualization']],
 ['Database systems',['dbms'],['Relational model, keys, SQL and joins','Normalization, transactions, ACID, indexes and query planning','Isolation, distributed data, recovery, replication and analytics']],
 ['Computer networks',['network'],['OSI, TCP/IP, Ethernet, IP addressing, DNS and TCP handshake','Routing, subnetting, HTTP, TLS, congestion and error control','Network security, distributed protocols and performance troubleshooting']],
 ['System design',['hld'],['Requirements, service targets, API contracts and traffic capacity','Caching, messaging, security, edge routing, storage and service boundaries','Replication, coordination, distributed transactions, data pipelines, production operations and architecture case studies']],
 ['Computer architecture, theory and security',[],['Digital logic, number systems, instructions and memory','CPU architecture, automata, grammars, compiler stages, cryptography','Pipelining, optimization, formal languages, security engineering and cloud/DevOps']],
 ['Engineering mathematics and statistics',[],['Linear algebra, calculus, discrete mathematics and basic probability','Random variables, distributions, estimation and hypothesis testing','Optimization, numerical methods, graph theory and applied statistics']]
];
const core={
 ai:[['AI and data science',['ai-data'],['Linear algebra, statistics, feature preparation, training and validation','Regression, classification, clustering, regularization and evaluation','Optimization, trees, ensembles, deep learning, NLP, computer vision and responsible deployment']]],
 electronics:[['Electronics and communication',['electronics'],['Circuit laws, signals, digital logic, semiconductor basics','Analog circuits, filters, amplifiers, ADC/DAC, communications and embedded systems','DSP, RF, antennas, VLSI, coding, networking and measurement design']]],
 electrical:[['Electrical systems',['electrical'],['DC and AC circuit analysis, RMS, power and magnetic circuits','Transformers, machines, three-phase systems, power electronics and control','Power systems, protection, transmission, drives, renewable integration and stability']]],
 mechanical:[['Mechanical engineering',['mechanical'],['Statics, engineering drawing, materials, stress, thermodynamics and fluid mechanics','Dynamics, machine design, heat transfer, manufacturing, metrology and vibrations','Fatigue, finite element fundamentals, turbomachinery, control, reliability and product design']]],
 civil:[['Civil and structural engineering',['civil'],['Surveying, mechanics, construction materials, soil properties and hydraulics','Structural analysis, concrete/steel fundamentals, geotechnics, hydrology and transportation','Foundation design, seismic concepts, construction planning, environmental design and safety']]],
 chemical:[['Chemical and process engineering',['chemical'],['Material and energy balances, thermodynamics, fluid flow and reaction kinetics','Mass transfer, separation, heat transfer, reaction engineering and process control','Process design, economics, safety, optimization and plant troubleshooting']]],
 aerospace:[['Aerospace and automotive',['aerospace'],['Flight/vehicle forces, mechanics, dynamics, materials and energy','Aerodynamics, propulsion, stability, vehicle systems and structural analysis','Flight mechanics, performance, control, reliability, composites and safety']]],
 robotics:[['Robotics and mechatronics',['robotics'],['Joint geometry, sensors, actuators, programming and motion','Kinematics, Jacobians, control, mobile robots and embedded systems','Inverse kinematics, dynamics, planning, perception, safety and industrial automation']]],
 biomedical:[['Biomedical engineering and biotechnology',['biomedical'],['Cells, genetics, biochemistry, physiology and signals','Enzyme kinetics, instrumentation, laboratory methods, biomaterials and bioprocesses','Bioreactors, imaging, biosignal processing, quality systems and regulatory fundamentals']]],
 materials:[['Materials and metallurgy',['materials'],['Atomic structure, phase diagrams, defects, mechanical properties','Diffusion, heat treatment, corrosion, processing and materials testing','Fracture mechanics, fatigue, composites, alloys, failure analysis and characterization']]],
 environmental:[['Environmental and agricultural engineering',['environmental'],['Water and soil fundamentals, mass balances, hydrology and irrigation','Water treatment, waste processing, air pollution, soil–water systems and resource efficiency','Environmental modeling, emissions, sustainable agriculture, water resource design and assessment']]],
 industrial:[['Industrial and production engineering',['industrial'],['Productivity, operations, work study, quality and basic statistics','Inventory, optimization, scheduling, queues, lean production and supply chains','Simulation, reliability, operations research, process control and logistics design']]],
 energy:[['Energy, petroleum and nuclear engineering',['energy'],['Energy, power, heat engines, fluid flow and energy conversion','Renewables, storage, reservoir flow, thermal systems and nuclear decay','Energy systems, petroleum recovery, reactor physics basics, efficiency and system economics']]],
 textile:[['Textile engineering',['textile'],['Fiber science, yarn properties, fabrics and basic chemistry','Spinning, weaving, knitting, dyeing, finishing and quality testing','Technical textiles, process control, machinery, sustainability and failure investigation']]]
};
const shared=[['Placement skills',['aptitude','career'],['Quantitative reasoning, communication and resume fundamentals','Problem solving, project discussion, behavioral interview preparation','Timed assessments, mock interviews and targeted revision']]];

export function syllabusFor(branch){
 const key=branchKey(branch);let rows;
 const name=String(branch||'').toLowerCase();
 if(key==='computing')rows=computing;
 else if(key==='ai')rows=[...core.ai,...computing.slice(0,2),computing[4],computing[8]];
 else if(key==='general')rows=[['Engineering foundations',['foundation'],['Mathematical reasoning, units, measurement and programming basics','Modeling, problem solving, experimentation','Engineering design and verification']]];
 else{
  const additional=branchTracks[key].modules.filter(m=>m!==key).flatMap(module=>Object.values(core).flat().filter(row=>row[1].includes(module)));
  rows=[...(core[key]||[]),...additional,['Engineering foundations',['foundation'],['Units, mathematics and programming fundamentals','Numerical reasoning and data analysis','Engineering experiments, computation and validation']]];
 }
 const specialty=[
  [/automobile|automotive/,'aerospace','Automobile and vehicle engineering',['Vehicle forces, engines, drivetrain and engineering mechanics','Transmission, braking, steering, suspension, traction and vehicle aerodynamics','Vehicle dynamics, electric vehicles, thermal management, controls, crashworthiness and testing']],
  [/aerospace|aeronaut/,'aerospace','Aircraft and aerospace engineering',['Flight forces, aerodynamics, structures and aircraft systems','Propulsion, airframe loading, flight performance and stability','Compressible flow, orbital mechanics, flight control, aeroelasticity and reliability']],
  [/agricultur/,'environmental','Agricultural and water systems',['Soil and water properties, irrigation demand, agricultural mechanics','Drainage, hydrology, farm machinery, crop-water management and water treatment','Precision agriculture, post-harvest processing, watershed modeling and sustainable systems']],
  [/environment/,'environmental','Environmental engineering',['Water quality, mass balances, ecosystems and fluid flow','Water and wastewater treatment, solid waste, air pollution and hydrology','Environmental modeling, emissions inventories, remediation and sustainable infrastructure']],
  [/biotech/,'biomedical','Biotechnology and bioprocesses',['Cell biology, genetics, biochemistry and laboratory techniques','Enzyme kinetics, gene expression, microbiology and fermentation','Bioreactor design, downstream processing, omics, quality and bioprocess validation']],
  [/biomedical/,'biomedical','Biomedical instrumentation and engineering',['Physiology, cell biology, electronics and measurement','Biomedical signals, instrumentation, biomaterials, biomechanics and medical imaging','Signal processing, devices, rehabilitation engineering, safety and validation']],
  [/petroleum/,'energy','Petroleum and reservoir engineering',['Fluid properties, geology, energy and porous media','Darcy flow, reservoir properties, drilling fundamentals and production systems','Multiphase reservoir modeling, enhanced recovery, well testing, safety and economics']],
  [/nuclear/,'energy','Nuclear engineering',['Energy units, atomic nuclei, radioactive decay and thermodynamics','Neutron interaction fundamentals, heat transfer, reactor concepts and measurement','Reactor physics, thermal hydraulics, fuel cycle, safety and radiological protection']],
  [/data science/,'ai-data','Data science',['Statistics, data preparation, exploratory analysis and validation','Regression, classification, feature engineering, data visualization and experiment design','Ensembles, deep learning, time series, causal reasoning and production data systems']]
 ].find(([pattern,module])=>pattern.test(name)&&rows.some(r=>r[1].includes(module)));
 if(specialty){const [,module,title,outline]=specialty;rows=rows.map(r=>r[1].includes(module)?[title,r[1],outline]:r)}
 return [...rows,...shared].map(([title,modules,outline],index)=>({id:'course-'+index,title,modules,outline}));
}

export function lessonsForBranch(plan,topics){
 const eligible=new Set([...plan.topics,...plan.topicsOmitted].map(t=>t.id));
 return topics.filter(t=>eligible.has(t.id));
}

export function courseUnits(course,topics){return topics.filter(t=>course.modules.includes(t.module)).sort((a,b)=>a.tier-b.tier);}

// Course reading order follows the concepts needed to design an application.
const systemChapters=[
 ['01','Define the service',['design-requirements','design-api-contracts','system-scale','hld-capacity']],
 ['02','Handle traffic and communication',['caching-queues','design-messaging','design-rate-limit','design-security']],
 ['03','Design the data layer',['hld-shards','design-storage','consistency','design-scale-structures']],
 ['04','Build reliable distributed services',['design-service-boundaries','design-distributed-ordering','design-distributed-transactions','design-data-pipelines']],
 ['05','Run and design a complete system',['design-production','design-case-registration','design-case-short-links','design-case-chat','design-case-rate-limiter']]
];
export function courseChapters(course,topics){
 if(!course.modules.includes('hld'))return [{title:null,topics}];
 const byId=new Map(topics.map(t=>[t.id,t]));
 const chapters=systemChapters.map(([number,title,ids])=>({number,title,topics:ids.map(id=>byId.get(id)).filter(Boolean)}));
 const assigned=new Set(chapters.flatMap(c=>c.topics.map(t=>t.id)));
 const other=topics.filter(t=>!assigned.has(t.id));
 if(other.length)chapters.push({number:'06',title:'Further design concepts',topics:other});
 return chapters.filter(c=>c.topics.length);
}
