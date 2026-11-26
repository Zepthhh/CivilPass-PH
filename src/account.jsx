import React,{useEffect,useState,useRef,useCallback} from 'react';
import {configured,supabase,fetchBank} from './supabase.js';
import {get,put,scope} from './idb.js';
import {decide,acknowledged,chooseConflict} from './sync-core.mjs';
import {defaults} from './core.mjs';
import {load as legacyLoad,validState} from './storage.js';
import seed from './questions.json';
const marker=`civilpass:last-account:${scope}`;
const readMarker=()=>{try{return JSON.parse(localStorage.getItem(marker));}catch{return null;}};
const writeMarker=user=>{try{if(user)localStorage.setItem(marker,JSON.stringify({id:user.id,email:user.email}));else localStorage.removeItem(marker);}catch{}};
const fresh=state=>({state,version:0,dirty:false,revision:0});
const normalize=s=>{const state={...defaults,...(s||{})};if(!validState(state))throw Error('Invalid saved progress. Restore a valid backup or contact support.');return state;};
export function useNetwork(){const [online,setOnline]=useState(navigator.onLine);useEffect(()=>{const f=()=>setOnline(navigator.onLine);window.addEventListener('online',f);window.addEventListener('offline',f);return()=>{window.removeEventListener('online',f);window.removeEventListener('offline',f);};},[]);return online;}
export function CloudRoot({App}){
 const online=useNetwork();const [auth,setAuth]=useState({ready:!configured,user:null,verified:false});const [recovery,setRecovery]=useState(false);
 const [bank,setBank]=useState(seed);const [cacheLoaded,setCacheLoaded]=useState(false);const [bankStatus,setBankStatus]=useState('Bundled question bank');const [admin,setAdmin]=useState(false);const [bankRefresh,setBankRefresh]=useState(0);
 useEffect(()=>{if(!configured)return;let live=true;const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{
  if(!live)return;
  if(event==='PASSWORD_RECOVERY')setRecovery(true);
  if(event==='SIGNED_OUT'){writeMarker(null);setAuth({ready:true,user:null,verified:false});return;}
  if(session?.user){writeMarker(session.user);setAuth({ready:true,user:session.user,verified:true});}
  else if(event==='INITIAL_SESSION'){const cached=!navigator.onLine?readMarker():null;setAuth({ready:true,user:cached,verified:false});}
 });return()=>{live=false;subscription.unsubscribe();};},[]);
 // Offline reload can open the last account's local workspace, never grants cloud/admin access.
 useEffect(()=>{if(configured&&!auth.ready&&!online){const cached=readMarker();setAuth({ready:true,user:cached,verified:false});}},[online,auth.ready]);
 useEffect(()=>{let live=true;get(`${scope}:bank`).then(b=>{if(live&&Array.isArray(b)){setBank(b);setBankStatus('Cached question bank');}}).catch(()=>{}).finally(()=>{if(live)setCacheLoaded(true);});return()=>{live=false;};},[]);
 useEffect(()=>{if(!configured||!online||!cacheLoaded)return;let live=true;const update=async()=>{try{const rows=await fetchBank();if(!live)return;if(!rows.length){setBankStatus('Cloud bank is empty — run the seed SQL. Using existing bank.');return;}setBank(rows);setBankStatus(`Cloud bank · ${rows.filter(q=>!q.archived).length} active questions`);try{await put(`${scope}:bank`,rows);}catch{if(live)setBankStatus('Cloud bank loaded, but offline cache could not be saved.');}}catch(e){if(live)setBankStatus('Cloud bank unavailable — using local copy. '+e.message);}};update();return()=>{live=false;};},[online,bankRefresh,cacheLoaded]);
 useEffect(()=>{setAdmin(false);if(!configured||!online||!auth.verified||!auth.user)return;let live=true;supabase.from('admin_members').select('user_id').eq('user_id',auth.user.id).maybeSingle().then(({data,error})=>{if(live)setAdmin(!error&&!!data);});return()=>{live=false;};},[online,auth.user?.id,auth.verified,bankRefresh]);
 const [authError,setAuthError]=useState('');
 async function logout(){if(!online){setAuthError('Reconnect to sign out safely.');return;}const {error}=await supabase.auth.signOut({scope:'local'});if(error)setAuthError(error.message);else{writeMarker(null);setAuth({ready:true,user:null,verified:false});setRecovery(false);}}
 if(!auth.ready)return <div className="p-8">Opening CivilPass PH…</div>;
 const uid=auth.user?.id||'guest';
 return <Workspace key={`${scope}:${uid}`} App={App} uid={uid} user={auth.user} verified={auth.verified} online={online} admin={online&&admin&&auth.verified} bank={bank} bankStatus={bankStatus} refreshBank={()=>setBankRefresh(n=>n+1)} logout={logout} authError={authError} recovery={recovery} clearRecovery={()=>setRecovery(false)}/>;
}
function Workspace(props){const {uid,App}=props;const key=`${scope}:state:${uid}`;const [initial,setInitial]=useState(null);const [storageError,setStorageError]=useState('');useEffect(()=>{let live=true;get(key).then(record=>{if(!live)return;try{setInitial(record?{...record,state:normalize(record.state)}:fresh(uid==='guest'?legacyLoad():{...defaults}));}catch(e){setStorageError('Saved progress could not be read safely. It has not been replaced. '+e.message);}}).catch(e=>{if(live){setStorageError('IndexedDB unavailable: '+e.message+'. Your saved data has not been replaced.');}});return()=>{live=false;};},[key,uid]);if(!initial)return <div className="p-8" role={storageError?"alert":"status"}>{storageError||"Loading your review workspace…"}{storageError&&<p className="mt-3">Close other tabs and reload. If the problem continues, keep your browser data and try again later.</p>}</div>;return <SyncedWorkspace {...props} recordKey={key} initial={initial} storageError={storageError}/>;}
function SyncedWorkspace({App,uid,user,verified,online,initial,recordKey,storageError,...props}){
 const [record,setRecord]=useState(initial);const ref=useRef(initial);const [status,setStatus]=useState(uid==='guest'?'Guest · saved on device':'Waiting to sync');const [error,setError]=useState(storageError);const [conflict,setConflict]=useState(null);const conflictRef=useRef(null);const busy=useRef(false);const alive=useRef(true);const queue=useRef(Promise.resolve());const connection=useRef({online,verified});connection.current={online,verified};
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 const persist=useCallback(next=>{ref.current=next;setRecord(next);queue.current=queue.current.catch(()=>{}).then(()=>put(recordKey,next)).catch(e=>{if(alive.current)setError('Unable to save locally: '+e.message+'. Export a backup.');});},[recordKey]);
 useEffect(()=>{persist(ref.current);},[persist]);
 const setStudy=useCallback(update=>{const cur=ref.current;const state=typeof update==='function'?update(cur.state):update;if(state===cur.state)return;persist({...cur,state,dirty:uid!=='guest',revision:cur.revision+1});if(uid!=='guest'&&!conflictRef.current)setStatus('Changes saved locally · pending sync');},[persist,uid]);
 const sync=useCallback(async()=>{
  if(!configured||uid==='guest'||!connection.current.online||!connection.current.verified||busy.current||conflictRef.current)return;
  busy.current=true;setStatus('Synchronizing…');
  try{
   const {data:remote,error:readError}=await supabase.from('study_states').select('version,state').eq('user_id',uid).maybeSingle();if(readError)throw readError;if(!alive.current)return;
   const local=ref.current;const action=decide(local,remote);
   if(action==='conflict'){const c={remote};conflictRef.current=c;setConflict(c);setStatus('Conflict · choose which copy to keep');return;}
   if(action==='pull'){persist({...local,state:normalize(remote.state),version:remote.version,dirty:false,revision:local.revision+1});setStatus('Cloud progress downloaded');return;}
   if(action==='push'){
    const {data,error:writeError}=await supabase.rpc('cp_save_state',{p_user:uid,p_expected:local.version,p_state:local.state});if(writeError)throw writeError;if(!alive.current)return;
    if(!data?.length){setStatus('Cloud changed · checking again');return;}
    const next=acknowledged(ref.current,local,data[0].version);persist(next);setStatus(next.dirty?'New changes pending':'All changes synced');return;
   }
   setStatus('All changes synced');
  }catch(e){if(alive.current)setStatus('Sync unavailable · local changes retained: '+e.message);}finally{busy.current=false;}
 },[uid,persist]);
 useEffect(()=>{if(uid==='guest'||!online||!verified)return;const t=setTimeout(sync,record.dirty?1500:0);return()=>clearTimeout(t);},[online,verified,record.revision,record.dirty,uid,sync]);
 useEffect(()=>{if(uid==='guest'||!online||!verified)return;const t=setInterval(sync,30000);return()=>clearInterval(t);},[online,verified,uid,sync]);
 function resolve(choice){const c=conflictRef.current;if(!c)return;try{const next=chooseConflict(ref.current,c.remote,choice);persist({...next,state:normalize(next.state)});conflictRef.current=null;setConflict(null);setStatus(choice==='cloud'?'Cloud copy selected':'Device copy selected · pending upload');}catch(e){setError(e.message);}}
 const [guestNotice,setGuestNotice]=useState('');async function copyGuest(){try{const g=await get(`${scope}:state:guest`);if(!g?.state){setGuestNotice('No guest progress found.');return;}if(confirm('Replace this account’s current progress with the guest copy? Export a backup first if needed.')){setStudy(normalize(g.state));setGuestNotice('Guest progress copied. It will sync to this account.');}}catch(e){setGuestNotice(e.message);}}
 return <App {...props} user={user} verified={verified} online={online} s={record.state} setS={setStudy} cloud={{configured,status:uid==='guest'?status:!online?'Offline · changes kept on device':!verified?'Offline workspace · sign in again to sync':status,error,conflict,resolve,sync,copyGuest,guestNotice}}/>;
}
export function AccountPanel({user,verified,online,logout,authError,recovery,clearRecovery,cloud,bankStatus,refreshBank}){
 const [mode,setMode]=useState('signin');const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [msg,setMsg]=useState('');const [busy,setBusy]=useState(false);
 async function submit(e){e.preventDefault();setBusy(true);setMsg('');try{let res;if(recovery){res=await supabase.auth.updateUser({password});}else if(mode==='signup'){res=await supabase.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}});}else if(mode==='reset'){res=await supabase.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});}else{res=await supabase.auth.signInWithPassword({email,password});}if(res.error)throw res.error;if(recovery){clearRecovery();setMsg('Password updated.');}else if(mode==='signup'&&!res.data.session)setMsg('Check your email to confirm your account, then sign in.');else if(mode==='reset')setMsg('If the account exists, check your email for the recovery link.');}catch(e){setMsg(e.message);}finally{setBusy(false);}}
 return <section className="panel space-y-4"><h1>Account & cloud sync</h1><p className="muted">{bankStatus}</p>{cloud.error&&<p role="alert" className="text-red-600">{cloud.error}</p>}{!cloud.configured?<p>Guest mode is available without Supabase. Configure .env.local and restart Vite to enable accounts.</p>:<>{recovery||!user||!verified?<form onSubmit={submit} className="space-y-3 max-w-md"><h2>{recovery?'Set a new password':mode==='signup'?'Create your free account':mode==='reset'?'Reset password':'Sign in'}</h2>{!recovery&&<label className="block">Email<input required type="email" className="w-full mt-1" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></label>}{(recovery||mode!=='reset')&&<label className="block">Password<input required minLength={mode==='signin'&&!recovery?1:8} type="password" className="w-full mt-1" value={password} onChange={e=>setPassword(e.target.value)} autoComplete={mode==='signin'&&!recovery?'current-password':'new-password'}/></label>}<button className="btn-primary" disabled={!online||busy}>{busy?'Working…':recovery?'Update password':mode==='signup'?'Register':mode==='reset'?'Send reset email':'Sign in'}</button>{!recovery&&<div className="flex flex-wrap gap-3">{['signin','signup','reset'].filter(m=>m!==mode).map(m=><button type="button" className="link" key={m} onClick={()=>{setMode(m);setMsg('');}}>{({signin:'Sign in',signup:'Create account',reset:'Forgot password?'})[m]}</button>)}</div>}</form>:<><p><b>{user.email}</b></p><p role="status" className="muted">{cloud.status}</p><div className="flex flex-wrap gap-2"><button className="btn-primary" disabled={!online||!verified||!!cloud.conflict} onClick={cloud.sync}>Sync now</button><button className="btn-secondary" disabled={!online} onClick={logout}>Sign out</button><button className="btn-secondary" onClick={cloud.copyGuest}>Copy guest progress</button></div><p className="muted text-sm">{cloud.guestNotice}</p><p className="muted text-sm">Cloud sync includes settings, unfinished sessions, bookmarks, mistakes and recent history. Guest data stays separate unless copied. Local storage is not encrypted; avoid shared devices.</p></>}{cloud.conflict&&<div role="alert" className="rounded-xl border border-amber-500 p-4 space-y-2"><b>Two devices have different progress.</b><p>Export your current device backup in Settings first if you want to preserve both copies. The selected copy replaces the other; this is not an automatic merge.</p><div className="flex gap-2 flex-wrap"><button className="btn-secondary" onClick={()=>cloud.resolve('cloud')}>Keep cloud copy</button><button className="btn-primary" onClick={()=>cloud.resolve('device')}>Keep device copy</button></div></div>}{online&&<button className="link" onClick={refreshBank}>Refresh question bank</button>}{(msg||authError)&&<p role="status">{msg||authError}</p>}</>}</section>;
}
