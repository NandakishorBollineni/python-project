import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from 'node:fs';import{runAgent,rank,clean}from './engine.mjs';const docs=JSON.parse(readFileSync(new URL('./evidence.json',import.meta.url),'utf8').replace(/^\uFEFF/,''));
test('real source identifiers and license',()=>{assert.ok(docs.length>=20);assert.ok(docs.every(d=>/^PMC\d+$/.test(d.id)&&d.license==='cc by'&&d.abstractText));});
test('pneumonia query retrieves matching sources',()=>{const r=runAgent('pneumonia',docs);assert.ok(r.evidence.length>0);assert.equal(r.verified,true);});
test('all excerpts are source-grounded across topics',()=>{for(const q of ['pneumonia','antibiotic treatment','infection','lung cancer']){const r=runAgent(q,docs);for(const e of r.evidence)for(const s of e.quotes)assert.ok(clean(docs.find(d=>d.id===e.id).abstractText).includes(s));}});
test('out-of-domain abstention',()=>assert.equal(runAgent('zzzznonexistentxyz',docs).evidence.length,0));
test('empty query rejected',()=>assert.throws(()=>runAgent('the and',docs)));
test('ranking descending and limit',()=>{const r=rank('pneumonia',docs);assert.ok(r.every((x,i)=>i===0||r[i-1].score>=x.score));assert.ok(runAgent('pneumonia',docs,2).evidence.length<=2)});
