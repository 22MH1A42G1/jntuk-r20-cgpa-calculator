import React from "react";

export function ExportButton({ gradesBySem }) {
  return (
    <button className="px-3 py-2 border rounded-xl" onClick={()=>{
      const slim = {};
      Object.keys(gradesBySem).forEach(k => slim[k] = gradesBySem[k].map(r => ({grade: r.grade})));
      const blob = new Blob([JSON.stringify(slim, null, 2)], {type: "application/json"});
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `jntuk-r20-grades-${new Date().toISOString().slice(0,10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }}>Export Grades</button>
  );
}

export function ImportButton({ onImport }) {
  return (
    <label className="px-3 py-2 border rounded-xl cursor-pointer">
      Import Grades
      <input type="file" accept="application/json" className="hidden" onChange={(e)=>{
        const f = e.target.files?.[0]; if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          try {
            const data = JSON.parse(r.result);
            onImport(data);
          } catch { alert("Invalid JSON"); }
        };
        r.readAsText(f);
      }} />
    </label>
  );
}
