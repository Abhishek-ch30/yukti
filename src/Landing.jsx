import React, {useEffect, useMemo, useRef, useState} from "react";
import {binary, bubble, schedule} from "./learning.js";
import {useLandingMotion} from "./useLandingMotion.js";

const heroFrames=binary([2,5,8,12,16,23,38],16);
const samples={binary:()=>binary([2,5,8,12,16,23,38],16),sort:()=>bubble([6,2,8,3,5]),cpu:()=>schedule([4,3,6,2])};
const showNames={binary:"Binary search",sort:"Bubble sort",cpu:"FCFS scheduling"};

export default function Landing({onAuth, period, setPeriod}){
  const landingRef=useRef(null);
  const [navOpen,setNavOpen]=useState(false);
  const [heroIndex,setHeroIndex]=useState(0);
  const [show,setShow]=useState({type:"binary",index:0});
  const heroFrame=heroFrames[heroIndex];
  const showFrames=useMemo(()=>samples[show.type](),[show.type]);
  const [scrollMode,setScrollMode]=useState(false);
  const {active:activeSection,stage,previewIndex}=useLandingMotion(landingRef,showFrames.length,scrollMode);
  const showFrame=showFrames[show.index],showMax=Math.max(...showFrame.values,1);
  useEffect(()=>{
    if(scrollMode)setShow(previous=>{const index=Math.min(previewIndex,showFrames.length-1);return previous.index===index?previous:{...previous,index}});
  },[previewIndex,scrollMode,showFrames.length]);
  useEffect(()=>{const media=matchMedia("(prefers-reduced-motion: reduce)");const desktop=matchMedia("(min-width: 900px)");function update(){if(media.matches||!desktop.matches)setScrollMode(false)}media.addEventListener("change",update);desktop.addEventListener("change",update);return()=>{media.removeEventListener("change",update);desktop.removeEventListener("change",update)}},[]);
  function chooseShow(type){setScrollMode(false);setShow({type,index:0})}
  function moveShow(next){setScrollMode(false);setShow(previous=>({...previous,index:next(previous.index)}))}
  const rangeStart=Math.max(0,heroFrame.low??0);
  const rangeEnd=Math.min(heroFrame.values.length-1,heroFrame.high??heroFrame.values.length-1);
  const rangeWidth=Math.max(0,rangeEnd-rangeStart+1)/heroFrame.values.length;
  const rangeTransform="translateX("+(rangeStart/heroFrame.values.length*100)+"%) scaleX("+rangeWidth+")";
  return (
<section id="landing" ref={landingRef}>
<header className="publicnav"><a className="publicbrand" href="#home"><span className="workspace-wordmark">yukti<span>.</span></span></a><button className="public-menu" aria-label="Toggle navigation" aria-expanded={navOpen} onClick={()=>setNavOpen(!navOpen)}>Menu</button><nav aria-label="Main navigation" className={navOpen?"is-open":""} onClick={()=>setNavOpen(false)}><a href="#home">Home</a><a href="#experience" className={activeSection==="experience"?"is-current":undefined} aria-current={activeSection==="experience"?"location":undefined}>Visual lab</a><a href="#method" className={activeSection==="method"?"is-current":undefined} aria-current={activeSection==="method"?"location":undefined}>Study plan</a><a href="#subjects" className={activeSection==="subjects"?"is-current":undefined} aria-current={activeSection==="subjects"?"location":undefined}>Curriculum</a></nav><div className="publicactions"><button className="plain" data-auth="signin" onClick={()=>onAuth("signin")}>Sign in</button><button className="publicbutton" data-auth="create" onClick={()=>onAuth("create")}>Create workspace <span>↗</span></button></div></header>
<section className="landinghero" id="home">
  <div className="hero-copy">
    <h1>Prepare for placements.</h1>
    <div className="hero-intro">
      <p>Build engineering knowledge, practise technical concepts and prepare for interviews with a study plan matched to your branch.</p>
      <div className="heroactions"><button className="publicbutton accent" data-auth="create" onClick={()=>onAuth("create")}>Create my study plan <span>↗</span></button></div>
    </div>
  </div>
  <div className="hero-mosaic">
    <div className="hero-art" aria-label="Interactive binary search preview">
      <div className="lab-window"><div className="depth-glow" aria-hidden="true"/>
        <div className="windowbar"><div className="lab-window-label"><span className="lab-dot"></span>Visual lab</div><span>binary-search.js</span><span>JavaScript</span></div>
        <div className="hero-demo">
          <div className="algorithm-canvas">
            <div className="demo-top"><b>Binary search</b><span>Target <strong>16</strong></span></div>
            <div className="visual-viewport"><div className="array-bracket" aria-hidden="true"/><div className="range-highlight" aria-hidden="true" style={{transform:rangeTransform,opacity:rangeWidth?1:0}}/><div className="hero-array" id="heroArray">{heroFrame.values.map((value,i)=><div key={i} className={[heroFrame.active.includes(i)?"active":"",heroFrame.found.includes(i)?"found":"",(i<heroFrame.low||i>heroFrame.high)?"dim":""].filter(Boolean).join(" ")}><b>{value}</b><small>{i}</small></div>)}</div></div>
            <div className="hero-indexes"><span>Sorted array</span><span id="heroStep">Step {heroIndex+1} of {heroFrames.length}</span></div>
          </div>
          <div className="algorithm-code"><div className="editor-label"><span>binary-search.js</span><span>JS</span></div>
            <div className="demo-code"><span>while (low &lt;= high) &#123;</span><span data-demo-line="mid" className={heroFrame.found.length?"":"code-highlight"}> &nbsp; const mid = Math.floor((low + high) / 2);</span><span data-demo-line="match" className={heroFrame.found.length?"code-highlight":""}> &nbsp; if (a[mid] === target) return mid;</span><span> &nbsp; if (a[mid] &lt; target) low = mid + 1;</span><span> &nbsp; else high = mid - 1;</span><span>&#125;</span></div>
          </div>
        </div>
        <div className="demo-footer"><p id="heroMessage" aria-live="polite">{heroFrame.message}</p><button id="heroNext" aria-label="Next search step" onClick={()=>setHeroIndex(i=>(i+1)%heroFrames.length)}>{heroIndex===heroFrames.length-1?"Replay ↻":"Next step →"}</button></div>
      </div>
    </div>
    <aside className="hero-rail" aria-label="Explore preparation tools">
      <a className="journey-tile" href="#method">
        <span className="rail-arrow" aria-hidden="true">↗</span>
        <div><h2>Adaptive study plans</h2><p>Prepare at your own pace.</p></div>
        <div className="rail-steps" aria-hidden="true"><div><i></i><span>Foundations</span></div><div className="rail-active"><i></i><span>Your branch</span></div><div><i></i><span>Interview prep</span></div></div>
      </a>
      <a className="curriculum-tile" href="#subjects">
        <span className="rail-arrow" aria-hidden="true">↗</span>
        <div className="curriculum-icons" aria-hidden="true"><span>⌘</span><span>▣</span><span>⌁</span><span>▦</span></div>
        <h2>Branch-specific learning</h2><p>Personalised after sign-in.</p>
      </a>
    </aside>
  </div>
</section>
<section className="public-section intro-public" id="experience">
  <div className="section-lead" data-reveal><h2>Code you can actually see.</h2><p>Change inputs, rewind execution and inspect each decision. Work through a concept before attempting the next problem.</p></div>
  <div className={"feature-track"+(scrollMode?" is-pinned":"")}><div className="feature-stage" data-reveal>
    <div className="showcase-tabs"><button className={"show-tab "+(show.type==="binary"?"active":"")} data-showcase="binary" aria-pressed={show.type==="binary"} onClick={()=>chooseShow("binary")}>Binary search</button><button className={"show-tab "+(show.type==="sort"?"active":"")} data-showcase="sort" aria-pressed={show.type==="sort"} onClick={()=>chooseShow("sort")}>Sorting</button><button className={"show-tab "+(show.type==="cpu"?"active":"")} data-showcase="cpu" aria-pressed={show.type==="cpu"} onClick={()=>chooseShow("cpu")}>CPU scheduling</button><button id="scrollMode" className={"scroll-mode "+(scrollMode?"enabled":"")} aria-pressed={scrollMode} onClick={()=>setScrollMode(value=>!value)}><span aria-hidden="true" className="scroll-mode-dot"/>{scrollMode?"Scroll to animate":"Enable scroll animation"}</button></div>
    <div className="scene-meter" data-scroll={scrollMode} aria-hidden="true" style={{"--manual-progress":showFrames.length>1?show.index/(showFrames.length-1):0}}><span/></div><div className="showcase-content"><div className="showcase-visual"><div className="showcase-scene" id="showcaseVisual">{showFrame.values.map((value,i)=><div key={show.type+"-"+i} className={"show-bar "+(showFrame.active.includes(i)?"active ":"")+(showFrame.found.includes(i)?"found":"")}><div style={{height:Math.max(18,Math.round(145*value/showMax))+"px"}}><b>{value}</b></div><small>{show.type==="cpu"?"P"+(i+1):i}</small></div>)}</div></div><div className="showcase-left"><span id="showcaseCaption">{showNames[show.type]} · {show.index+1} / {showFrames.length}</span><h3 id="showcaseMessage" aria-live={scrollMode?"off":"polite"}>{showFrame.message}</h3><div className="showcase-controls"><button id="showcasePrev" className="plain" disabled={show.index===0} onClick={()=>moveShow(i=>Math.max(0,i-1))}>← Previous</button><button id="showcaseNext" className="publicbutton" onClick={()=>moveShow(i=>(i+1)%showFrames.length)}>{show.index===showFrames.length-1?"Replay ↻":"Next step →"}</button></div></div></div>
  </div></div>
</section>
<section id="method" className="method-section"><div className="public-section method-inner"><div data-reveal><h2>Make time for the gaps.</h2><p>Choose your available time. Study the fundamentals, review mistakes and build toward advanced topics.</p><div className="method-tabs"><button data-period="12" className={"show-tab "+(period===12?"active":"")} onClick={()=>setPeriod(12)} aria-pressed={period===12}>12 months</button><button data-period="6" className={"show-tab "+(period===6?"active":"")} onClick={()=>setPeriod(6)} aria-pressed={period===6}>6 months</button><button data-period="3" className={"show-tab "+(period===3?"active":"")} onClick={()=>setPeriod(3)} aria-pressed={period===3}>3 months</button><button data-period="1" className={"show-tab "+(period===1?"active":"")} onClick={()=>setPeriod(1)} aria-pressed={period===1}>30 days</button></div><button className="publicbutton accent" data-auth="create" onClick={()=>onAuth("create")}>Build my plan ↗</button><div className="method-chapters"><article data-chapter="0" className={stage===0?"is-active":""}><h3>Set a realistic pace</h3><p>Choose your timeline and available study minutes.</p></article><article data-chapter="1" className={stage===1?"is-active":""}><h3>Review the mistakes</h3><p>Incorrect quiz answers add a priority review to your next study session.</p></article><article data-chapter="2" className={stage===2?"is-active":""}><h3>Recall it again later</h3><p>Successful recall moves the next review farther into the future.</p></article></div></div><div className="plan-preview" data-reveal data-stage={stage}><div className="preview-head"><b id="periodLabel">{period===1?"30-day roadmap":period+"-month roadmap"}</b><span id="periodWeeks">{Math.ceil(period*30.4375/7)} weeks</span></div><div className="preview-row"><i>01</i><div><b>Foundations</b><small>Study essential concepts</small></div></div><div className="preview-row current"><i>02</i><div><b>Branch-specific topics</b><small>Notes, interactive models and practice</small></div><span>Current</span></div><div className="preview-review"><b>↻ &nbsp; Revision inserted</b><p>A topic to revisit · 10 min</p></div><div className="preview-row"><i>03</i><div><b>Advanced topics</b><small>Applied technical concepts</small></div></div><div className="preview-row"><i>04</i><div><b>Placement preparation</b><small>Projects and employer tracks</small></div></div></div></div></section>
<section id="subjects" className="public-section"><div className="section-lead" data-reveal><h2>Built around your engineering branch.</h2><p>Sign in to access your own curriculum, interactive lessons and role-aligned employer preparation.</p><button className="publicbutton accent" data-auth="create" onClick={()=>onAuth("create")}>Choose my branch ↗</button></div></section>
<section className="final-public"><h2>Ready to make your study plan?</h2><button className="publicbutton accent" data-auth="create" onClick={()=>onAuth("create")}>Open my workspace ↗</button></section>
<footer className="public-footer" id="footer">
  <div className="footer-main" data-reveal>
    <div className="footer-brand">
      <a className="publicbrand" href="#home"><span className="workspace-wordmark">yukti<span>.</span></span></a>
      <p>Personalised engineering placement preparation and interview practice.</p>
      <button className="publicbutton accent" data-auth="create" onClick={()=>onAuth("create")}>Create your workspace ↗</button>
    </div>
    <nav aria-label="Explore Yukti" className="footer-links"><h3>Explore</h3><a href="#experience">Visual Lab</a><a href="#method">Study plans</a><a href="#subjects">Curriculum</a></nav>
    <nav aria-label="Workspace links" className="footer-links"><h3>Workspace</h3><a href="#dashboard">Dashboard</a><a href="#code">Code Studio</a><a href="#resume">Resume builder</a><button data-auth="signin" onClick={()=>onAuth("signin")}>Sign in</button></nav>
    <nav aria-label="Project links" className="footer-links"><h3>Project</h3><a href="README.md" target="_blank" rel="noopener">Documentation ↗</a><a href="LICENSE" target="_blank" rel="noopener">MIT license ↗</a><a href="#sources">Content sources</a></nav>
  </div>
  <div className="footer-bottom"><span>© <span id="footerYear">{new Date().getFullYear()}</span> Yukti</span><span>Open-source placement preparation</span><a className="back-to-top" href="#home">Back to top <span aria-hidden="true">↑</span></a></div>
</footer>
</section>
  );
}

