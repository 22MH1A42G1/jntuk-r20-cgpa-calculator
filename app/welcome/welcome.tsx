import React, { useEffect, useMemo, useState } from "react";

/**
 * ✅ JNTUK R20 CSE–AI&ML • SGPA/CGPA Calculator (Tabs UI)
 * - R20 only • CSE–AI&ML only
 * - Subjects & credits are fixed; user selects only grades
 * - Auto SGPA & CGPA calculation with correct R20 percentage formula
 * - Import/Export JSON of grades only
 * - LocalStorage persistence + Print support
 */

const R20_GRADES = [
  { code: "A+", point: 10 },
  { code: "A", point: 9 },
  { code: "B", point: 8 },
  { code: "C", point: 7 },
  { code: "D", point: 6 },
  { code: "E", point: 5 },
  { code: "F", point: 0 },
  { code: "Ab", point: 0 },
  { code: "MC", point: 0 },
];

const SEM_KEYS = ["1-1","1-2","2-1","2-2","3-1","3-2","4-1","4-2"];

/* ---------------- R20 CSE–AI&ML subjects per semester ---------------- */
const PRESET_SEMESTERS = {
  "1-1": [
    { name: "Communicative English", credits: 3 },
    { name: "Mathematics – I", credits: 3 },
    { name: "Applied Chemistry", credits: 3 },
    { name: "Programming for Problem Solving using C", credits: 3 },
    { name: "Computer Engineering Workshop", credits: 3 },
    { name: "English Communication Skills Lab", credits: 1.5 },
    { name: "Applied Chemistry Lab", credits: 1.5 },
    { name: "PPS using C Lab", credits: 1.5 },
    { name: "Environmental Science (MC)", credits: 0, fixed: "MC" },
  ],
  "1-2": [
    { name: "Mathematics – II", credits: 3 },
    { name: "Applied Physics", credits: 3 },
    { name: "Digital Logic Design", credits: 3 },
    { name: "Python Programming", credits: 3 },
    { name: "Data Structures", credits: 3 },
    { name: "Applied Physics Lab", credits: 1.5 },
    { name: "Python Programming Lab", credits: 1.5 },
    { name: "Data Structures Lab", credits: 1.5 },
    { name: "Constitution of India (MC)", credits: 0, fixed: "MC" },
  ],
  "2-1": [
    { name: "Mathematics – III", credits: 3 },
    { name: "Mathematical Foundations of CS", credits: 3 },
    { name: "Intro to AI & ML", credits: 3 },
    { name: "OOP with Java", credits: 3 },
    { name: "DBMS", credits: 3 },
    { name: "AI & ML Lab", credits: 1.5 },
    { name: "OOPJ Lab", credits: 1.5 },
    { name: "DBMS Lab", credits: 1.5 },
    { name: "Mobile App Development", credits: 2 },
    { name: "Community Service Project (CSP)", credits: 4 },
    { name: "Essence of Indian Traditional Knowledge (MC)", credits: 0, fixed: "MC" },
  ],
  "2-2": [
    { name: "Probability & Statistics", credits: 3 },
    { name: "Computer Organization", credits: 3 },
    { name: "Data Warehousing & Mining", credits: 3 },
    { name: "Formal Languages & Automata Theory", credits: 3 },
    { name: "Managerial Economics & Financial Accountancy", credits: 3 },
    { name: "R Programming Lab", credits: 1.5 },
    { name: "Data Mining using Python Lab", credits: 1.5 },
    { name: "Web Application Development Lab", credits: 1.5 },
    { name: "Natural Language Processing with Python", credits: 2 },
  ],
  "3-1": [
    { name: "Compiler Design", credits: 3 },
    { name: "Operating Systems", credits: 3 },
    { name: "Machine Learning", credits: 3 },
    { name: "Open Elective / Operations Research (JOC)", credits: 3 },
    { name: "Professional Elective-I", credits: 3 },
    { name: "OS & CD Lab", credits: 1.5 },
    { name: "Machine Learning Lab", credits: 1.5 },
    { name: "Skill Oriented Course-III (CI/CD with DevOps)", credits: 2 },
    { name: "Employability Skills-I (MC)", credits: 0, fixed: "MC" },
    { name: "Summer Internship (after 2nd year)", credits: 1.5 },
  ],
  "3-2": [
    { name: "Computer Networks", credits: 3 },
    { name: "Deep Learning", credits: 3 },
    { name: "Design & Analysis of Algorithms", credits: 3 },
    { name: "Professional Elective-II", credits: 3 },
    { name: "Open Elective-II / MEAN Stack JOC", credits: 3 },
    { name: "Computer Networks Lab", credits: 1.5 },
    { name: "Algorithms for Efficient Coding Lab", credits: 1.5 },
    { name: "Deep Learning with Tensorflow Lab", credits: 1.5 },
    { name: "Skill Oriented Course-IV (MEAN/Big Data)", credits: 2 },
    { name: "Employability Skills-II (MC)", credits: 0, fixed: "MC" },
  ],
  "4-1": [
    { name: "Professional Elective-III", credits: 3 },
    { name: "Professional Elective-IV", credits: 3 },
    { name: "Professional Elective-V", credits: 3 },
    { name: "Open Elective-III / API & Microservices (JOC)", credits: 3 },
    { name: "Open Elective-IV / Secure Coding Techniques (JOC)", credits: 3 },
    { name: "Universal Human Values 2", credits: 3 },
    { name: "Skill Oriented Course (ML with Go / MEAN II)", credits: 2 },
    { name: "Industrial / Research Internship (after 3rd year)", credits: 3 },
  ],
  "4-2": [
    { name: "Major Project / Seminar / Internship", credits: 12 },
  ],
};

const STORAGE_KEY = "jntuk-r20-aiml-grades-v2";

/* ---------------- helper functions ---------------- */
function buildInitialState() {
  const s = {};
  for (const k of SEM_KEYS)
    s[k] = PRESET_SEMESTERS[k].map(c => ({ ...c, grade: c.fixed || "" }));
  return s;
}
function safeNumber(v, f = 0) {
  const n = Number(v); return Number.isFinite(n) ? n : f;
}
function calcSgpa(courses, gm) {
  let cr = 0, qp = 0;
  for (const c of courses) {
    const credits = safeNumber(c.credits, 0);
    const gp = gm[c.grade] ?? 0;
    cr += credits; qp += credits * gp;
  }
  return cr === 0 ? 0 : qp / cr;
}
const round2 = x => Math.round(x * 100) / 100;

/** ✅ JNTUK R20 official conversion */
function toPercentFromCgpa(cgpa) {
  return (cgpa * 9.798) - 5.98;
}

/* ---------------- Main Component ---------------- */
export default function JNTUK_R20_AIML_Calculator_Tabs() {
  const [gradesBySem, setGradesBySem] = useState(buildInitialState());
  const [activeSem, setActiveSem] = useState("1-1");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed) return;
      const next = buildInitialState();
      for (const k of SEM_KEYS)
        if (Array.isArray(parsed[k]))
          next[k] = PRESET_SEMESTERS[k].map((c,i)=>({...c,grade:parsed[k][i]?.grade??c.fixed??""}));
      setGradesBySem(next);
    } catch {}
  }, []);

  useEffect(() => {
    const slim = {};
    for (const k of SEM_KEYS)
      slim[k] = gradesBySem[k].map(({ grade }) => ({ grade }));
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(slim)); } catch {}
  }, [gradesBySem]);

  const gradeMap = useMemo(() => Object.fromEntries(R20_GRADES.map(g=>[g.code,g.point])), []);

  const sgpaBySem = useMemo(() => {
    const res = {};
    for (const k of SEM_KEYS) res[k] = calcSgpa(gradesBySem[k], gradeMap);
    return res;
  }, [gradesBySem, gradeMap]);

  const cgpa = useMemo(() => {
    let cr = 0, qp = 0;
    for (const k of SEM_KEYS) {
      const semCr = gradesBySem[k].reduce((s,c)=>s+safeNumber(c.credits,0),0);
      cr += semCr; qp += semCr * sgpaBySem[k];
    }
    return cr===0?0:qp/cr;
  }, [gradesBySem, sgpaBySem]);

  const gradeOptions = (
    <>
      <option value="">—</option>
      {R20_GRADES.map(g=><option key={g.code} value={g.code}>{`${g.code} (${g.point})`}</option>)}
    </>
  );

  const TabBar = () => (
    <div className="w-full overflow-x-auto border-b border-slate-200 bg-white sticky top-[49px] z-10">
      <div className="max-w-5xl mx-auto flex gap-2 px-4 py-2">
        {[...SEM_KEYS,"Summary"].map(k=>{
          const active = k===activeSem||(k==="Summary"&&activeSem==="Summary");
          return(
            <button key={k} onClick={()=>setActiveSem(k==="Summary"?"Summary":k)}
              className={`shrink-0 px-3 py-2 rounded-xl text-sm border ${active?"bg-slate-900 text-white border-slate-900":"bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"}`}>
              {k}
            </button>);
        })}
      </div>
    </div>
  );

  const SemTable = ({semKey})=>(
    <div className="mt-4">
      <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr><th className="px-4 py-3">#</th><th className="px-4 py-3">Subject</th><th className="px-4 py-3">Credits</th><th className="px-4 py-3">Grade</th></tr>
          </thead>
          <tbody>
            {gradesBySem[semKey].map((c,i)=>(
              <tr key={i} className="border-t border-slate-200">
                <td className="px-4 py-3 text-slate-500">{i+1}</td>
                <td className="px-4 py-3">{c.name}</td>
                <td className="px-4 py-3">{c.credits}</td>
                <td className="px-4 py-3">
                  {c.credits===0||c.fixed==="MC"
                    ?<span className="text-xs px-2 py-1 rounded bg-slate-100 border border-slate-200">MC</span>
                    :<select className="w-28 rounded-lg border border-slate-300 px-3 py-2"
                        value={c.grade||""}
                        onChange={e=>{
                          const grade=e.target.value;
                          setGradesBySem(prev=>({...prev,[semKey]:prev[semKey].map((r,j)=>(j===i?{...r,grade}:r))}));
                        }}>
                        {gradeOptions}
                      </select>}
                </td>
              </tr>))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 grid sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white border rounded-2xl shadow-sm">
          <div className="text-sm text-slate-500">Total Credits</div>
          <div className="text-2xl font-semibold">
            {round2(gradesBySem[semKey].reduce((s,c)=>s+safeNumber(c.credits,0),0))}
          </div>
        </div>
        <div className="p-4 bg-white border rounded-2xl shadow-sm">
          <div className="text-sm text-slate-500">SGPA</div>
          <div className="text-2xl font-semibold">{round2(sgpaBySem[semKey])}</div>
        </div>
      </div>
    </div>
  );

  const Summary = ()=>{
    const totalCr=SEM_KEYS.reduce((a,k)=>a+gradesBySem[k].reduce((s,c)=>s+safeNumber(c.credits,0),0),0);
    const percent=toPercentFromCgpa(cgpa);
    return(
      <div className="mt-4 space-y-4">
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="p-4 bg-white border rounded-2xl shadow-sm"><div className="text-sm text-slate-500">Total Credits</div><div className="text-2xl font-semibold">{round2(totalCr)}</div></div>
          <div className="p-4 bg-white border rounded-2xl shadow-sm"><div className="text-sm text-slate-500">CGPA</div><div className="text-2xl font-semibold">{round2(cgpa)}</div></div>
          <div className="p-4 bg-white border rounded-2xl shadow-sm">
            <div className="text-sm text-slate-500">Percentage (est.)</div>
            <div className="text-2xl font-semibold">{round2(percent)}</div>
            <div className="text-xs text-slate-500 mt-1">Formula: (CGPA × 9.798) − 5.98 → 10 CGPA ≈ 92 %, 7.52 CGPA ≈ 67.7 %</div>
          </div>
        </div>

        <div className="rounded-2xl border bg-white overflow-x-auto shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50"><tr><th className="px-4 py-3">Semester</th><th className="px-4 py-3">Credits</th><th className="px-4 py-3">SGPA</th></tr></thead>
            <tbody>{SEM_KEYS.map(k=>(
              <tr key={k} className="border-t border-slate-200">
                <td className="px-4 py-3">{k}</td>
                <td className="px-4 py-3">{round2(gradesBySem[k].reduce((s,c)=>s+safeNumber(c.credits,0),0))}</td>
                <td className="px-4 py-3">{round2(sgpaBySem[k])}</td>
              </tr>))}</tbody>
          </table>
        </div>

        <div className="flex flex-wrap gap-2">
          <ExportButton gradesBySem={gradesBySem}/>
          <ImportButton onImport={payload=>{
            const next=buildInitialState();
            for(const k of SEM_KEYS)
              if(Array.isArray(payload[k]))
                next[k]=PRESET_SEMESTERS[k].map((c,i)=>({...c,grade:payload[k][i]?.grade??c.fixed??""}));
            setGradesBySem(next);
          }}/>
          <button onClick={()=>window.print()} className="px-3 py-2 border rounded-xl hover:bg-slate-100 text-sm">Print</button>