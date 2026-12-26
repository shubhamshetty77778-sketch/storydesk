import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen, Clapperboard, Users, Film, LayoutDashboard, Settings2,
  Plus, Search, Download, Printer, Trash2, Upload, ChevronDown, Menu,
  FileText, Sparkles, MoreHorizontal, PanelLeftClose, CircleHelp
} from "lucide-react";

const starter = {
  title: "The Last Monsoon",
  subtitle: "A story about memory, distance, and coming home.",
  author: "Written by You",
  scenes: [
    { id: 1, heading: "EXT. COASTAL ROAD — DAWN", body: "The road is empty. Rainwater runs in silver threads along the edges. A bus approaches through the mist.\n\nAARAV (28) stands beneath a broken shelter, holding a small cassette recorder.\n\n                    AARAV\n          Some places remember you longer\n          than people do.\n\nHe presses PLAY. A woman’s voice crackles through the speaker.", notes: "Opening image. Establish isolation and the coastal atmosphere." },
    { id: 2, heading: "INT. OLD FAMILY HOUSE — MORNING", body: "The front door sticks. Aarav pushes it open. Dust floats in a blade of sunlight.\n\nOn the wall: a photograph of a younger woman standing beside the sea.\n\nHe places the cassette recorder on the table.", notes: "Introduce the emotional mystery." }
  ],
  characters: [
    { id: 1, name: "Aarav", age: "28", role: "Protagonist", description: "A guarded sound recordist returning to his childhood home." },
    { id: 2, name: "Meera", age: "Voice, 50s", role: "Catalyst", description: "Aarav’s mother, heard through old recordings and memories." }
  ],
  shots: [
    { id: 1, scene: "Scene 1", shot: "Wide establishing", movement: "Slow push-in", framing: "Wide", notes: "Let the landscape breathe." }
  ],
  circle: [
    ["YOU", "Aarav lives away from home."],
    ["NEED", "He receives an old recording."],
    ["GO", "He returns to the coast."],
    ["SEARCH", "He explores the family house."],
    ["FIND", "He discovers a hidden message."],
    ["TAKE", "The truth changes his memory."],
    ["RETURN", "He leaves the house at dawn."],
    ["CHANGE", "He finally makes peace."]
  ]
};

const nav = [
  ["Overview", LayoutDashboard],
  ["Screenplay", FileText],
  ["Scenes", Clapperboard],
  ["Characters", Users],
  ["Shot list", Film],
  ["Story circle", Sparkles]
];

// Inside Claude, pages save files and print differently from a normal website.
const inClaude = typeof window.claude?.use === "function";

async function downloadFile(name, content, type = "text/plain") {
  if (inClaude) {
    const downloads = await window.claude.use("downloads");
    if (!downloads) throw new Error("unavailable");
    await downloads.save({ filename: name, data: content });
    return;
  }
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

// Keeps letters of every language, so a Kannada or Hindi title still gives a proper file name.
const fileName = title => title.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "screenplay";

// Returns a usable project, or null when the data is not a Storydesk project.
function readProject(data) {
  if (!data || typeof data !== "object" || !Array.isArray(data.scenes)) return null;
  const text = v => (v == null ? "" : String(v));
  const rows = (list, fields) => (Array.isArray(list) ? list : []).filter(x => x && typeof x === "object")
    .map((x, i) => ({ ...x, id: x.id ?? `r${i}`, ...Object.fromEntries(fields.map(k => [k, text(x[k])])) }));
  return {
    ...data, title: text(data.title) || "Untitled", subtitle: text(data.subtitle), author: text(data.author),
    scenes: rows(data.scenes, ["heading", "body", "notes"]),
    characters: rows(data.characters, ["name", "age", "role", "description"]),
    shots: rows(data.shots, ["scene", "shot", "movement", "framing", "notes"]),
    circle: starter.circle.map(([name], i) => [name, text(data.circle?.[i]?.[1])])
  };
}

export default function App() {
  const [project, setProject] = useState(() => {
    try { return readProject(JSON.parse(localStorage.getItem("storydesk-project"))) || starter; }
    catch { return starter; }
  });
  const [active, setActive] = useState("Overview");
  const [selectedScene, setSelectedScene] = useState(project.scenes[0]?.id ?? null);
  const [query, setQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth > 650);
  const [notice, setNotice] = useState("");
  const [ask, setAsk] = useState(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const restoreInput = useRef(null);

  useEffect(() => {
    try { localStorage.setItem("storydesk-project", JSON.stringify(project)); setSaveFailed(false); }
    catch { setSaveFailed(true); }
  }, [project]);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 2400);
    return () => clearTimeout(t);
  }, [notice]);

  const update = (key, value) => setProject(p => ({ ...p, [key]: value }));
  const scene = project.scenes.find(s => s.id === selectedScene) || project.scenes[0];

  const openPage = label => { setActive(label); if (window.innerWidth <= 650) setSidebarOpen(false); };
  const openScene = id => { setSelectedScene(id); setActive("Screenplay"); };
  const restoreProject = async e => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    let next = null;
    try { next = readProject(JSON.parse(await file.text())); } catch { /* handled below */ }
    if (!next) return setNotice("That file is not a Storydesk backup");
    setAsk({
      text: `Replace "${project.title}" with "${next.title}" from this backup?`, yes: "Replace",
      run: () => { setProject(next); setSelectedScene(next.scenes[0]?.id ?? null); setActive("Overview"); setNotice("Backup restored"); }
    });
  };

  const addScene = () => {
    const id = Date.now();
    const next = [...project.scenes, { id, heading: "INT. NEW LOCATION — DAY", body: "", notes: "" }];
    update("scenes", next); setSelectedScene(id); setActive("Scenes");
  };
  const addCharacter = () => update("characters", [...project.characters, { id: Date.now(), name: "New character", age: "", role: "Supporting", description: "" }]);
  const addShot = () => update("shots", [...project.shots, { id: Date.now(), scene: `Scene ${project.scenes.length}`, shot: "New shot", movement: "Static", framing: "Medium", notes: "" }]);
  const updateItem = (key, id, field, value) => update(key, project[key].map(x => x.id === id ? { ...x, [field]: value } : x));
  const removeItem = (key, id) => setAsk({
    text: `Delete this ${key.slice(0, -1)}? This cannot be undone.`, yes: "Delete",
    run: () => setProject(p => ({ ...p, [key]: p[key].filter(x => x.id !== id) }))
  });

  const screenplayText = useMemo(() => [
    project.title.toUpperCase(), project.subtitle, project.author, "",
    ...project.scenes.flatMap(s => [s.heading, "", s.body, "", ""])
  ].join("\n"), [project]);

  const save = async (done, ...file) => {
    try { await downloadFile(...file); setNotice(done); }
    catch (e) { setNotice(e?.code === "declined" ? "Download cancelled" : "The download did not work here"); }
  };
  const exportProject = () => save("Project backup exported", `${fileName(project.title)}-project.json`, JSON.stringify(project, null, 2), "application/json");
  const exportScreenplay = () => save("Screenplay exported", `${fileName(project.title)}.txt`, screenplayText);
  // Claude blocks printing, so there we save a page that opens the print window by itself.
  const printScript = () => {
    if (!inClaude) return window.print();
    const css = "@page{margin:25mm 25mm 25mm 38mm}body{font:12pt/1.15 'Courier New','Noto Sans Kannada','Nirmala UI',monospace}.print-title{break-after:page;padding-top:80mm;text-align:center}h1{font:inherit;text-transform:uppercase}h2{font:inherit;font-weight:700;text-transform:uppercase;margin:24pt 0 12pt;break-after:avoid}section>div{white-space:pre-wrap}";
    const page = `<!doctype html><meta charset="utf-8"><title>Screenplay</title><style>${css}</style>${document.querySelector(".print-script").innerHTML}<script>onload=()=>print()<\/script>`;
    save("Open the saved file to print or save as PDF", `${fileName(project.title)}-print.html`, page);
  };

  return <><div className="app-shell">
    <aside className={`sidebar ${sidebarOpen ? "" : "closed"}`}>
      <div className="brand"><div className="brand-mark"><BookOpen size={19}/></div><span>storydesk</span><button className="icon-btn collapse" onClick={() => setSidebarOpen(false)} title="Collapse sidebar"><PanelLeftClose size={17}/></button></div>
      <div className="workspace-label">WORKSPACE <ChevronDown size={13}/></div>
      <button className="project-switch"><span className="project-dot"/> {project.title}<MoreHorizontal size={17}/></button>
      <div className="nav-label">STUDIO</div>
      <nav>{nav.map(([label, Icon]) => <button key={label} className={`nav-item ${active === label ? "active" : ""}`} onClick={() => openPage(label)}><Icon size={17}/><span>{label}</span>{label === "Scenes" && <small>{project.scenes.length}</small>}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="storage-card"><div className="storage-icon"><Sparkles size={16}/></div><strong>Your ideas, organised.</strong><p>Your project is saved automatically in this browser.</p></div>
        <button className="nav-item"><Settings2 size={17}/><span>Preferences</span></button>
        <button className="nav-item"><CircleHelp size={17}/><span>Help & shortcuts</span></button>
        <div className="profile"><div className="avatar">S</div><div><strong>Writer workspace</strong><span>Personal plan</span></div><MoreHorizontal size={17}/></div>
      </div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div className="crumbs"><button className={`mobile-menu icon-btn ${sidebarOpen ? "" : "show"}`} aria-label="Open or close the sidebar" onClick={() => setSidebarOpen(!sidebarOpen)}><Menu size={18}/></button><span>Projects</span><span className="slash">/</span><strong>{project.title}</strong><span className="slash">/</span><span>{active}</span></div>
        <div className="top-actions"><span className={`saved ${saveFailed ? "failed" : ""}`} role="status"><i/> {saveFailed ? "Not saved: download a backup" : "Saved locally"}</span><input ref={restoreInput} type="file" accept=".json,application/json" hidden onChange={restoreProject}/><button className="btn ghost" onClick={() => restoreInput.current.click()}><Upload size={15}/> Restore</button><button className="btn ghost" onClick={exportProject}><Download size={15}/> Backup</button><button className="btn primary" onClick={exportScreenplay}><Download size={15}/> Export script</button></div>
      </header>

      <section className="content">
        {active === "Overview" && <Overview project={project} openScene={openScene} setActive={setActive} setProject={setProject} />}
        {active === "Screenplay" && <Screenplay printScript={printScript} project={project} scene={scene} setProject={setProject} selectedScene={selectedScene} setSelectedScene={setSelectedScene} />}
        {active === "Scenes" && <Scenes project={project} selectedScene={selectedScene} openScene={openScene} addScene={addScene} updateItem={updateItem} removeItem={removeItem} query={query} setQuery={setQuery} />}
        {active === "Characters" && <Characters project={project} addCharacter={addCharacter} updateItem={updateItem} removeItem={removeItem} />}
        {active === "Shot list" && <ShotList project={project} addShot={addShot} updateItem={updateItem} removeItem={removeItem} />}
        {active === "Story circle" && <StoryCircle project={project} setProject={setProject} />}
      </section>
      {notice && <div className="toast">{notice}</div>}
      <footer className="footer"><span>STORYDESK <b>·</b> YOUR WRITING SPACE</span><span>Changes save automatically on this device</span></footer>
    </main>
  </div>
  {ask && <Confirm ask={ask} close={() => setAsk(null)}/>}
  <PrintScript project={project}/></>;
}

function Confirm({ ask, close }) {
  const box = useRef(null);
  useEffect(() => { if (!box.current.open) box.current.showModal(); }, []);
  return <dialog ref={box} className="confirm" onClose={close} aria-label="Please confirm">
    <p>{ask.text}</p>
    <div><button className="btn outline" onClick={close}>Cancel</button><button className="btn primary" onClick={() => { ask.run(); close(); }}>{ask.yes}</button></div>
  </dialog>;
}

// Hidden on screen. This is what Print / PDF prints: a title page, then every scene.
function PrintScript({ project }) {
  return <div className="print-script">
    <div className="print-title"><h1>{project.title}</h1><p>{project.author}</p></div>
    {project.scenes.map((s, i) => <section key={s.id}><h2>{i + 1}. {s.heading}</h2><div>{s.body}</div></section>)}
  </div>;
}

function PageHead({ eyebrow, title, desc, action }) {
  return <div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>;
}

function Overview({ project, openScene, setActive, setProject }) {
  const words = project.scenes.reduce((n, s) => n + (s.body.trim() ? s.body.trim().split(/\s+/).length : 0), 0);
  const progress = Math.min(100, Math.round((project.scenes.filter(s => s.body.trim()).length / Math.max(project.scenes.length, 1)) * 100));
  return <>
    <div className="welcome"><div><div className="eyebrow">YOUR CREATIVE WORKSPACE</div><h1>Make room for<br/><em>the story.</em></h1><p>A focused space to shape an idea into a screenplay.</p></div><div className="welcome-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="art-core"><Clapperboard size={34}/></div><span className="art-caption">IDEA → STORY → SCREEN</span></div></div>
    <div className="project-title-row"><div><div className="eyebrow">CURRENT PROJECT</div><h2>{project.title}</h2><p>{project.subtitle}</p></div><button className="btn outline" onClick={() => setActive("Screenplay")}>Open screenplay <span>↗</span></button></div>
    <div className="stats-grid">
      <Stat label="SCENES" value={project.scenes.length.toString().padStart(2,"0")} note="In your screenplay" icon={<Clapperboard size={17}/>}/>
      <Stat label="CHARACTERS" value={project.characters.length.toString().padStart(2,"0")} note="People in the story" icon={<Users size={17}/>}/>
      <Stat label="WORD COUNT" value={words.toLocaleString()} note="Across all scenes" icon={<FileText size={17}/>}/>
      <Stat label="DRAFT PROGRESS" value={`${progress}%`} note="Scenes with writing" icon={<Sparkles size={17}/>}/>
    </div>
    <div className="overview-grid">
      <div className="panel"><div className="panel-head"><div><div className="eyebrow">KEEP THE MOMENTUM</div><h3>Pick up where you left off</h3></div><button className="text-link" onClick={() => setActive("Scenes")}>All scenes ↗</button></div>
        {project.scenes.slice(0,3).map((s,i)=><button className="scene-row" key={s.id} onClick={() => openScene(s.id)}><span className="scene-number">{String(i+1).padStart(2,"0")}</span><span><strong>{s.heading}</strong><small>{s.body.trim() ? `${s.body.trim().split(/\s+/).length} words` : "No writing yet"}</small></span><span className="row-arrow">↗</span></button>)}
        {!project.scenes.length && <p className="empty">Add your first scene to get started.</p>}
      </div>
      <div className="panel idea-panel"><div className="eyebrow">A NOTE TO YOURSELF</div><h3>What is this story really about?</h3><p>Use this space to keep the central thought of your project close.</p><textarea value={project.subtitle} onChange={e => setProject(p => ({...p, subtitle:e.target.value}))} placeholder="Write the heart of your story…"/><div className="note-foot">PROJECT NOTE <span>Saved automatically</span></div></div>
    </div>
  </>;
}
function Stat({label,value,note,icon}) { return <div className="stat-card"><div className="stat-top"><span>{label}</span>{icon}</div><strong>{value}</strong><small>{note}</small></div>; }

function Screenplay({ printScript, project, scene, setProject, selectedScene, setSelectedScene }) {
  const [format, setFormat] = useState("screenplay");
  const [showScenes, setShowScenes] = useState(true);
  const updateScene = (field, value) => setProject(p => ({...p, scenes:p.scenes.map(s => s.id === scene?.id ? {...s,[field]:value} : s)}));
  if (!scene) return <div className="empty-state"><FileText size={30}/><h2>No scenes yet</h2><p>Create a scene in the Scenes section to start writing.</p></div>;
  return <>
    <PageHead eyebrow="WRITE THE STORY" title="Screenplay" desc="Write freely. Shape the scene one beat at a time." action={<button className="btn outline" onClick={printScript}><Printer size={15}/> Print / PDF</button>}/>
    <div className="editor-toolbar"><div className="segmented"><button className={format==="screenplay"?"chosen":""} onClick={()=>setFormat("screenplay")}>Screenplay</button><button className={format==="plain"?"chosen":""} onClick={()=>setFormat("plain")}>Plain text</button></div><span className="editor-hint">Autosaved · {scene.body.trim() ? scene.body.trim().split(/\s+/).length : 0} words in this scene</span><button className="icon-btn" onClick={()=>setShowScenes(!showScenes)} title="Toggle scene list"><PanelLeftClose size={17}/></button></div>
    <div className={`writing-layout ${showScenes?"":"wide"}`}>
      {showScenes && <div className="scene-rail"><div className="rail-title">SCENES <span>{project.scenes.length}</span></div>{project.scenes.map((s,i)=><button key={s.id} onClick={()=>setSelectedScene(s.id)} className={`rail-scene ${s.id===selectedScene?"selected":""}`}><small>SCENE {String(i+1).padStart(2,"0")}</small><strong>{s.heading}</strong></button>)}</div>}
      <div className="paper-wrap"><div className="paper">
        <input className="scene-heading-input" value={scene.heading} onChange={e=>updateScene("heading",e.target.value)} aria-label="Scene heading"/>
        <textarea className={`script-area ${format==="plain"?"plain":""}`} value={scene.body} onChange={e=>updateScene("body",e.target.value)} placeholder="Begin your scene here…&#10;&#10;Use character names, dialogue, and action lines. Your words are yours."/>
        <div className="paper-bottom"><span>{project.title.toUpperCase()}</span><span>{String(project.scenes.findIndex(s=>s.id===scene.id)+1).padStart(2,"0")}</span></div>
      </div><div className="scene-note"><label>SCENE NOTES</label><textarea value={scene.notes} onChange={e=>updateScene("notes",e.target.value)} placeholder="Intent, subtext, visual ideas, continuity…"/></div></div>
    </div>
  </>;
}

function Scenes({ project, selectedScene, openScene, addScene, updateItem, removeItem, query, setQuery }) {
  const filtered = project.scenes.filter(s => s.heading.toLowerCase().includes(query.toLowerCase()));
  return <>
    <PageHead eyebrow="STRUCTURE YOUR SCRIPT" title="Scenes" desc="A bird’s-eye view of every moment in your story." action={<button className="btn primary" onClick={addScene}><Plus size={16}/> Add scene</button>}/>
    <div className="list-tools"><div className="search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a scene…"/></div><span>{project.scenes.length} scenes total</span></div>
    <div className="scene-list">{filtered.map((s,i)=><div className={`scene-card ${selectedScene===s.id?"focused":""}`} key={s.id}><div className="scene-card-num">{String(project.scenes.indexOf(s)+1).padStart(2,"0")}</div><div className="scene-card-main"><input value={s.heading} onChange={e=>updateItem("scenes",s.id,"heading",e.target.value)} aria-label="Scene heading"/><p>{s.body.trim() ? s.body.trim().replace(/\s+/g," ").slice(0,145) : "This scene is waiting for its first line…"}</p><small>{s.body.trim()?s.body.trim().split(/\s+/).length:0} WORDS</small></div><div className="scene-card-actions"><button className="btn small outline" onClick={()=>openScene(s.id)}>Open scene</button><button className="icon-btn danger" onClick={()=>removeItem("scenes",s.id)} title="Delete scene"><Trash2 size={16}/></button></div></div>)}
      {!filtered.length && <div className="empty-state"><Clapperboard size={28}/><h3>No matching scenes</h3><p>Try another search or add a new scene.</p></div>}</div>
  </>;
}

function Characters({ project, addCharacter, updateItem, removeItem }) {
  return <>
    <PageHead eyebrow="PEOPLE IN YOUR STORY" title="Characters" desc="Build characters with clear wants, contradictions, and histories." action={<button className="btn primary" onClick={addCharacter}><Plus size={16}/> Add character</button>}/>
    <div className="character-grid">{project.characters.map((c,i)=><div className="character-card" key={c.id}><div className="character-top"><div className="character-avatar">{c.name.trim().charAt(0).toUpperCase()||"?"}</div><span>CHARACTER {String(i+1).padStart(2,"0")}</span><button className="icon-btn danger" onClick={()=>removeItem("characters",c.id)}><Trash2 size={15}/></button></div><input className="character-name" value={c.name} onChange={e=>updateItem("characters",c.id,"name",e.target.value)}/><div className="character-fields"><label>ROLE<input value={c.role} onChange={e=>updateItem("characters",c.id,"role",e.target.value)}/></label><label>AGE<input value={c.age} onChange={e=>updateItem("characters",c.id,"age",e.target.value)}/></label></div><label className="description-label">CHARACTER NOTES<textarea value={c.description} onChange={e=>updateItem("characters",c.id,"description",e.target.value)} placeholder="Who are they beneath the surface?"/></label></div>)}
      {!project.characters.length && <div className="empty-state"><Users size={28}/><h3>No characters yet</h3><p>Add the people who bring your story to life.</p></div>}</div>
  </>;
}

function ShotList({ project, addShot, updateItem, removeItem }) {
  return <>
    <PageHead eyebrow="FROM PAGE TO FRAME" title="Shot list" desc="Translate your scenes into a practical visual plan." action={<button className="btn primary" onClick={addShot}><Plus size={16}/> Add shot</button>}/>
    <div className="table-wrap"><table><thead><tr><th>SCENE</th><th>SHOT / DESCRIPTION</th><th>FRAMING</th><th>MOVEMENT</th><th>NOTES</th><th></th></tr></thead><tbody>{project.shots.map(s=><tr key={s.id}><td><input value={s.scene} onChange={e=>updateItem("shots",s.id,"scene",e.target.value)}/></td><td><input value={s.shot} onChange={e=>updateItem("shots",s.id,"shot",e.target.value)}/></td><td><select value={s.framing} onChange={e=>updateItem("shots",s.id,"framing",e.target.value)}>{["Wide","Medium","Close-up","Extreme close-up","Over-the-shoulder","POV","Insert"].map(x=><option key={x}>{x}</option>)}</select></td><td><input value={s.movement} onChange={e=>updateItem("shots",s.id,"movement",e.target.value)}/></td><td><input value={s.notes} onChange={e=>updateItem("shots",s.id,"notes",e.target.value)} placeholder="Visual notes"/></td><td><button className="icon-btn danger" onClick={()=>removeItem("shots",s.id)}><Trash2 size={15}/></button></td></tr>)}</tbody></table>{!project.shots.length && <p className="empty">No shots yet. Add a shot to begin your visual plan.</p>}</div>
  </>;
}

function StoryCircle({ project, setProject }) {
  const prompts = ["YOU","NEED","GO","SEARCH","FIND","TAKE","RETURN","CHANGE"];
  const updateBeat = (i,value) => setProject(p=>({...p,circle:p.circle.map((b,j)=>j===i?[b[0],value]:b)}));
  return <>
    <PageHead eyebrow="STORY STRUCTURE" title="Story circle" desc="A simple eight-beat framework to explore the shape of your story."/>
    <div className="circle-intro"><Sparkles size={17}/><span>Start with a character in a familiar world. Follow the change that takes them somewhere new.</span></div>
    <div className="circle-grid">{prompts.map((p,i)=><div className="beat-card" key={p}><div className="beat-top"><span className="beat-number">0{i+1}</span><span className="beat-name">{p}</span></div><p>{["A character in their comfort zone.","They want something.","They enter an unfamiliar situation.","They adapt and search.","They get what they wanted.","They pay a price for it.","They return to where they began.","They have changed."][i]}</p><textarea value={project.circle?.[i]?.[1]||""} onChange={e=>updateBeat(i,e.target.value)} placeholder="Your story beat…"/></div>)}</div>
  </>;
}