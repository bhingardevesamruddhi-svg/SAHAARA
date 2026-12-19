import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/server.mjs';
import { localClock, validDay } from '../src/domain.mjs';

test('time zone and date validation',()=>{
  assert.deepEqual(localClock(new Date('2026-12-19T19:00:00Z'),'Asia/Kolkata'),{day:'2026-12-20',time:'00:30'});
  assert.equal(validDay('2026-02-30'),false);
  assert.equal(validDay('2028-02-29'),true);
});

test('full consent, reminder and alert lifecycle',async t=>{
  let now=new Date('2026-12-19T09:00:00Z');
  const {server}=createApp({filename:':memory:',clock:()=>now,background:false});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  t.after(()=>new Promise(r=>server.close(r)));
  const base='http://127.0.0.1:'+server.address().port;
  function client(){
    let cookie='';
    return async (p,method='GET',data,extra={})=>{
      const response=await fetch(base+'/api'+p,{method,headers:{...(cookie?{Cookie:cookie}:{}),...(data!==undefined?{'Content-Type':'application/json'}:{}),...extra},...(data!==undefined?{body:JSON.stringify(data)}:{})});
      const c=response.headers.get('set-cookie');if(c) cookie=c.split(';')[0];
      return {status:response.status,body:await response.json()};
    };
  }
  const a=client(),c=client(),stranger=client();
  const adult={name:'Demo Adult',email:'adult@example.test',password:'fictional-password',role:'older_adult'};
  const caregiver={name:'Demo Caregiver',email:'care@example.test',password:'fictional-password',role:'caregiver'};
  assert.equal((await a('/me')).status,401);
  assert.equal((await a('/auth/register','POST',{...adult,password:'short'})).status,400);
  assert.equal((await a('/auth/register','POST',adult)).status,201);
  assert.equal((await c('/auth/register','POST',caregiver)).status,201);
  assert.equal((await stranger('/auth/register','POST',{...caregiver,email:'stranger@example.test'})).status,201);
  assert.equal((await c('/adult/dashboard')).status,403);
  assert.equal((await a('/caregiver/dashboard')).status,403);
  assert.equal((await a('/settings','PATCH',{checkin_deadline:'15:00'},{Origin:'https://other.invalid'})).status,403);
  assert.equal((await a('/settings','PATCH',{checkin_deadline:'17:00'})).status,200);
  const old={mood:'good',routine:'done',needs_help:'no',note:'Pre-consent note'};
  assert.equal((await a('/checkins','POST',old)).status,200);
  now=new Date('2026-12-19T09:01:00Z');
  assert.equal((await c('/caregiver/dashboard')).body.adults.length,0);
  const {code}= (await a('/consent/invitations','POST',{})).body;
  assert.equal((await c('/consent/accept','POST',{code})).status,200);
  assert.equal((await stranger('/consent/accept','POST',{code})).status,400);
  assert.equal((await c('/caregiver/dashboard')).body.adults[0].latest,null);
  assert.equal((await stranger('/caregiver/dashboard')).body.adults.length,0);
  const reminder=(await a('/reminders','POST',{title:'Demo daily routine',kind:'task',time:'15:00'})).body.reminder;
  assert.equal((await a('/reminders','POST',{title:'Invalid',kind:'task',time:'25:00'})).status,400);
  assert.equal((await c('/reminders/'+reminder.id+'/complete','POST',{})).status,403);
  assert.equal((await a('/reminders/'+reminder.id+'/complete','POST',{})).status,200);
  assert.equal((await a('/adult/dashboard')).body.reminders[0].status,'completed');
  const urgent=await a('/checkins','POST',{mood:'not_well',routine:'partly',needs_help:'urgent',note:'Fictional concern'});
  assert.equal(urgent.status,200);assert.match(urgent.body.urgent_guidance,/Do not wait/);
  let dashboard=(await c('/caregiver/dashboard')).body.adults[0];
  assert.equal(dashboard.latest.note,'Fictional concern');
  assert.equal(dashboard.alerts[0].kind,'urgent_concern');
  assert.equal((await stranger('/alerts/'+dashboard.alerts[0].id+'/acknowledge','POST',{})).status,404);
  assert.equal((await c('/alerts/'+dashboard.alerts[0].id+'/acknowledge','POST',{})).status,200);
  assert.equal((await c('/caregiver/dashboard')).body.adults[0].alerts.length,1);
  now=new Date('2026-12-20T12:00:00Z');
  dashboard=(await c('/caregiver/dashboard')).body.adults[0];
  assert.equal(dashboard.status,'missed_checkin');
  assert.ok(dashboard.alerts.some(x=>x.kind==='missed_checkin'));
  assert.equal((await a('/adult/dashboard')).body.reminders[0].status,'due');
  await a('/checkins','POST',{mood:'okay',routine:'done',needs_help:'no'});
  dashboard=(await c('/caregiver/dashboard')).body.adults[0];
  assert.equal(dashboard.status,'checked_in');
  assert.ok(dashboard.alerts.find(x=>x.kind==='missed_checkin').resolved_at);
  assert.equal((await a('/consent/connections/'+dashboard.connection_id,'DELETE')).status,200);
  assert.equal((await c('/caregiver/dashboard')).body.adults.length,0);
  assert.equal((await c('/alerts/'+dashboard.alerts[0].id+'/acknowledge','POST',{})).status,404);
  assert.equal((await a('/reminders/'+reminder.id,'DELETE')).status,200);
  assert.equal((await a('/adult/dashboard')).body.reminders.length,0);
  assert.equal((await a('/auth/logout','POST',{})).status,200);
  assert.equal((await a('/me')).status,401);
  assert.equal((await a('/auth/login','POST',{email:adult.email,password:'wrong'})).status,401);
  assert.equal((await a('/auth/login','POST',{email:adult.email,password:adult.password})).status,200);
});

test('SQLite data persists across server restarts',async t=>{
  const {mkdtempSync,rmSync}=await import('node:fs');
  const {tmpdir}=await import('node:os');
  const {join}=await import('node:path');
  const temp=mkdtempSync(join(tmpdir(),'sahaara-'));
  const filename=join(temp,'db.sqlite');
  let first,second;
  t.after(async()=>{
    if(first?.server?.listening){first.server.closeAllConnections?.();await new Promise(r=>first.server.close(r));}
    if(second?.server?.listening){second.server.closeAllConnections?.();await new Promise(r=>second.server.close(r));}
    rmSync(temp,{recursive:true,force:true});
  });
  first=createApp({filename,background:false});
  await new Promise(r=>first.server.listen(0,'127.0.0.1',r));
  const reg=await fetch('http://127.0.0.1:'+first.server.address().port+'/api/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Demo',role:'older_adult',email:'demo@example.test',password:'fictional-password'})});
  assert.equal(reg.status,201);
  const cookie=reg.headers.get('set-cookie').split(';')[0];
  first.server.closeAllConnections?.();
  await new Promise(r=>first.server.close(r));
  second=createApp({filename,background:false});
  await new Promise(r=>second.server.listen(0,'127.0.0.1',r));
  const me=await fetch('http://127.0.0.1:'+second.server.address().port+'/api/me',{headers:{Cookie:cookie}});
  assert.equal(me.status,200);assert.equal((await me.json()).user.name,'Demo');
});
