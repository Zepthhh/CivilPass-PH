// No client timestamps: use server versions; conflicts never silently overwrite data.
export function decide(local,remote){
 if(!remote)return local.version>0?'conflict':local.dirty?'push':'idle';
 if(local.version===remote.version)return local.dirty?'push':'idle';
 if(local.dirty)return 'conflict';
 return 'pull';
}
export function acknowledged(current,sent,version){return {...current,version,dirty:current.revision!==sent.revision};}
export function chooseConflict(local,remote,choice){return choice==='cloud'?{state:remote?.state??null,version:remote?.version??0,dirty:false,revision:local.revision+1}:{...local,version:remote?.version??0,dirty:true,revision:local.revision+1};}
