import React, { useMemo } from "react";
import { SEM_KEYS, PRESET_SEMESTERS } from "../schema"; // We'll inline schema in App; if keeping separate, import accordingly

// For brevity we'll assume the parent passes gradesBySem, setGradesBySem
export default function Semesters({ gradesBySem, setGradesBySem, activeSem }) {
  // activeSem is like "1-1"
  const sem = activeSem;

  if (!sem) return null;

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold mb-3">Semester {sem}</h2>
      <div className="rounded-2xl bg-white border shadow-sm overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3">Credits</th>
              <th className="px-4 py-3">Grade</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {gradesBySem[sem].map((s, idx)=>(
              <tr key={idx} className="border-t border-slate-200">
                <td className="px-4 py-3">{idx+1}</td>
                <td className="px-4 py-3">{s.name}</td>
                <td className="px-4 py-3">{s.credits}</td>
                <td className="px-4 py-3">
                  {s.credits === 0 || s.fixed === "MC" ? <span className="text-xs px-2 py-1 rounded bg-slate-100">MC</span> :
                    <select value={s.grade} onChange={(e)=> {
                      const v = e.target.value;
                      setGradesBySem(prev => ({...prev, [sem]: prev[sem].map((r,i)=>i===idx?{...r,grade:v}:r)}));
                    }} className="border rounded px-2 py-1">
                      <option value="">—</option>
                      <option value="A+">A+</option>
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="C">C</option>
                      <option value="D">D</option>
                      <option value="E">E</option>
                      <option value="F">F</option>
                      <option value="Ab">Ab</option>
                    </select>
                  }
                </td>
                <td className="px-4 py-3">
                  <button className="text-sm px-2 py-1 mr-2 border rounded" onClick={()=>{
                    // Remove subject
                    setGradesBySem(prev => ({...prev, [sem]: prev[sem].filter((_,i)=>i!==idx)}));
                  }}>Delete</button>
                  <button className="text-sm px-2 py-1 border rounded" onClick={()=>{
                    // Add new subject after this
                    const name = prompt("New subject name");
                    const credits = parseFloat(prompt("Credits (e.g., 3)")) || 3;
                    if (!name) return;
                    setGradesBySem(prev => {
                      const arr = [...prev[sem]];
                      arr.splice(idx+1, 0, {name, credits, grade: ""});
                      return {...prev, [sem]:arr};
                    });
                  }}>Add</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
