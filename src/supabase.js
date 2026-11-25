import {createClient} from '@supabase/supabase-js';
const url=import.meta.env.VITE_SUPABASE_URL;
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const configured=Boolean(url && key && !url.includes('YOUR_PROJECT') && !key.includes('YOUR_PUBLISHABLE'));
export const supabase=configured?createClient(url,key):null;
export const fields='id,category,topic,prompt,options,answer,explanation,difficulty,source,archived,updated_at';
export async function fetchBank(){
 let after=null, all=[];
 for(;;){
  let query=supabase.from('questions').select(fields).order('id').limit(500);
  if(after!==null)query=query.gt('id',after);
  const {data,error}=await query;if(error)throw error;
  all.push(...data);if(data.length<500)break;after=data.at(-1).id;
 }
 return all;
}
