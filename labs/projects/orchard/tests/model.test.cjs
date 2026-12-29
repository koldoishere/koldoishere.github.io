const {test}=require('node:test');const assert=require('node:assert/strict');const M=require('../model.js');
const D='2026-12-29';
test('calendar UTC arithmetic and invalid dates',()=>{assert.equal(M.addDays('2024-02-28',1),'2024-02-29');assert.equal(M.addDays(D,5),'2027-01-03');assert.ok(Number.isNaN(M.dayNumber('2026-02-30')))});
test('sample due states, search and sorting',()=>{const s=M.seed(D);assert.equal(s.plants.length,4);assert.equal(M.filtered(s,'due','','care',D).length,2);assert.equal(M.filtered(s,'happy','','care',D).length,2);assert.equal(M.filtered(s,'all','studio','care',D)[0].name,'Olive');assert.equal(M.filtered(s,'all','','name',D)[0].name,'Fern')});
test('mark watered records journal once and resets schedule',()=>{const s=M.seed(D);assert.ok(M.water(s,'p1',D));assert.equal(M.next(s.plants[0]),'2027-01-05');assert.equal(s.journal.length,1);assert.equal(M.water(s,'p1',D),false);assert.equal(s.journal.length,1)});
test('create, edit, delete and persistence',()=>{const s=M.seed(D);const p=M.savePlant(s,{name:'Basil',type:'other',location:' Balcony ',interval:'4',lastWatered:D},D);assert.equal(p.location,'Balcony');assert.equal(s.plants.length,5);M.savePlant(s,{...p,name:'Herbie'},D);assert.equal(s.plants.length,5);assert.equal(s.plants[4].name,'Herbie');assert.equal(M.load(JSON.stringify(s),D).plants.length,5);M.remove(s,p.id);assert.equal(s.plants.length,4)});
test('validation and corrupt storage fallback',()=>{const s=M.seed(D);const p=s.plants[0];assert.throws(()=>M.savePlant(s,{...p,interval:0},D));assert.throws(()=>M.savePlant(s,{...p,lastWatered:'2027-01-01'},D));assert.equal(M.load('nope',D).plants.length,4);assert.equal(M.load('{"plants":[],"journal":[]}',D).plants.length,0)});
test('projected dates including overdue and recurring',()=>{const s=M.seed(D);assert.deepEqual(M.calendarDates(s.plants[0],D,'2027-01-15',D),[D,'2027-01-05','2027-01-12']);assert.deepEqual(M.calendarDates(s.plants[2],D,'2027-01-10',D),['2027-01-02','2027-01-10'])});
test('restore ignores duplicate or empty plant identity without losing other valid records',()=>{const s=M.seed(D);const raw={plants:[s.plants[0],{...s.plants[0],name:'Duplicate'},{...s.plants[1],id:''},s.plants[2],null],journal:[]};const loaded=M.load(JSON.stringify(raw),D);assert.deepEqual(loaded.plants.map(p=>p.name),['Milo','Pip']);M.remove(loaded,'p1');assert.deepEqual(loaded.plants.map(p=>p.name),['Pip'])});

test('undo across reload restores only the selected plant and preserves other entries',()=>{
 const garden=M.seed(D);M.water(garden,'p1',D);M.water(garden,'p2',D);
 const s=M.load(JSON.stringify(garden),D),entry=s.journal[1];
 assert.ok(M.canUndoWater(s,entry,D));assert.ok(M.undoWater(s,entry,D));
 assert.equal(s.journal.length,1);assert.equal(s.journal[0].plantId,'p2');
 assert.equal(M.remaining(s.plants[0],D),-1);assert.equal(s.plants[1].lastWatered,D);
 assert.equal(M.undoWater(s,entry,D),false);
});
test('undo protects old entries and removed plants',()=>{
 const s=M.seed(D);M.water(s,'p1',D);const entry=s.journal[0];
 assert.equal(M.undoWater(s,entry,M.addDays(D,1)),false);
 delete entry.previous;assert.equal(M.undoWater(s,entry,D),false);
 entry.previous=M.addDays(D,-8);M.remove(s,'p1');
 assert.equal(M.undoWater(s,entry,D),false);
});
