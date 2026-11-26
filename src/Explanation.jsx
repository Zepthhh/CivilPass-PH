import React from 'react';

const approach={
 numerical:'Identify the numbers and the operation requested. Follow the order of operations and check your units.',
 analytical:'Identify the given facts or pattern, then check which option follows from them.',
 verbal:'Identify what the question asks, then compare each choice with its context or meaning.',
 clerical:'Read the instruction carefully and compare the choices character by character or in the required order.',
 general:'Identify the concept being tested and check the answer against a reliable reference when available.'
};

export function Explanation({question:q}){
 const parts=(q.explanation||'').split(/;\s+|(?<=[.!?])\s+(?=[A-Z])/).map(x=>x.trim()).filter(Boolean);
 return <div className="mt-4 rounded-xl border border-brand-100 dark:border-slate-700 bg-white/70 dark:bg-slate-900 p-4">
  <h3 className="font-bold">How to solve it</h3>
  <ol className="list-decimal pl-5 mt-3 space-y-2 text-sm leading-relaxed">
   <li>{approach[q.category]||'Read the question and identify what it asks.'}</li>
   {parts.length?parts.map((part,i)=><li key={i}>{part}</li>):<li>No detailed reasoning is available for this question yet.</li>}
   <li>Compare your work with the listed answer: <b>{q.options[q.answer]}</b>.</li>
  </ol>
  <p className="muted text-xs mt-3">These steps use the question bank’s explanation. Some questions have only a short explanation; verify uncertain answers with a reference.</p>
  {q.source&&<a className="link text-sm mt-2" href={q.source} target="_blank" rel="noreferrer">Check reference ↗</a>}
 </div>;
}
