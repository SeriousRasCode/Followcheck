export type Kind = 'followers' | 'following';
export type Account = {username:string; timestamp?:number};
export type Dataset = Record<Kind, Account[]>;
export type Tab = 'nonfollowers' | 'mutual' | 'fans' | 'following' | 'followers';
export function kindOf(path:string):Kind|undefined {
 const name=path.split(/[\\/]/).pop()?.toLowerCase() ?? '';
 if (/^followers(?:_\d+)?\.json$/.test(name)) return 'followers';
 if (/^following(?:_\d+)?\.json$/.test(name)) return 'following';
}
function obj(x:unknown):Record<string,unknown>|undefined {return x!==null && typeof x==='object' && !Array.isArray(x) ? x as Record<string,unknown> : undefined;}
function valid(x:unknown):string|undefined {if(typeof x!=='string')return; const s=x.trim().replace(/^@/,'').toLowerCase();return /^[a-z0-9._]{1,30}$/.test(s)?s:undefined;}
function fromHref(x:unknown):string|undefined {if(typeof x!=='string')return;try{const u=new URL(x);if(!['https:','http:'].includes(u.protocol)||!['instagram.com','www.instagram.com'].includes(u.hostname))return;const parts=u.pathname.split('/').filter(Boolean);return parts.length===1?valid(parts[0]):parts.length===2&&parts[0]==='_u'?valid(parts[1]):undefined;}catch{return;}}
export function parseExport(raw:unknown, hint?:Kind):{kind:Kind; accounts:Account[]} {
 const root=obj(raw);const kind=root&&Array.isArray(root.relationships_following)?'following':root&&Array.isArray(root.relationships_followers)?'followers':hint;
 if(!kind)throw new Error('Cannot identify this JSON file. Use the original followers or following filename.');
 if(hint&&hint!==kind)throw new Error('Filename and JSON relationship type disagree.');
 const rows=Array.isArray(raw)?raw:root?.[kind==='followers'?'relationships_followers':'relationships_following'];
 if(!Array.isArray(rows))throw new Error('Unexpected Instagram JSON structure. Choose a followers/following export in JSON format.');
 const accounts:Account[]=[];let invalid=0;
 for(const row of rows){const r=obj(row);if(!r){invalid++;continue;}const entries=Array.isArray(r.string_list_data)?r.string_list_data:[];let found=false;
 for(const entry of entries){const e=obj(entry);if(!e)continue;const username=valid(e.value)??valid(r.title)??fromHref(e.href);if(!username)continue;accounts.push({username,timestamp:typeof e.timestamp==='number'&&Number.isFinite(e.timestamp)?e.timestamp:undefined});found=true;}
 if(!found){const username=valid(r.title);if(username){accounts.push({username});found=true;}}if(!found)invalid++;
 }
 if(invalid)throw new Error(`${invalid} relationship record(s) could not be read. Import stopped to avoid misleading results.`);
 return {kind,accounts:dedupe(accounts)};
}
export function dedupe(accounts:Account[]):Account[]{const map=new Map<string,Account>();for(const a of accounts){const old=map.get(a.username);if(!old||(a.timestamp??0)>(old.timestamp??0))map.set(a.username,a);}return [...map.values()].sort((a,b)=>a.username.localeCompare(b.username));}
export function compare(data:Dataset):Record<Tab,Account[]>{const followers=dedupe(data.followers),following=dedupe(data.following);const f=new Set(followers.map(a=>a.username)),g=new Set(following.map(a=>a.username));return {followers,following,nonfollowers:following.filter(a=>!f.has(a.username)),mutual:following.filter(a=>f.has(a.username)),fans:followers.filter(a=>!g.has(a.username))};}
export function profile(username:string){return `https://www.instagram.com/${encodeURIComponent(username)}/`;}
export function csv(accounts:Account[]):string {const cell=(s:string)=>'"'+s.replace(/"/g,'""')+'"';return '\uFEFFusername,profile_url\r\n'+accounts.map(a=>[cell(a.username),cell(profile(a.username))].join(',')).join('\r\n');}
