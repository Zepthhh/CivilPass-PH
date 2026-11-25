import {defaults,subjects} from './core.mjs';
const KEY='civilpass-ph-v1';
export function load(){try{const s=JSON.parse(localStorage.getItem(KEY));return {...defaults,...(s||{})};}catch{return {...defaults};}}
export function save(s){try{localStorage.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}}
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
const id=x=>typeof x==='string'&&x.length>0&&x.length<=100;
const ids=x=>Array.isArray(x)&&x.every(id)&&new Set(x).size===x.length;
const level=x=>['professional','subprofessional'].includes(x);
const question=q=>object(q)&&id(q.id)&&Object.hasOwn(subjects,q.category)&&typeof q.topic==='string'&&typeof q.prompt==='string'&&Array.isArray(q.options)&&q.options.length===4&&q.options.every(o=>typeof o==='string')&&integer(q.answer,0,3)&&typeof q.explanation==='string'&&(!q.source||(typeof q.source==='string'&&/^https?:\/\//i.test(q.source)));
const questionSet=h=>h.questions===undefined||(Array.isArray(h.questions)&&h.questions.length===h.ids.length&&h.questions.every((q,i)=>question(q)&&q.id===h.ids[i]));
const answers=(a,list)=>object(a)&&Object.entries(a).every(([k,v])=>list.includes(k)&&integer(v,0,3));
const baseAttempt=h=>object(h)&&id(h.id)&&level(h.level)&&typeof h.mode==='string'&&ids(h.ids)&&h.ids.length>0&&h.ids.length<=200&&questionSet(h)&&answers(h.answers,h.ids);
const history=h=>baseAttempt(h)&&typeof h.date==='string'&&Number.isFinite(Date.parse(h.date))&&integer(h.percent,0,100)&&integer(h.total,1,200)&&integer(h.correct,0,h.total)&&integer(h.answered,0,h.total)&&object(h.breakdown)&&Object.entries(h.breakdown).every(([c,b])=>Object.hasOwn(subjects,c)&&object(b)&&integer(b.total,1,200)&&integer(b.correct,0,b.total));
export function validState(s){return object(s)&&level(s.level)&&typeof s.dark==='boolean'&&typeof s.examDate==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s.examDate)&&Number.isFinite(Date.parse(s.examDate))&&integer(s.goal,1,200)&&ids(s.bookmarks)&&ids(s.mistakes)&&Array.isArray(s.history)&&s.history.length<=150&&s.history.every(history)&&object(s.dayCounts)&&Object.values(s.dayCounts).every(n=>Number.isInteger(n)&&n>=0)&&(s.session===null||baseAttempt(s.session)&&integer(s.session.index,0,s.session.ids.length-1)&&(s.session.deadline===null||Number.isFinite(s.session.deadline)));}
export function validBackup(s,bank){if(!validState(s))return false;const known=new Set([...bank,...s.history.flatMap(h=>h.questions||[]),...(s.session?.questions||[])].map(q=>q.id));return s.history.every(h=>h.ids.every(id=>known.has(id)))&&(!s.session||s.session.ids.every(id=>known.has(id)));}
