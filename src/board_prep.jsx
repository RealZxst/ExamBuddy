'use client';

import { useState, useRef, useCallback, useEffect } from "react";

// ─── DYNAMIC PDF.JS IMPORT (avoids build issues) ─────────────────
let pdfjsLib = null;
async function loadPdfJs() {
  if (!pdfjsLib) {
    const module = await import("pdfjs-dist");
    pdfjsLib = module;
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
  }
  return pdfjsLib;
}

// ─── NCERT CHAPTER DATA (unchanged) ──────────────────────────────
const NCERT = {
  "10th": {
    Science: ["Chemical Reactions and Equations","Acids, Bases and Salts","Metals and Non-metals","Carbon and its Compounds","Periodic Classification of Elements","Life Processes","Control and Coordination","How do Organisms Reproduce?","Heredity and Evolution","Light – Reflection and Refraction","Human Eye and the Colourful World","Electricity","Magnetic Effects of Electric Current","Sources of Energy","Our Environment","Management of Natural Resources"],
    Mathematics: ["Real Numbers","Polynomials","Pair of Linear Equations in Two Variables","Quadratic Equations","Arithmetic Progressions","Triangles","Coordinate Geometry","Introduction to Trigonometry","Some Applications of Trigonometry","Circles","Areas Related to Circles","Surface Areas and Volumes","Statistics","Probability"],
    "Social Science": ["The Rise of Nationalism in Europe","Nationalism in India","The Making of a Global World","The Age of Industrialisation","Print Culture and the Modern World","Resources and Development","Forest and Wildlife Resources","Water Resources","Agriculture","Minerals and Energy Resources","Manufacturing Industries","Lifelines of National Economy","Power Sharing","Federalism","Democracy and Diversity","Gender, Religion and Caste","Popular Struggles and Movements","Political Parties","Outcomes of Democracy","Challenges to Democracy","Development","Sectors of the Indian Economy","Money and Credit","Globalisation and the Indian Economy","Consumer Rights"],
    English: ["A Letter to God","Nelson Mandela: Long Walk to Freedom","Two Stories about Flying","From the Diary of Anne Frank","Glimpses of India","Mijbil the Otter","Madam Rides the Bus","The Sermon at Benares","The Proposal","A Triumph of Surgery","The Thief's Story","The Midnight Visitor","A Question of Trust","Footprints without Feet","The Making of a Scientist","The Necklace","The Hack Driver","Bholi","The Book That Saved the Earth"],
    Hindi: ["सूरदास के पद","राम-लक्ष्मण-परशुराम संवाद","सवैया और कवित्त","आत्मकथ्य","उत्साह और अट नहीं रही","यह दंतुरहित मुस्कान और फसल","छाया मत छूना","कन्यादान","संगतकार","नेताजी का चश्मा","बालगोबिन भगत","लखनवी अंदाज़","मानवीय करुणा की दिव्य चमक","एक कहानी यह भी","स्त्री शिक्षा के विरोधी कुतर्कों का खण्डन","नौबतखाने में इबादत","संस्कृति","जॉर्ज पंचम की नाक","साना साना हाथ जोड़ि"],
  },
  "11th": {
    Physics: ["Physical World","Units and Measurement","Motion in a Straight Line","Motion in a Plane","Laws of Motion","Work, Energy and Power","System of Particles and Rotational Motion","Gravitation","Mechanical Properties of Solids","Mechanical Properties of Fluids","Thermal Properties of Matter","Thermodynamics","Kinetic Theory","Oscillations","Waves"],
    Chemistry: ["Some Basic Concepts of Chemistry","Structure of Atom","Classification of Elements and Periodicity in Properties","Chemical Bonding and Molecular Structure","States of Matter","Thermodynamics","Equilibrium","Redox Reactions","Hydrogen","The s-Block Elements","The p-Block Elements","Organic Chemistry – Some Basic Principles and Techniques","Hydrocarbons","Environmental Chemistry"],
    Mathematics: ["Sets","Relations and Functions","Trigonometric Functions","Principle of Mathematical Induction","Complex Numbers and Quadratic Equations","Linear Inequalities","Permutations and Combinations","Binomial Theorem","Sequences and Series","Straight Lines","Conic Sections","Introduction to Three Dimensional Geometry","Limits and Derivatives","Mathematical Reasoning","Statistics","Probability"],
    Biology: ["The Living World","Biological Classification","Plant Kingdom","Animal Kingdom","Morphology of Flowering Plants","Anatomy of Flowering Plants","Structural Organisation in Animals","Cell: The Unit of Life","Biomolecules","Cell Cycle and Cell Division","Transport in Plants","Mineral Nutrition","Photosynthesis in Higher Plants","Respiration in Plants","Plant Growth and Development","Digestion and Absorption","Breathing and Exchange of Gases","Body Fluids and Circulation","Excretory Products and their Elimination","Locomotion and Movement","Neural Control and Coordination","Chemical Coordination and Integration"],
    "English (Hornbill)": ["The Portrait of a Lady","We're Not Afraid to Die...","Discovering Tut: the Saga Continues","Landscape of the Soul","The Ailing Planet: the Green Movement's Role","The Browning Version","The Adventure","Silk Road","A Photograph","The Laburnum Top","The Voice of the Rain","Childhood","Father to Son"],
    History: ["From the Beginning of Time","Early Cities","An Empire Across Three Continents","The Central Islamic Lands","Nomadic Empires","The Three Orders","Changing Cultural Traditions","Confrontation of Cultures","The Industrial Revolution","Displacing Indigenous Peoples","Paths to Modernisation"],
  },
  "12th": {
    Physics: ["Electric Charges and Fields","Electrostatic Potential and Capacitance","Current Electricity","Moving Charges and Magnetism","Magnetism and Matter","Electromagnetic Induction","Alternating Current","Electromagnetic Waves","Ray Optics and Optical Instruments","Wave Optics","Dual Nature of Radiation and Matter","Atoms","Nuclei","Semiconductor Electronics","Communication Systems"],
    Chemistry: ["The Solid State","Solutions","Electrochemistry","Chemical Kinetics","Surface Chemistry","General Principles and Processes of Isolation of Elements","The p-Block Elements","The d- and f-Block Elements","Coordination Compounds","Haloalkanes and Haloarenes","Alcohols, Phenols and Ethers","Aldehydes, Ketones and Carboxylic Acids","Amines","Biomolecules","Polymers","Chemistry in Everyday Life"],
    Mathematics: ["Relations and Functions","Inverse Trigonometric Functions","Matrices","Determinants","Continuity and Differentiability","Application of Derivatives","Integrals","Application of Integrals","Differential Equations","Vector Algebra","Three Dimensional Geometry","Linear Programming","Probability"],
    Biology: ["Reproduction in Organisms","Sexual Reproduction in Flowering Plants","Human Reproduction","Reproductive Health","Principles of Inheritance and Variation","Molecular Basis of Inheritance","Evolution","Human Health and Disease","Strategies for Enhancement in Food Production","Microbes in Human Welfare","Biotechnology: Principles and Processes","Biotechnology and its Applications","Organisms and Populations","Ecosystem","Biodiversity and Conservation","Environmental Issues"],
    "English (Flamingo)": ["The Last Lesson","Lost Spring","Deep Water","The Rattrap","Indigo","Poets and Pancakes","The Interview","Going Places","My Mother at Sixty-Six","An Elementary School Classroom in a Slum","Keeping Quiet","A Thing of Beauty","A Roadside Stand","Aunt Jennifer's Tigers"],
    History: ["Bricks, Beads and Bones","Kings, Farmers and Towns","Kinship, Caste and Class","Thinkers, Beliefs and Buildings","Through the Eyes of Travellers","Bhakti–Sufi Traditions","An Imperial Capital: Vijayanagara","Peasants, Zamindars and the State","Kings and Chronicles","Colonialism and the Countryside","Rebels and the Raj","Colonial Cities","Mahatma Gandhi and the Nationalist Movement","Understanding Partition","Framing the Constitution"],
    "Political Science": ["The Cold War Era","The End of Bipolarity","US Hegemony in World Politics","Alternative Centres of Power","Contemporary South Asia","International Organisations","Security in the Contemporary World","Environment and Natural Resources","Globalisation","Challenges of Nation-Building","Era of One-Party Dominance","Politics of Planned Development","India's External Relations","Challenges to the Congress System","Crisis of the Constitutional Order","Rise of Popular Movements","Regional Aspirations","Democratic Upsurge and Coalition Politics","Recent Developments in Indian Politics"],
    Economics: ["Introduction to Macro Economics","National Income Accounting","Money and Banking","Determination of Income and Employment","Government Budget and the Economy","Open Economy Macroeconomics","Introduction to Microeconomics","Theory of Consumer Behaviour","Production and Costs","The Theory of the Firm under Perfect Competition","Market Equilibrium","Non-competitive Markets"],
    "Accountancy": ["Introduction to Accounting","Theory Base of Accounting","Recording of Transactions I","Recording of Transactions II","Bank Reconciliation Statement","Trial Balance and Errors","Depreciation, Provisions and Reserves","Bill of Exchange","Financial Statements – I","Financial Statements – II","Accounts from Incomplete Records","Applications of Computers in Accounting"],
  },
};

const SAMPLE_QS = {
  "10th": {
    Science: {
      2023:[{id:1,q:"Define the term 'refraction of light'. State Snell's law of refraction.",marks:3},{id:2,q:"What is a balanced chemical equation? Why should chemical equations be balanced? Write the balanced equation for: Hydrogen + Oxygen → Water.",marks:5},{id:3,q:"Explain the structure of human heart. What are its four chambers? Describe the flow of blood through the heart.",marks:5},{id:4,q:"What are the advantages of sexual reproduction over asexual reproduction? List any four points.",marks:3},{id:5,q:"A convex lens has a focal length of 10 cm. An object is placed 15 cm from the lens. Find the image distance using the lens formula and state the nature of the image.",marks:5}],
      2022:[{id:1,q:"What is the difference between a physical change and a chemical change? Give two examples of each.",marks:3},{id:2,q:"Explain the process of photosynthesis. Write the chemical equation for photosynthesis. What are the conditions required for photosynthesis?",marks:5},{id:3,q:"Define Ohm's Law. State its limitations. A resistor of 8Ω is connected to a 12V battery. Calculate the current flowing through the circuit.",marks:5}],
    },
    Mathematics: {
      2023:[{id:1,q:"Find the roots of the quadratic equation 2x² − 7x + 3 = 0 using the quadratic formula.",marks:3},{id:2,q:"Prove that √2 is irrational.",marks:3},{id:3,q:"In triangle ABC, right-angled at B, AB = 5 cm and BC = 12 cm. Find sin A, cos A, and tan A.",marks:5},{id:4,q:"The first term of an AP is 5, the last term is 45 and the sum is 400. Find the number of terms and the common difference.",marks:5}],
    },
  },
  "12th": {
    Physics: {
      2023:[{id:1,q:"State Gauss's law in electrostatics. Using Gauss's law, derive an expression for the electric field due to an infinitely long straight uniformly charged wire.",marks:5},{id:2,q:"Explain the working of a transformer with a labelled diagram. Why is the core made of soft iron? Derive the expression for voltage ratio.",marks:5},{id:3,q:"What is the photoelectric effect? State three laws of photoelectric emission and explain them on the basis of Einstein's photoelectric equation.",marks:5},{id:4,q:"Define binding energy of a nucleus. Draw the binding energy per nucleon vs mass number graph and explain its significance.",marks:3}],
    },
    Chemistry: {
      2023:[{id:1,q:"State Kohlrausch's law of independent migration of ions. How is it useful in determining the molar conductivity of a weak electrolyte at infinite dilution?",marks:5},{id:2,q:"Define molarity, mole fraction, and molality. A solution contains 36 g of glucose (MW=180) dissolved in 200 g of water. Calculate the molality.",marks:5},{id:3,q:"What are enantiomers? Explain with the example of lactic acid. What is meant by specific rotation?",marks:3}],
    },
  },
};

// ─── AI CALL (calls your Vercel serverless function) ─────────────
async function callAI(system, userMsg, maxTokens = 1000) {
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ system, userMsg, maxTokens }),
  });
  const data = await res.json();
  return data.content;
}

// ─── PDF/TXT EXTRACTION (uses dynamic import) ────────────────────
async function extractTextFromFile(file) {
  const ext = file.name.split(".").pop().toLowerCase();
  if (ext === "txt") {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }
  if (ext === "pdf") {
    const pdfjs = await loadPdfJs();
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => item.str).join(" ");
      fullText += pageText + "\n\n";
    }
    return fullText;
  }
  if (ext === "docx" || ext === "doc") {
    return `[Word file: ${file.name}]\n\nWord files are partially supported. Please paste the key text content into the box below for best results.`;
  }
  return `[${file.name}] — Please paste the text content manually.`;
}

// ─── STYLES (same as before) ─────────────────────────────────────
const C = {
  bg:"#080e1c", surface:"#0f1829", card:"#131f33", cardHover:"#1a2840",
  border:"rgba(255,255,255,0.07)", borderHover:"rgba(255,255,255,0.13)",
  text:"#eef2ff", muted:"#7a8ea8", faint:"#2d3f57",
  saffron:"#f59e0b", saffronBright:"#fbbf24", saffronDim:"rgba(245,158,11,0.12)",
  blue:"#60a5fa", blueDim:"rgba(96,165,250,0.1)",
  green:"#34d399", greenDim:"rgba(52,211,153,0.1)",
  red:"#f87171", redDim:"rgba(248,113,113,0.1)",
  purple:"#a78bfa", purpleDim:"rgba(167,139,250,0.1)",
};

const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Instrument+Serif:ital@0;1&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{background:${C.bg};color:${C.text};font-family:'Plus Jakarta Sans',sans-serif;-webkit-font-smoothing:antialiased;}
  textarea,input,select{font-family:inherit;outline:none;color:${C.text};}
  button{font-family:inherit;cursor:pointer;}
  ::-webkit-scrollbar{width:4px;height:4px;}
  ::-webkit-scrollbar-track{background:transparent;}
  ::-webkit-scrollbar-thumb{background:${C.faint};border-radius:4px;}
  @keyframes spin{to{transform:rotate(360deg);}}
  @keyframes fadeUp{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
  .fade-up{animation:fadeUp 0.3s ease forwards;}
  ::placeholder{color:${C.faint};}
`;

// ─── REUSABLE UI COMPONENTS ──────────────────────────────────────
function Spinner({ size = 18 }) {
  return <div style={{ width:size, height:size, border:`2px solid ${C.faint}`, borderTopColor:C.saffron, borderRadius:"50%", animation:"spin 0.75s linear infinite", flexShrink:0 }} />;
}

function Pill({ children, color=C.saffron, bg=C.saffronDim, style={} }) {
  return <span style={{ background:bg, color, fontSize:10.5, fontWeight:700, padding:"3px 9px", borderRadius:99, letterSpacing:0.7, ...style }}>{children}</span>;
}

function GlowBtn({ children, onClick, disabled, color=C.saffron, small, style={} }) {
  const [h, setH] = useState(false);
  return (
    <button onClick={onClick} disabled={disabled}
      onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
      style={{ background: disabled?C.faint:h?color:`${color}cc`, color:"#fff", border:"none", borderRadius:9, padding: small?"7px 14px":"10px 22px", fontWeight:600, fontSize: small?13:14, transition:"all 0.2s", opacity:disabled?0.35:1, cursor:disabled?"not-allowed":"pointer", boxShadow:(!disabled&&h)?`0 0 22px ${color}40`:"none", ...style }}>
      {children}
    </button>
  );
}

function Textarea({ value, onChange, placeholder, disabled, minH=130 }) {
  const [f, setF] = useState(false);
  return (
    <textarea value={value} onChange={onChange} placeholder={placeholder} disabled={disabled}
      onFocus={()=>setF(true)} onBlur={()=>setF(false)}
      style={{ width:"100%", minHeight:minH, background:C.surface, border:`1px solid ${f?C.saffron:C.border}`, borderRadius:10, padding:"13px 15px", fontSize:14, lineHeight:1.7, resize:"vertical", transition:"border-color 0.2s", opacity:disabled?0.6:1 }}
    />
  );
}

function Select({ value, onChange, children }) {
  return (
    <select value={value} onChange={onChange}
      style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:8, padding:"8px 12px", fontSize:13, cursor:"pointer" }}>
      {children}
    </select>
  );
}

function AIBox({ text }) {
  if (!text) return null;
  return (
    <div className="fade-up" style={{ marginTop:16, background:C.blueDim, border:`1px solid rgba(96,165,250,0.18)`, borderRadius:13, padding:"18px 20px" }}>
      <div style={{ fontSize:10.5, fontWeight:700, color:C.blue, letterSpacing:1.2, marginBottom:10 }}>✦ AI RESPONSE</div>
      <div style={{ fontSize:14, color:C.text, lineHeight:1.8, whiteSpace:"pre-wrap" }}>{text}</div>
    </div>
  );
}

function Loading({ label="Generating…" }) {
  return <div style={{ display:"flex", alignItems:"center", gap:10, color:C.muted, fontSize:14, padding:"10px 0" }}><Spinner />{label}</div>;
}

function ClassToggle({ value, onChange }) {
  return (
    <div style={{ display:"flex", gap:6 }}>
      {Object.keys(NCERT).map(c => (
        <button key={c} onClick={()=>onChange(c)}
          style={{ padding:"6px 16px", borderRadius:8, border:`1.5px solid ${value===c?C.saffron:C.border}`, background:value===c?C.saffronDim:"transparent", color:value===c?C.saffronBright:C.muted, fontWeight:value===c?700:400, fontSize:13, transition:"all 0.18s" }}>
          Class {c}
        </button>
      ))}
    </div>
  );
}

// ─── PRACTICE TAB ────────────────────────────────────────────────
function PracticeTab() {
  const [cls, setCls] = useState("10th");
  const [sub, setSub] = useState("Science");
  const [yr, setYr] = useState("2023");
  const [idx, setIdx] = useState(0);
  const [ans, setAns] = useState(""); const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(false); const [submitted, setSubmitted] = useState(false);

  const subs = Object.keys(SAMPLE_QS[cls]||{});
  const vs = subs.includes(sub)?sub:subs[0];
  const yrs = Object.keys(SAMPLE_QS[cls]?.[vs]||{});
  const vy = yrs.includes(yr)?yr:yrs[0];
  const qs = SAMPLE_QS[cls]?.[vs]?.[vy]||[];
  const q = qs[idx];
  function reset(){setAns("");setRes(null);setSubmitted(false);}

  async function submit(){
    if(!ans.trim())return; setLoading(true);setSubmitted(true);
    const sys=`You are an expert CBSE board exam evaluator for Class ${cls} ${vs}. Evaluate this ${q.marks}-mark answer.
Return ONLY valid JSON, no markdown:
{"score":number,"verdict":"correct"|"partial"|"incorrect","feedback":"2-3 sentence honest assessment","improvements":["tip1","tip2","tip3"],"explanation":"detailed correct answer if wrong or partial, else empty string"}`;
    const r=await callAI(sys,`Question: ${q.q}\n\nStudent answer: ${ans}`);
    try{setRes(JSON.parse(r.replace(/```json|```/g,"").trim()));}
    catch{setRes({verdict:"error",feedback:r.slice(0,400)});}
    setLoading(false);
  }

  const VM={correct:{c:C.green,bg:C.greenDim,icon:"✓",label:"Correct!"},partial:{c:C.saffron,bg:C.saffronDim,icon:"◑",label:"Partial Credit"},incorrect:{c:C.red,bg:C.redDim,icon:"✗",label:"Needs Work"},error:{c:C.muted,bg:C.faint+"22",icon:"!",label:"Error"}};
  const vm=res?VM[res.verdict]||VM.error:null;

  return (
    <div>
      <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:20,alignItems:"center"}}>
        <ClassToggle value={cls} onChange={c=>{setCls(c);setSub(Object.keys(SAMPLE_QS[c]||{})[0]||"");setIdx(0);reset();}} />
        <Select value={vs} onChange={e=>{setSub(e.target.value);setIdx(0);reset();}}>{subs.map(s=><option key={s}>{s}</option>)}</Select>
        <Select value={vy} onChange={e=>{setYr(e.target.value);setIdx(0);reset();}}>{yrs.map(y=><option key={y}>{y}</option>)}</Select>
      </div>

      {q?(
        <>
          <div style={{background:`linear-gradient(140deg,#162038 0%,#0d1726 100%)`,border:`1px solid ${C.border}`,borderRadius:14,padding:"22px 24px",marginBottom:16,position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:-30,right:-30,width:140,height:140,background:C.saffronDim,borderRadius:"50%",pointerEvents:"none"}}/>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
              <span style={{fontSize:11,color:C.muted,fontWeight:600,letterSpacing:1}}>Q {idx+1} / {qs.length}</span>
              <Pill>{q.marks} Marks</Pill>
            </div>
            <p style={{fontSize:15.5,lineHeight:1.72,color:C.text,fontWeight:500}}>{q.q}</p>
            <div style={{display:"flex",gap:6,marginTop:16}}>
              {[["← Prev",()=>{setIdx(i=>Math.max(i-1,0));reset();},idx===0],["Next →",()=>{setIdx(i=>Math.min(i+1,qs.length-1));reset();},idx===qs.length-1]].map(([l,fn,d])=>(
                <button key={l} onClick={fn} disabled={d} style={{background:"rgba(255,255,255,0.05)",border:"none",color:d?C.faint:C.muted,borderRadius:7,padding:"5px 14px",fontSize:13,cursor:d?"not-allowed":"pointer",opacity:d?0.4:1}}>{l}</button>
              ))}
            </div>
          </div>

          <Textarea value={ans} onChange={e=>setAns(e.target.value)} disabled={submitted}
            placeholder="Write your answer here — aim for the same detail you'd use in the actual exam paper…" minH={160}/>

          {!submitted && <GlowBtn onClick={submit} disabled={!ans.trim()} style={{marginTop:12}}>Submit for AI Review →</GlowBtn>}
          {loading && <div style={{marginTop:14}}><Loading label="Evaluating your answer…"/></div>}

          {res&&!loading&&(
            <div className="fade-up" style={{marginTop:16,border:`1px solid ${vm.c}30`,borderRadius:14,overflow:"hidden"}}>
              <div style={{background:vm.bg,padding:"13px 20px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{fontWeight:700,color:vm.c,fontSize:15}}>{vm.icon} {vm.label}</span>
                {res.score!=null&&<Pill color={vm.c} bg={`${vm.c}20`}>{res.score}/{q.marks}</Pill>}
              </div>
              <div style={{padding:"18px 20px"}}>
                <p style={{fontSize:14,color:C.text,lineHeight:1.75,marginBottom:14}}>{res.feedback}</p>
                {res.improvements?.length>0&&(
                  <div style={{marginBottom:14}}>
                    <div style={{fontSize:10.5,fontWeight:700,color:C.muted,letterSpacing:1.2,marginBottom:10}}>HOW TO IMPROVE</div>
                    {res.improvements.map((imp,i)=>(
                      <div key={i} style={{display:"flex",gap:10,marginBottom:8}}>
                        <span style={{color:C.saffron,fontWeight:800,flexShrink:0,marginTop:2}}>↗</span>
                        <span style={{fontSize:13.5,color:C.text,lineHeight:1.65}}>{imp}</span>
                      </div>
                    ))}
                  </div>
                )}
                {res.explanation&&(
                  <div style={{background:C.blueDim,border:`1px solid rgba(96,165,250,0.2)`,borderRadius:10,padding:"14px 16px",marginBottom:14}}>
                    <div style={{fontSize:10.5,fontWeight:700,color:C.blue,letterSpacing:1.2,marginBottom:8}}>✦ DETAILED EXPLANATION</div>
                    <p style={{fontSize:13.5,color:C.text,lineHeight:1.78}}>{res.explanation}</p>
                  </div>
                )}
                <button onClick={reset} style={{background:"transparent",border:`1px solid ${C.border}`,borderRadius:8,padding:"7px 16px",color:C.muted,fontSize:13,cursor:"pointer"}}>↺ Try Again</button>
              </div>
            </div>
          )}
        </>
      ):(
        <div style={{textAlign:"center",padding:"60px 0",color:C.muted}}>
          <div style={{fontSize:36,marginBottom:12}}>📋</div>
          <p style={{fontSize:15}}>Sample papers for <strong style={{color:C.text}}>{vs}</strong> coming soon.</p>
          <p style={{fontSize:13,marginTop:6}}>Use <strong style={{color:C.saffron}}>NCERT Chapters</strong> tab to study any chapter with AI.</p>
        </div>
      )}
    </div>
  );
}

// ─── NCERT CHAPTERS TAB ──────────────────────────────────────────
function ChaptersTab() {
  const [cls, setCls] = useState("12th");
  const [sub, setSub] = useState("Physics");
  const [sel, setSel] = useState(null);
  const [act, setAct] = useState(null);
  const [out, setOut] = useState("");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const subs = Object.keys(NCERT[cls]||{});
  const vs = subs.includes(sub)?sub:subs[0];
  const allChaps = NCERT[cls]?.[vs]||[];
  const chaps = search ? allChaps.filter(c=>c.toLowerCase().includes(search.toLowerCase())) : allChaps;

  const ACTIONS=[
    {id:"summarize",icon:"📄",label:"Summarize",desc:"Key points for quick revision",color:C.blue},
    {id:"explain",icon:"🔬",label:"Deep Explain",desc:"Simple concept breakdown",color:C.purple},
    {id:"flashcards",icon:"🃏",label:"Flash Cards",desc:"Q&A pairs for memorisation",color:C.saffron},
    {id:"examtips",icon:"🎯",label:"Exam Tips",desc:"What boards ask & how to score",color:C.green},
  ];
  const SYSTEMS={
    summarize:`You are a board exam expert. Summarize the NCERT chapter "${sel}" for Class ${cls} ${vs}. Give 8-10 concise bullet points covering all key concepts, definitions, laws, and formulas. Format clearly with • bullets.`,
    explain:`You are a brilliant teacher known for simple explanations. Explain the NCERT chapter "${sel}" for Class ${cls} ${vs} in clear, student-friendly language. Cover main concepts with examples and analogies. Make it memorable for board exams.`,
    flashcards:`Generate exactly 8 exam-focused flashcard Q&A pairs for the NCERT chapter "${sel}" (Class ${cls} ${vs}). Format each as:\nQ: [question]\nA: [answer]\n\nFocus on definitions, laws, key processes, and formulas that appear in CBSE board exams.`,
    examtips:`You are a CBSE board exam coach. For the chapter "${sel}" (Class ${cls} ${vs}), provide:\n1. Most important topics (with typical mark allocation)\n2. Common question types seen in past board papers\n3. Frequent mistakes students make\n4. Specific tips to score full marks\nBe practical and specific.`,
  };

  async function runAction(id){
    setAct(id);setOut("");setLoading(true);
    const r=await callAI(SYSTEMS[id],`Chapter: ${sel}`,1200);
    setOut(r);setLoading(false);
  }

  return (
    <div>
      <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:16,alignItems:"center"}}>
        <ClassToggle value={cls} onChange={c=>{setCls(c);setSub(Object.keys(NCERT[c]||{})[0]||"");setSel(null);setOut("");setAct(null);setSearch("");}}/>
        <Select value={vs} onChange={e=>{setSub(e.target.value);setSel(null);setOut("");setAct(null);setSearch("");}}>
          {subs.map(s=><option key={s}>{s}</option>)}
        </Select>
      </div>

      <input value={search} onChange={e=>setSearch(e.target.value)} placeholder={`Search in ${vs} chapters…`}
        style={{width:"100%",background:C.surface,border:`1px solid ${C.border}`,borderRadius:9,padding:"9px 14px",fontSize:13,marginBottom:16}}
        onFocus={e=>e.target.style.borderColor=C.saffron} onBlur={e=>e.target.style.borderColor=C.border}/>

      <div style={{display:"grid",gridTemplateColumns:sel?"200px 1fr":"1fr",gap:14,alignItems:"start"}}>
        <div style={{display:"flex",flexDirection:"column",gap:3,maxHeight:520,overflowY:"auto",paddingRight:4}}>
          <div style={{fontSize:10.5,fontWeight:700,color:C.muted,letterSpacing:1.2,marginBottom:6,paddingLeft:4}}>
            {chaps.length} CHAPTERS
          </div>
          {chaps.map((ch,i)=>{
            const globalIdx=allChaps.indexOf(ch);
            return (
              <button key={ch} onClick={()=>{setSel(ch);setOut("");setAct(null);}}
                style={{textAlign:"left",background:sel===ch?C.saffronDim:"transparent",border:`1px solid ${sel===ch?C.saffron:C.border}`,borderRadius:8,padding:"9px 11px",color:sel===ch?C.saffronBright:C.text,fontSize:12.5,cursor:"pointer",transition:"all 0.15s",display:"flex",gap:8,alignItems:"flex-start"}}>
                <span style={{color:C.faint,fontSize:11,fontWeight:600,minWidth:18,marginTop:1,flexShrink:0}}>{globalIdx+1}</span>
                <span style={{lineHeight:1.45}}>{ch}</span>
              </button>
            );
          })}
          {chaps.length===0&&<p style={{color:C.muted,fontSize:13,padding:"12px 4px"}}>No chapters match "{search}"</p>}
        </div>

        {sel?(
          <div className="fade-up">
            <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"15px 18px",marginBottom:14}}>
              <div style={{fontSize:10.5,color:C.muted,fontWeight:700,letterSpacing:1,marginBottom:4}}>SELECTED CHAPTER</div>
              <div style={{fontSize:16.5,fontWeight:700,color:C.text,fontFamily:"'Instrument Serif',serif",lineHeight:1.35}}>{sel}</div>
              <div style={{fontSize:12,color:C.muted,marginTop:3}}>Class {cls} · {vs} · Chapter {allChaps.indexOf(sel)+1}</div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:16}}>
              {ACTIONS.map(a=>(
                <button key={a.id} onClick={()=>runAction(a.id)}
                  style={{textAlign:"left",background:act===a.id?`${a.color}18`:C.surface,border:`1px solid ${act===a.id?a.color:C.border}`,borderRadius:11,padding:"13px 14px",cursor:"pointer",transition:"all 0.2s"}}>
                  <div style={{fontSize:20,marginBottom:5}}>{a.icon}</div>
                  <div style={{fontSize:13,fontWeight:600,color:act===a.id?a.color:C.text}}>{a.label}</div>
                  <div style={{fontSize:11,color:C.muted,marginTop:2,lineHeight:1.4}}>{a.desc}</div>
                </button>
              ))}
            </div>
            {loading&&<Loading/>}
            {out&&!loading&&<AIBox text={out}/>}
          </div>
        ):(
          <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:260,color:C.muted,textAlign:"center",gap:10}}>
            <span style={{fontSize:40}}>📖</span>
            <p style={{fontSize:14,lineHeight:1.6}}>Select a chapter from the list<br/>to get AI-powered study tools</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── FLASHCARDS TAB ──────────────────────────────────────────────
function FlashcardsTab() {
  const [topic,setTopic]=useState("");const [cards,setCards]=useState([]);
  const [loading,setLoading]=useState(false);const [cur,setCur]=useState(0);
  const [flipped,setFlipped]=useState(false);const [known,setKnown]=useState([]);const [rev,setRev]=useState([]);

  async function generate(){
    if(!topic.trim())return;
    setLoading(true);setCards([]);setCur(0);setFlipped(false);setKnown([]);setRev([]);
    const sys=`Generate exactly 8 board-exam flashcards for Indian 10th–12th students.
Return ONLY a JSON array, no markdown, no extra text:
[{"front":"question or term","back":"concise answer or definition"}]
Make them specific, clear, and exam-relevant.`;
    const r=await callAI(sys,`Topic: ${topic}`);
    try{setCards(JSON.parse(r.replace(/```json|```/g,"").trim()));}
    catch{setCards([{front:"Parse error",back:r.slice(0,300)}]);}
    setLoading(false);
  }

  function advance(bucket){
    if(bucket==="known")setKnown(k=>[...k,cur]);else setRev(r=>[...r,cur]);
    setFlipped(false);setTimeout(()=>setCur(c=>c+1),150);
  }

  const done=cards.length>0&&cur>=cards.length;
  const card=cards[cur];
  const progress=cards.length?((cur/cards.length)*100):0;

  return (
    <div>
      <div style={{display:"flex",gap:8,marginBottom:20}}>
        <input value={topic} onChange={e=>setTopic(e.target.value)} onKeyDown={e=>e.key==="Enter"&&generate()}
          placeholder="Enter any topic — e.g. Photosynthesis, Gauss's Law, Arithmetic Progressions, Mughal Empire…"
          style={{flex:1,background:C.surface,border:`1px solid ${C.border}`,borderRadius:9,padding:"10px 14px",fontSize:14}}
          onFocus={e=>e.target.style.borderColor=C.saffron} onBlur={e=>e.target.style.borderColor=C.border}/>
        <GlowBtn onClick={generate} disabled={!topic.trim()||loading}>Generate</GlowBtn>
      </div>
      {loading&&<Loading label="Creating flashcards…"/>}

      {!loading&&card&&!done&&(
        <div>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:C.muted,marginBottom:10}}>
            <span>Card {cur+1} of {cards.length}</span>
            <span>{known.length} known · {rev.length} to review</span>
          </div>
          <div style={{height:3,background:C.surface,borderRadius:2,marginBottom:20}}>
            <div style={{height:3,background:`linear-gradient(90deg,${C.saffron},${C.blue})`,borderRadius:2,width:`${progress}%`,transition:"width 0.35s"}}/>
          </div>
          <div onClick={()=>setFlipped(f=>!f)}
            style={{background:flipped?`linear-gradient(145deg,#162240,#0d1a30)`:C.card,border:`2px solid ${flipped?C.blue+"55":C.saffron+"55"}`,borderRadius:18,minHeight:220,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"36px 28px",cursor:"pointer",transition:"all 0.3s",textAlign:"center",boxShadow:flipped?`0 8px 40px ${C.blue}15`:`0 8px 40px ${C.saffron}12`}}>
            <div style={{fontSize:10.5,fontWeight:700,letterSpacing:1.5,color:flipped?C.blue:C.saffron,marginBottom:16}}>
              {flipped?"ANSWER":"QUESTION — tap to reveal"}
            </div>
            <p style={{fontSize:17,fontWeight:flipped?400:600,color:C.text,lineHeight:1.7,maxWidth:480}}>{flipped?card.back:card.front}</p>
          </div>
          {flipped&&(
            <div className="fade-up" style={{display:"flex",gap:10,marginTop:16,justifyContent:"center"}}>
              <button onClick={()=>advance("review")} style={{flex:1,maxWidth:200,padding:"11px 0",borderRadius:10,border:`1.5px solid ${C.red}40`,background:C.redDim,color:C.red,fontWeight:600,cursor:"pointer",fontSize:14,transition:"all 0.2s"}}>✗ Need to review</button>
              <button onClick={()=>advance("known")} style={{flex:1,maxWidth:200,padding:"11px 0",borderRadius:10,border:`1.5px solid ${C.green}40`,background:C.greenDim,color:C.green,fontWeight:600,cursor:"pointer",fontSize:14,transition:"all 0.2s"}}>✓ Got it!</button>
            </div>
          )}
        </div>
      )}

      {done&&(
        <div className="fade-up" style={{textAlign:"center",padding:"44px 0"}}>
          <div style={{fontSize:48,marginBottom:14}}>🎉</div>
          <h3 style={{color:C.text,fontSize:21,fontFamily:"'Instrument Serif',serif",marginBottom:8}}>Session Complete!</h3>
          <div style={{display:"flex",justifyContent:"center",gap:24,marginBottom:24,fontSize:15}}>
            <span style={{color:C.green,fontWeight:700}}>✓ {known.length} known</span>
            <span style={{color:C.red,fontWeight:700}}>✗ {rev.length} to review</span>
          </div>
          {rev.length>0&&(
            <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"16px 18px",textAlign:"left",maxWidth:420,margin:"0 auto 20px"}}>
              <div style={{fontSize:10.5,fontWeight:700,color:C.saffron,letterSpacing:1.2,marginBottom:10}}>REVIEW THESE AGAIN</div>
              {rev.map(i=><p key={i} style={{fontSize:13,color:C.text,margin:"6px 0",paddingLeft:10,borderLeft:`2px solid ${C.saffron}44`}}>{cards[i].front}</p>)}
            </div>
          )}
          <GlowBtn onClick={()=>{setCur(0);setFlipped(false);setKnown([]);setRev([]);}}>↺ Restart Deck</GlowBtn>
        </div>
      )}
    </div>
  );
}

// ─── AI TOOLS TAB ────────────────────────────────────────────────
function AIToolsTab() {
  const [mode,setMode]=useState("summarize");
  const [input,setInput]=useState(""); const [output,setOutput]=useState("");
  const [loading,setLoading]=useState(false);
  const [fileInfo,setFileInfo]=useState(null); const [fileLoading,setFileLoading]=useState(false);
  const [dragOver,setDragOver]=useState(false);
  const fileRef=useRef();

  const TOOLS=[
    {id:"summarize",icon:"📝",label:"Summarize",sys:`You are a study assistant for Indian board students. Summarize the given content in 7-9 concise bullet points. Focus on key concepts, definitions, and important facts relevant for board exams.`},
    {id:"explain",icon:"💡",label:"Explain Simply",sys:`You are a brilliant teacher. Explain the given concept in simple terms a 15-year-old can understand. Use relatable analogies and clear examples. Keep it memorable and exam-relevant.`},
    {id:"keypoints",icon:"🎯",label:"Key Points",sys:`You are a CBSE board exam coach. Extract the most important exam-ready points from the content. Number them clearly. Highlight definitions, formulas, and board-exam critical facts.`},
    {id:"questions",icon:"❓",label:"Make Questions",sys:`Based on the given content, generate 6 likely board exam questions (mix of 1-mark, 3-mark, and 5-mark). For each question, state the marks. Format clearly and make them realistic board-exam style.`},
    {id:"mindmap",icon:"🗺️",label:"Mind Map",sys:`Create a clear text-based mind map for the given topic. Use indentation to show hierarchy:\n• Main Topic\n  ├─ Branch 1\n  │   ├─ Sub-point\n  │   └─ Sub-point\n  └─ Branch 2\nMake it useful for revision.`},
    {id:"compare",icon:"⚖️",label:"Compare",sys:`Identify key concepts in the given content and compare/contrast them clearly. Use structured formatting with headings. This is useful for 5-mark CBSE difference-type questions.`},
  ];
  const tool=TOOLS.find(t=>t.id===mode);

  async function handleFile(file){
    if(!file)return;
    const ext=file.name.split(".").pop().toLowerCase();
    if(!["pdf","txt","doc","docx"].includes(ext)){alert("Supported formats: PDF, TXT, Word (.doc/.docx)");return;}
    setFileLoading(true);
    setFileInfo({name:file.name,size:(file.size/1024).toFixed(0)+"KB",type:ext.toUpperCase()});
    const text=await extractTextFromFile(file);
    setInput(prev=>prev?prev+"\n\n"+text:text);
    setFileLoading(false);
  }

  const onDrop=useCallback(e=>{e.preventDefault();setDragOver(false);const f=e.dataTransfer.files[0];if(f)handleFile(f);},[]);

  async function run(){
    if(!input.trim())return; setLoading(true);setOutput("");
    const r=await callAI(tool.sys,input,1200);
    setOutput(r);setLoading(false);
  }

  return (
    <div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:20}}>
        {TOOLS.map(t=>(
          <button key={t.id} onClick={()=>{setMode(t.id);setOutput("");}}
            style={{background:mode===t.id?C.saffronDim:C.surface,border:`1px solid ${mode===t.id?C.saffron:C.border}`,borderRadius:11,padding:"12px 8px",cursor:"pointer",textAlign:"center",transition:"all 0.2s"}}>
            <div style={{fontSize:22,marginBottom:5}}>{t.icon}</div>
            <div style={{fontSize:12.5,fontWeight:600,color:mode===t.id?C.saffronBright:C.text}}>{t.label}</div>
          </button>
        ))}
      </div>

      <div onDragOver={e=>{e.preventDefault();setDragOver(true);}} onDragLeave={()=>setDragOver(false)} onDrop={onDrop}
        onClick={()=>fileRef.current.click()}
        style={{border:`2px dashed ${dragOver?C.saffron:C.border}`,borderRadius:12,padding:"16px 20px",textAlign:"center",cursor:"pointer",marginBottom:12,background:dragOver?C.saffronDim:"transparent",transition:"all 0.2s"}}>
        <input ref={fileRef} type="file" accept=".pdf,.txt,.doc,.docx" style={{display:"none"}} onChange={e=>handleFile(e.target.files[0])}/>
        {fileLoading?(
          <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:10,color:C.muted}}><Spinner/>Reading file…</div>
        ):fileInfo?(
          <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:10,flexWrap:"wrap"}}>
            <Pill color={C.blue} bg={C.blueDim}>{fileInfo.type}</Pill>
            <span style={{fontSize:14,color:C.text,fontWeight:500}}>{fileInfo.name}</span>
            <span style={{fontSize:12,color:C.muted}}>{fileInfo.size}</span>
            <button onClick={e=>{e.stopPropagation();setFileInfo(null);setInput("");}} style={{background:"transparent",border:"none",color:C.red,cursor:"pointer",fontSize:18,lineHeight:1}}>×</button>
          </div>
        ):(
          <div>
            <div style={{fontSize:24,marginBottom:6}}>📎</div>
            <div style={{fontSize:13.5,color:C.muted}}>Drop a <strong style={{color:C.text}}>PDF, Word (.docx), or TXT</strong> file here, or click to browse</div>
            <div style={{fontSize:12,color:C.faint,marginTop:4}}>Or paste your text below</div>
          </div>
        )}
      </div>

      <Textarea value={input} onChange={e=>setInput(e.target.value)}
        placeholder={`Paste your notes, chapter text, or any content here to ${tool?.label.toLowerCase()}…`} minH={120}/>

      <div style={{display:"flex",gap:10,marginTop:12,alignItems:"center",flexWrap:"wrap"}}>
        <GlowBtn onClick={run} disabled={!input.trim()||loading}>{tool?.icon} {tool?.label} →</GlowBtn>
        {(input||output)&&<button onClick={()=>{setInput("");setOutput("");setFileInfo(null);}} style={{background:"transparent",border:`1px solid ${C.border}`,borderRadius:8,padding:"9px 14px",color:C.muted,fontSize:13,cursor:"pointer"}}>Clear All</button>}
        {output&&<GlowBtn color={C.purple} small onClick={()=>{const b=new Blob([output],{type:"text/plain"});const u=URL.createObjectURL(b);const a=document.createElement("a");a.href=u;a.download="ai-notes.txt";a.click();}}>⬇ Save Notes</GlowBtn>}
      </div>

      {loading&&<div style={{marginTop:16}}><Loading label={`${tool?.label}ing…`}/></div>}
      {output&&!loading&&<AIBox text={output}/>}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────
const TABS=[
  {id:"practice",icon:"📝",label:"Practice Papers"},
  {id:"chapters",icon:"📚",label:"NCERT Chapters"},
  {id:"flashcards",icon:"🃏",label:"Flashcards"},
  {id:"tools",icon:"⚡",label:"AI Tools"},
];

export default function App() {
  const [tab,setTab]=useState("chapters");
  return (
    <div style={{minHeight:"100vh",background:C.bg}}>
      <style>{GLOBAL_CSS}</style>

      <div style={{position:"sticky",top:0,zIndex:100,background:`${C.bg}f0`,backdropFilter:"blur(16px)",borderBottom:`1px solid ${C.border}`}}>
        <div style={{maxWidth:900,margin:"0 auto",padding:"0 20px"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",paddingTop:14,paddingBottom:0}}>
            <div style={{display:"flex",alignItems:"baseline",gap:10}}>
              <span style={{fontFamily:"'Instrument Serif',serif",fontSize:23,fontWeight:600,color:C.text}}>
                Exam<span style={{color:C.saffron}}>Buddy</span>
              </span>
              <Pill style={{fontSize:9.5}}>BETA</Pill>
            </div>
            <span style={{fontSize:12,color:C.muted}}>CBSE · ICSE · Class 10–12</span>
          </div>
          <div style={{display:"flex",gap:0,marginTop:10,overflowX:"auto"}}>
            {TABS.map(t=>(
              <button key={t.id} onClick={()=>setTab(t.id)}
                style={{display:"flex",alignItems:"center",gap:6,padding:"9px 18px",border:"none",borderBottom:`2px solid ${tab===t.id?C.saffron:"transparent"}`,background:"transparent",color:tab===t.id?C.text:C.muted,fontWeight:tab===t.id?600:400,fontSize:13.5,cursor:"pointer",whiteSpace:"nowrap",transition:"all 0.2s"}}>
                <span style={{fontSize:15}}>{t.icon}</span>{t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{maxWidth:900,margin:"0 auto",padding:"28px 20px 80px"}}>
        {tab==="practice"&&<PracticeTab/>}
        {tab==="chapters"&&<ChaptersTab/>}
        {tab==="flashcards"&&<FlashcardsTab/>}
        {tab==="tools"&&<AIToolsTab/>}
      </div>

      <div style={{textAlign:"center",padding:"14px 0",color:C.faint,fontSize:12,borderTop:`1px solid ${C.border}`}}>
        School-specific custom papers · Coming soon &nbsp;·&nbsp; Powered by Groq AI
      </div>
    </div>
  );
}