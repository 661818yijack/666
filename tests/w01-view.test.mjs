import {read,days,months,repos} from './w01/flow.mjs'
import {evaluate} from './w01/compare.mjs'
import {runInNewContext} from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'

// Exercise the shipped offline control logic. This DOM stub does not test layout.
test('W01 interactive report matches the evidence across all 432 selections',()=>{
  const html=read('../../docs/research/w01-view.html')
  const {view}=evaluate()
  assert(html.includes(JSON.stringify(view)))
  assert(!/<script\s+src|<iframe|\bfetch\(/i.test(html))
  const js=html.split('<script>')[1].split('</script>')[0]
  const nodes=new Map()
  const create=()=>({
    value:0,clientWidth:350,clientHeight:160,rows:[],children:[],classList:{toggle(){}},
    style:{},attrs:{},setAttribute(k,v){this.attrs[k]=v},add(){},focus(){},scrollIntoView(){},
    append(child){this.children.push(child)},insertRow(){
      const row=create(),button=create()
      row.cells=[create(),create(),create(),create()]
      row.querySelector=()=>button
      this.rows.push(row)
      return row
    }
  })
  const select=k=>{
    if(!nodes.has(k))nodes.set(k,create())
    return nodes.get(k)
  }
  runInNewContext(js,{document:{querySelector:select,createElement:create},window:{addEventListener(){}},Option:function(){}})
  assert.equal(select('#steps').children.length,6)
  assert.equal(select('#order tbody').rows.length,6)
  const pct=(k,n)=>n?(Math.floor((2000*k+n)/(2*n))/10).toFixed(1)+'%':'Unknown'
  let count=0
  for(let m=0;m<months.length;m++)for(let i=0;i<repos.length;i++){
    select('#month').value=m
    select('#month').onchange()
    select('#order tbody').rows[i].querySelector('button').onclick()
    assert.equal(+select('#project').value,i)
    const v=view.rows.find(x=>x.repo===i&&x.month===m)
    for(let j=0;j<days.length;j++){
      select('#steps').children[j].onclick()
      const code=select('#compare tbody').innerHTML
      const cells=Array.from(code.matchAll(/<td>([^<]+)<\/td>/g),x=>x[1])
      assert.equal(cells.length,12)
      const a=pct(v.A[j],j?v.A[j-1]:v.n)
      const blended=k=>v.A[k]*v.priorN+v.older[k]*v.n
      const b=pct(blended(j),j?blended(j-1):2*v.n*v.priorN)
      assert.deepEqual([cells[0],cells[3],cells[6],cells[9]],[a,b,a,pct(v.actual[j],j?v.actual[j-1]:v.n)])
      assert.deepEqual([cells[2],cells[5],cells[8],cells[11]],[pct(v.A[j],v.n),pct(blended(j),2*v.n*v.priorN),pct(v.A[j],v.n),pct(v.actual[j],v.n)])
      assert(!/NaN|undefined/.test(select('#plot').innerHTML))
      count++
    }
  }
  assert.equal(count,432)
})
