import React from "react";

export default function CGPASummary({ gradesBySem, sgpaBySem }) {
  const totalCredits = Object.keys(gradesBySem).reduce((acc,k) => acc + gradesBySem[k].reduce((s,c)=>s+Number(c.credits||0),0), 0);
  const qpSum = Object.keys(gradesBySem).reduce((acc,k) => acc + (gradesBySem[k].reduce((s,c)=>s+Number(c.credits||0),0) * (sgpaBySem[k] || 0)), 0);
  const cgpa = totalCredits === 0 ? 0 : qpSum / totalCredits;
  const percent = (cgpa * 9.798) - 5.98;
  // Award of class
  const award = cgpa >= 7.75 ? "First Class with Distinction" : cgpa >= 6.5 ? "First Class" : cgpa >= 5.5 ? "Second Class" : "Pass";

  return (
    <div className="p-4 space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white border p-6 shadow-sm text-center">
          <div className="text-sm text-slate-500">CGPA Score</div>
          <div className="text-3xl font-bold">{Math.round(cgpa*100)/100}</div>
        </div>
        <div className="rounded-2xl bg-white border p-6 shadow-sm text-center">
          <div className="text-sm text-slate-500">Percentage</div>
          <div className="text-3xl font-bold">{Math.round(percent*100)/100}%</div>
        </div>
      </div>

      <div className="rounded-2xl bg-white border p-6 shadow-sm text-center">
        <div className="text-sm text-slate-500">Award of Class</div>
        <div className="text-xl font-semibold">{award}</div>
      </div>
    </div>
  );
}
