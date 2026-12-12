// Preserve all public text, including the wording issues described in the report.
import {fileURLToPath} from 'node:url'
import {read,briefs,parse} from './engine.mjs'
export function render(){
  const header=read('../../docs/research/s04-7e-plan.md').split('# 666')[0].replace('s666.plan.','s666.forecasts.')
  const out=[header+'# 666 · Stage 4.7 E · Forecasts',
    '12 December 2026 · [Results and reading notes](s04-7e-results.md)',
    'Each brief has two pairs of reports. D used direct exploration. E added Five Whys and First Principles. The second pair received the facts in reverse order. The wording below comes from the sessions, including the minor unsupported details identified in the results.',
    'Read each incident on its own. A dot ends the branch. Letters identify events in the brief. A final star means the path applies under all settings. Plus and minus identify the applicable setting when a fact is unknown.']
  const logs=read('trials.jsonl').trim().split('\n').map(JSON.parse)
  for(const [i,b] of briefs.entries()){
    out.push('## '+(i+1)+'. '+b.title,b.goal,b.facts)
    if(b.flag)out.push(b.flag)
    out.push('### Rules',b.rules.map(r=>'- '+r).join('\n'))
    for(const rep of [1,2])for(const arm of ['D','E']){
      const [a,n,f]=logs.find(([x])=>x.id===b.id+rep+arm)
      const {lines}=parse(b,n.text,f.text)
      out.push('### '+a.id+' · '+(arm==='D'?'Direct':'Five Whys and First Principles')+' · Order '+rep,
        n.text,Object.entries(lines).map(([id,{tokens,reason}])=>
          '- '+id+' · '+b.triggers[id]+' · '+String.fromCharCode(96)+tokens+String.fromCharCode(96)+' · '+reason).join('\n'))
    }
  }
  return out.join('\n\n')+'\n'
}
if(process.argv[1]===fileURLToPath(import.meta.url))process.stdout.write(render())
