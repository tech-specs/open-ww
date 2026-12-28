// Optional local evaluation. No corpus is downloaded, copied into the app or logged.
import { readFileSync } from 'node:fs';
import '../site/words.js';
import '../site/engine.js';
const {lookup,normalize,fold}=globalThis.Words;
if(!process.argv[2]) throw Error('Pass the path of a licensed Latin CoNLL-U test file.');
const cases={Nom:'Nominative',Gen:'Genitive',Dat:'Dative',Acc:'Accusative',Abl:'Ablative',Voc:'Vocative'};
const counts=new Map(), forms=new Map(), times=[];
for(const line of readFileSync(process.argv[2],'utf8').split(/\r?\n/)){
  if(!/^\d+\t/.test(line)) continue;
  const [,raw,lemma,pos,,features]=line.split('\t');
  if(pos==='PUNCT') continue;
  const key=normalize(raw);
  if(!forms.has(key)){
    const start=performance.now();
    forms.set(key,lookup(key,'standard',20));
    times.push(performance.now()-start);
  }
  const hits=forms.get(key);
  if(!counts.has(pos)) counts.set(pos,{tokens:0,lemmaHits:0,eligible:0,combined:0});
  const count=counts.get(pos);
  count.tokens++;
  const matches=hits.filter(h=>fold(h.lemma)===fold(lemma));
  if(matches.length) count.lemmaHits++;
  if(!['NOUN','ADJ'].includes(pos)) continue;
  const f=Object.fromEntries(features.split('|').map(item=>item.split('=')));
  if(!Object.hasOwn(cases,f.Case)||!['Sing','Plur'].includes(f.Number)) continue;
  count.eligible++;
  const label=cases[f.Case]+' '+(f.Number==='Sing'?'singular':'plural');
  const type=pos==='NOUN'?'Noun':'Adjective';
  if(matches.some(h=>h.type===type&&h.matches.some(m=>m.label.startsWith(label)))) count.combined++;
}
console.table(Object.fromEntries(counts));
console.log('Unique inputs',forms.size,'engine p95 ms',times.sort((a,b)=>a-b)[Math.floor(times.length*.95)]);
