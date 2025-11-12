import React from "react";
import { round2, safeNumber, calcSgpa } from "../utils"; // if separated; else implement locally

export default function SGPAList({ gradesBySem, gradeMap }) {
  return (
    <div className="p-4 space-y-3">
      {Object.keys(gradesBySem).map(k => {
        const credits = gradesBySem[k].reduce((s,c)=>s+safeNumber(c.credits,0),0);
        const sgpa = calcSgpa(gradesBySem[k], gradeMap);
        const percent = (sgpa * 9.798) - 5.98;
        return (
          <div key={k} className="rounded-2xl bg-white border p-4 shadow-sm flex justify-between items-center">
            <div>
              <div className="font-medium">{k} Sem</div>
              <div className="text-sm text-slate-500">Credits: {round2(credits)}</div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-semibold">{round2(sgpa)}</div>
              <div className="text-sm text-slate-500">{round2(percent)}%</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
