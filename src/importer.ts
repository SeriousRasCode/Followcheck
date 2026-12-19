import JSZip from 'jszip';
import {kindOf,parseExport,dedupe,type Kind,type Account} from './core.ts';
export type ImportResult = {data:Partial<Record<Kind,Account[]>>; files:Record<Kind,string[]>};
const MAX=100*1024*1024;
export async function importFiles(files:File[]):Promise<ImportResult>{
 const data:Partial<Record<Kind,Account[]>>={};const names:Record<Kind,string[]>={followers:[],following:[]};let total=0;
 function add(name:string,content:string){total+=content.length;if(total>MAX)throw new Error('Relationship JSON exceeds the 100 MB processing limit.');let raw:unknown;try{raw=JSON.parse(content.replace(/^\uFEFF/,''));}catch{throw new Error(`Invalid JSON: ${name}`);}const {kind,accounts}=parseExport(raw,kindOf(name));data[kind]=[...(data[kind]??[]),...accounts];names[kind].push(name);}
 for(const file of files){if(file.size>MAX)throw new Error(`${file.name} exceeds the 100 MB file limit.`);if(/\.zip$/i.test(file.name)){const zip=await JSZip.loadAsync(await file.arrayBuffer());const entries=Object.values(zip.files).filter(e=>!e.dir&&kindOf(e.name));if(!entries.length)throw new Error('No followers/following JSON files found in this ZIP. Request JSON format from Instagram.');for(const entry of entries)add(entry.name,await entry.async('string'));}else if(/\.json$/i.test(file.name)){add(file.name,await file.text());}else throw new Error('Only JSON and ZIP files are supported.');}
 for(const kind of ['followers','following'] as const)if(data[kind])data[kind]=dedupe(data[kind]!);return {data,files:names};
}
