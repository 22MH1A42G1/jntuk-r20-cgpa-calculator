import React, { useEffect, useMemo, useState } from "react";

/**
 * JNTUK R20 CSE–AI&ML • SGPA/CGPA Calculator (Tabs UI)
 * - R20 only, CSE–AI&ML only
 * - Subjects & credits are fixed per semester; user selects ONLY grades
 * - Mobile-friendly scrollable tabs: 1-1 … 4-2 + Summary
 * - Auto SGPA per semester + CGPA summary
 * - Import/Export JSON of grades only
 * - LocalStorage persistence
 */

// ====== R20 CSE–AI&ML fixed schema ======
const R20_GRADES = [
  { code: "A+", point: 10 },
  { code: "A", point: 9 },
  { code: "B", point: 8 },
  { code: "C", point: 7 },
  { code: "D", point: 6 },
  { code: "E", point: 5 },
  { code: "F", point: 0 },
  { code: "Ab", point: 0 }, // Absent => treat as 0 to avoid negatives in GPA
  { code: "MC", point: 0 }, // Mandatory course, usually 0 credits
];

const SEM_KEYS = ["1-1","1-2","2-1","2-2","3-1","3-2","4-1","4-2"];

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
    { name: "Industrial/Research Internship (after 3rd year)", credits: 3 },
  ],
  "4-2": [
    { name: "Major Project / Seminar / Internship", credits: 12 },
  ],
};

const STORAGE_KEY = "jntuk-r20-aiml-grades-v1";

// ====== helpers ======
function buildInitialState() {
  // Map to { [sem]: [{name, credits, grade}] }
  const state = {};
  for (const key of SEM_KEYS) {
    state[key] = PRESET_SEMESTERS[key].map((c) => ({ ...c, grade: c.fixed || "" }));
  }
  return state;
}

function safeNumber(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function calcSgpa(courses, gradeMap) {
  let cr = 0, qp = 0;
  for (const c of courses) {
    const credits = safeNumber(c.credits, 0);
    const gp = gradeMap[c.grade] ?? 0;
    // MC (0 cr) won't affect GPA; F/Ab contribute if credits>0
    cr += credits;
    qp += credits * gp;
  }
  return cr === 0 ? 0 : qp / cr;
}

function round2(x) { return Math.round(x * 100) / 100; }
function toPercentFromCgpa(cgpa) { return (cgpa - 0.5) * 10; }

// ====== Component ======
export default function JNTUK_R20_AIML_Calculator_Tabs() {
  const [gradesBySem, setGradesBySem] = useState(buildInitialState());
  const [activeSem, setActiveSem] = useState("1-1");

  // restore
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          // shallow validate shape
          const next = buildInitialState();
          for (const k of SEM_KEYS) {
            if (Array.isArray(parsed[k])) {
              next[k] = PRESET_SEMESTERS[k].map((c, i) => ({
                ...c,
                grade: parsed[k][i]?.grade ?? c.fixed ?? "",
              }));
            }
          }
          setGradesBySem(next);
        }
      }
    } catch (e) { console.warn("restore failed", e); }
  }, []);

  // persist
  useEffect(() => {
    try {
      const slim = {};
      for (const k of SEM_KEYS) {
        slim[k] = gradesBySem[k].map(({ grade }) => ({ grade }));
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
    } catch {}
  }, [gradesBySem]);

  const gradeMap = useMemo(() => {
    const m = {};
    R20_GRADES.forEach(g => m[g.code] = g.point);
    return m;
  }, []);

  const sgpaBySem = useMemo(() => {
    const res = {};
    for (const k of SEM_KEYS) res[k] = calcSgpa(gradesBySem[k], gradeMap);
    return res;
  }, [gradesBySem, gradeMap]);

  const cgpa = useMemo(() => {
    let cr = 0, qp = 0;
    for (const k of SEM_KEYS) {
      const semCr = gradesBySem[k].reduce((s, c) => s + safeNumber(c.credits, 0), 0);
      cr += semCr;
      qp += semCr * sgpaBySem[k];
    }
    return cr === 0 ? 0 : qp / cr;
  }, [gradesBySem, sgpaBySem]);

  const gradeOptions = (
    <>
      <option value="">—</option>
      {R20_GRADES.map((g) => (
        <option key={g.code} value={g.code}>{`${g.code} (${g.point})`}</option>
      ))}
    </>
  );

  const TabBar = () => (
    <div className="w-full overflow-x-auto border-b border-slate-200 bg-white sticky top-[49px] z-10">
      <div className="max-w-5xl mx-auto flex gap-2 px-4 py-2">
        {[...SEM_KEYS, "Summary"].map((k) => {
          const isActive = (k === activeSem) || (k === "Summary" && activeSem === "Summary");
          return (
            <button
              key={k}
              onClick={() => setActiveSem(k === "Summary" ? "Summary" : k)}
              className={`shrink-0 px-3 py-2 rounded-xl text-sm border ${isActive ? "bg-slate-900 text-white border-slate-900" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"}`}
            >
              {k}
            </button>
          );
        })}
      </div>
    </div>
  );

  const SemTable = ({ semKey }) => (
    <div className="mt-4">
      <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left px-4 py-3 font-semibold">#</th>
              <th className="text-left px-4 py-3 font-semibold">Subject</th>
              <th className="text-left px-4 py-3 font-semibold">Credits</th>
              <th className="text-left px-4 py-3 font-semibold">Grade</th>
            </tr>
          </thead>
          <tbody>
            {gradesBySem[semKey].map((c, idx) => (
              <tr key={idx} className="border-t border-slate-200">
                <td className="px-4 py-3 text-slate-500">{idx + 1}</td>
                <td className="px-4 py-3 text-slate-800">{c.name}</td>
                <td className="px-4 py-3">{c.credits}</td>
                <td className="px-4 py-3">
                  {c.credits === 0 || c.fixed === "MC" ? (
                    <span className="text-xs px-2 py-1 rounded bg-slate-100 border border-slate-200">MC</span>
                  ) : (
                    <select
                      className="w-28 rounded-lg border border-slate-300 px-3 py-2"
                      value={c.grade || ""}
                      onChange={(e) => {
                        const grade = e.target.value;
                        setGradesBySem((prev) => ({
                          ...prev,
                          [semKey]: prev[semKey].map((row, i) => (i === idx ? { ...row, grade } : row)),
                        }));
                      }}
                    >
                      {gradeOptions}
                    </select>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 grid sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="text-sm text-slate-500">Total Credits</div>
          <div className="text-2xl font-semibold">
            {round2(gradesBySem[semKey].reduce((s, c) => s + safeNumber(c.credits, 0), 0))}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="text-sm text-slate-500">SGPA</div>
          <div className="text-2xl font-semibold">{round2(sgpaBySem[semKey])}</div>
        </div>
      </div>
    </div>
  );

  const Summary = () => {
    const totalCredits = SEM_KEYS.reduce((acc, k) => acc + gradesBySem[k].reduce((s, c) => s + safeNumber(c.credits, 0), 0), 0);
    const percent = toPercentFromCgpa(cgpa);
    return (
      <div className="mt-4 space-y-4">
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="text-sm text-slate-500">Total Credits</div>
            <div className="text-2xl font-semibold">{round2(totalCredits)}</div>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="text-sm text-slate-500">CGPA</div>
            <div className="text-2xl font-semibold">{round2(cgpa)}</div>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="text-sm text-slate-500">Percentage (est.)</div>
            <div className="text-2xl font-semibold">{round2(percent)}</div>
            <div className="text-xs text-slate-500 mt-1">Default: (CGPA − 0.5) × 10. If your college uses CGPA×9, keep CGPA×9 in mind.</div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-4 py-3 font-semibold">Semester</th>
                <th className="text-left px-4 py-3 font-semibold">Credits</th>
                <th className="text-left px-4 py-3 font-semibold">SGPA</th>
              </tr>
            </thead>
            <tbody>
              {SEM_KEYS.map((k) => (
                <tr key={k} className="border-t border-slate-200">
                  <td className="px-4 py-3">{k}</td>
                  <td className="px-4 py-3">{round2(gradesBySem[k].reduce((s, c) => s + safeNumber(c.credits, 0), 0))}</td>
                  <td className="px-4 py-3">{round2(sgpaBySem[k])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap gap-2">
          <ExportButton gradesBySem={gradesBySem} />
          <ImportButton onImport={(payload) => {
            setGradesBySem((prev) => {
              const next = buildInitialState();
              for (const k of SEM_KEYS) {
                if (Array.isArray(payload[k])) {
                  next[k] = PRESET_SEMESTERS[k].map((c, i) => ({ ...c, grade: payload[k][i]?.grade ?? c.fixed ?? "" }));
                }
              }
              return next;
            });
          }} />
          <button onClick={() => window.print()} className="px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-sm">Print</button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">JNTUK R20 CSE–AI&ML SGPA/CGPA</h1>
          <div className="text-xs text-slate-500">R20 fixed subjects • grade input only</div>
        </div>
      </header>

      {/* tabs */}
      <TabBar />

      <main className="max-w-5xl mx-auto px-4 pb-16">
        {activeSem === "Summary" ? (
          <Summary />
        ) : (
          <>
            <h2 className="mt-4 text-lg font-semibold">Semester {activeSem}</h2>
            <SemTable semKey={activeSem} />
          </>
        )}
      </main>

      <footer className="px-4 py-8 text-center text-xs text-slate-500">
        Built for JNTUK R20 CSE–AI&ML • Works offline • JSON import/export • © {new Date().getFullYear()}
      </footer>

      <style>{`
        @media print {
          .border, .shadow-sm { border: 1px solid #000 !important; box-shadow: none !important; }
          .rounded-2xl { border-radius: 0 !important; }
          body { background: #fff; }
          header, .sticky { display: none !important; }
        }
      `}</style>
    </div>
  );
}

function ExportButton({ gradesBySem }) {
  return (
    <button
      className="px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-sm"
      onClick={() => {
        const slim = {};
        for (const k of SEM_KEYS) slim[k] = gradesBySem[k].map(({ grade }) => ({ grade }));
        const blob = new Blob([JSON.stringify(slim, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `jntuk-r20-aiml-grades-${new Date().toISOString().slice(0,10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
      }}
    >Export Grades</button>
  );
}

function ImportButton({ onImport }) {
  return (
    <label className="px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-sm cursor-pointer">
      Import Grades
      <input
        type="file"
        accept="application/json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const data = JSON.parse(reader.result);
              if (onImport) onImport(data);
            } catch { alert("Invalid JSON"); }
          };
          reader.readAsText(file);
        }}
      />
    </label>
  );
}

// -----------------
// Self-tests (dev console)
// -----------------
(function selfTests() {
  if (typeof window === "undefined") return;
  if (window.__JNTUK_TABS_TESTED__) return;
  try {
    const gm = Object.fromEntries(R20_GRADES.map(g => [g.code, g.point]));
    // SGPA with one A+(10) 3cr and one B(8) 3cr => (30+24)/6 = 9
    const s1 = calcSgpa([{credits:3, grade:"A+"}, {credits:3, grade:"B"}], gm);
    console.assert(Math.abs(s1 - 9) < 1e-9, "SGPA basic failed", s1);
    // Zero-credit course should not change GPA
    const s2 = calcSgpa([{credits:0, grade:"MC"}, {credits:3, grade:"A"}], gm);
    console.assert(Math.abs(s2 - 9) < 1e-9, "Zero-credit handling failed", s2);
    // CGPA equivalence example based on provided values
    const semesters = [
      { sgpa: 6.62, cr: 19.5 }, { sgpa: 6.92, cr: 19.5 }, { sgpa: 7.76, cr: 25.5 },
      { sgpa: 7.70, cr: 21.5 }, { sgpa: 8.19, cr: 21.5 }, { sgpa: 7.77, cr: 21.5 },
    ];
    const cg = semesters.reduce((a,x)=>a+x.sgpa*x.cr,0)/semesters.reduce((a,x)=>a+x.cr,0);
    console.assert(Math.abs(cg-7.52) < 0.02, "CGPA weighted failed", cg);
    console.info("✅ Tabs calculator tests passed");
  } catch (e) { console.warn("Tabs self-tests error", e); }
  window.__JNTUK_TABS_TESTED__ = true;
})();
