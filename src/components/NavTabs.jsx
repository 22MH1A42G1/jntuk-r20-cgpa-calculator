import React from "react";

export default function NavTabs({ active, setActive }) {
  const tabs = ["Semesters", "SGPA", "CGPA", "Account"];
  return (
    <div className="bg-white border-b shadow-sm sticky top-0 z-20">
      <div className="max-w-5xl mx-auto flex gap-2 px-4 py-2">
        {tabs.map(t => {
          const is = t===active;
          return (
            <button key={t}
              onClick={()=>setActive(t)}
              className={`px-3 py-2 rounded-xl text-sm ${is? "bg-slate-900 text-white":"bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100"}`}>
              {t}
            </button>
          );
        })}
      </div>
    </div>
  );
}
