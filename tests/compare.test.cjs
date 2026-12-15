const { test }=require('node:test');
const assert=require('node:assert/strict');
require('../app/geometry.js');
require('../app/measure.js');

test('Las nueve transiciones son observables y los dos errores persisten',()=>{
  const a={n:3,total:9,pitch:.5,flags:Int8Array.from([-1,-1,-1,0,0,0,1,1,1])};
  const b={n:3,total:9,pitch:.5,flags:Int8Array.from([-1,0,1,-1,0,1,-1,0,1])};
  const r=VidaRead.compare(a,b);
  assert.deepEqual(Array.from(r.changes),[0,1,1,-1,0,1,-1,-1,0]);
  assert.deepEqual(Array.from(r.repeated),[-1,0,0,0,0,0,0,0,1]);
  assert.equal(r.counts.better,3);assert.equal(r.counts.worse,3);assert.equal(r.counts.same,3);
  for(const row of Object.values(r.counts.fromAtoB))for(const count of Object.values(row))assert.equal(count,1);
  const same=VidaRead.compare(a,a).counts;
  assert.equal(same.same,9);assert.equal(same.wrongTwice,3);
  assert.throws(()=>VidaRead.compare(a,{n:4,total:16}));
});
