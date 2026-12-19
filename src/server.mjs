import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { openDatabase } from './db.mjs';
import { sha, token, hashPassword, verifyPassword, validTimezone, validTime, validDay, localClock, publicUser, refreshAlerts } from './domain.mjs';

const root = fileURLToPath(new URL('../web/dist/', import.meta.url));
const sessionAge = 7 * 24 * 60 * 60 * 1000;
const error = (status,message) => Object.assign(new Error(message),{status});
const ensure = (condition,status,message) => { if (!condition) throw error(status,message); };
const clean = (v,max) => typeof v === 'string' ? v.trim().slice(0,max) : '';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const roleOnly = (u,r) => ensure(u.role === r,403,'This action is not available for your role.');
function send(res,status,data,headers={}) {
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers});
  res.end(JSON.stringify(data));
}
async function body(req) {
  ensure((req.headers['content-type']||'').split(';')[0] === 'application/json',415,'Use application/json.');
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    ensure(Buffer.byteLength(raw)<=16384,413,'Request too large.');
  }
  let value;
  try { value = JSON.parse(raw); } catch { throw error(400,'Invalid JSON.'); }
  ensure(value && typeof value==='object' && !Array.isArray(value),400,'Expected a JSON object.');
  return value;
}
function sessionCookie(value,age,secure) { return `sahaara_session=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${secure?'; Secure':''}`; }
function getCookie(req) {
  return (req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('sahaara_session='))?.split('=')[1] || '';
}
function resourceId(route) { return Number(route.split('/').at(-1)); }

export function createApp({ filename=process.env.DB_PATH||'data/sahaara.db', clock=()=>new Date(), secureCookies=process.env.SECURE_COOKIES==='true', background=true, publicOrigin=process.env.PUBLIC_ORIGIN }={}) {
  const db = openDatabase(filename);
  const attempts = new Map();
  function authorize(req,now) {
    const raw = getCookie(req);
    ensure(raw,401,'Sign in first.');
    const user = db.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?').get(sha(raw),now.toISOString());
    ensure(user,401,'Session expired. Sign in again.');
    return user;
  }
  function startSession(user,now) {
    db.prepare('DELETE FROM sessions WHERE expires_at<=?').run(now.toISOString());
    const value = token();
    db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(sha(value),user.id,new Date(now.getTime()+sessionAge).toISOString());
    return sessionCookie(value,sessionAge/1000,secureCookies);
  }
  function rateLimit(req,now) {
    const key=req.socket.remoteAddress||'unknown';
    for (const [k,a] of attempts) if (a.until<=now.getTime()) attempts.delete(k);
    const entry=attempts.get(key)||{count:0,until:now.getTime()+60000};
    entry.count++;
    attempts.set(key,entry);
    ensure(entry.count<=20,429,'Too many attempts. Try again in a minute.');
  }
  async function api(req,res,route) {
    const now=clock(), stamp=now.toISOString(), method=req.method;
    if (!['GET','HEAD'].includes(method)) {
      const origin=req.headers.origin;
      const allowed=publicOrigin || `${secureCookies?'https':'http'}://${req.headers.host}`;
      ensure(!origin || origin===allowed,403,'Cross-origin changes are not allowed.');
    }
    if (method==='GET' && route==='/api/health') return send(res,200,{status:'ok'});
    if (method==='POST' && route==='/api/auth/register') {
      rateLimit(req,now);
      const b=await body(req), name=clean(b.name,80), email=clean(b.email,254).toLowerCase(), role=b.role;
      ensure(name && emailPattern.test(email) && ['older_adult','caregiver'].includes(role),400,'Enter a name, email address and valid role.');
      ensure(typeof b.password==='string' && b.password.length>=10 && b.password.length<=128,400,'Password must contain 10–128 characters.');
      const timezone=b.timezone||'Asia/Kolkata';
      ensure(validTimezone(timezone),400,'Invalid time zone.');
      ensure(!db.prepare('SELECT id FROM users WHERE email=?').get(email),409,'Email is already registered.');
      const result=db.prepare('INSERT INTO users(name,email,role,password_hash,timezone,created_at) VALUES (?,?,?,?,?,?)').run(name,email,role,hashPassword(b.password),timezone,stamp);
      const user=db.prepare('SELECT * FROM users WHERE id=?').get(result.lastInsertRowid);
      return send(res,201,{user:publicUser(user)},{'Set-Cookie':startSession(user,now)});
    }
    if (method==='POST' && route==='/api/auth/login') {
      rateLimit(req,now);
      const b=await body(req);
      ensure(typeof b.password==='string' && b.password.length<=128,400,'Invalid credentials.');
      const user=db.prepare('SELECT * FROM users WHERE email=?').get(clean(b.email,254).toLowerCase());
      ensure(user && verifyPassword(b.password,user.password_hash),401,'Invalid email or password.');
      return send(res,200,{user:publicUser(user)},{'Set-Cookie':startSession(user,now)});
    }
    if (method==='POST' && route==='/api/auth/logout') {
      await body(req);
      const raw=getCookie(req);
      if(raw) db.prepare('DELETE FROM sessions WHERE token_hash=?').run(sha(raw));
      return send(res,200,{ok:true},{'Set-Cookie':sessionCookie('',0,secureCookies)});
    }
    const user=authorize(req,now);
    const {day,time}=localClock(now,user.timezone);
    if(method==='GET' && route==='/api/me') return send(res,200,{user:publicUser(user),day,time});
    if(method==='PATCH' && route==='/api/settings') {
      const b=await body(req);
      const timezone=b.timezone??user.timezone, deadline=b.checkin_deadline??user.checkin_deadline;
      ensure(validTimezone(timezone)&&validTime(deadline),400,'Invalid time zone or check-in time.');
      if(b.checkin_deadline!==undefined) roleOnly(user,'older_adult');
      db.prepare('UPDATE users SET timezone=?,checkin_deadline=? WHERE id=?').run(timezone,deadline,user.id);
      return send(res,200,{user:publicUser(db.prepare('SELECT * FROM users WHERE id=?').get(user.id))});
    }
    if(method==='GET' && route==='/api/adult/dashboard') {
      roleOnly(user,'older_adult');
      const checkin=db.prepare('SELECT * FROM checkins WHERE adult_id=? AND day=?').get(user.id,day)||null;
      const history=db.prepare('SELECT * FROM checkins WHERE adult_id=? ORDER BY day DESC LIMIT 30').all(user.id);
      const reminders=db.prepare(`SELECT r.*, rc.completed_at,
        CASE WHEN rc.completed_at IS NOT NULL THEN 'completed'
        WHEN r.time<=? THEN 'due' ELSE 'upcoming' END AS status
        FROM reminders r LEFT JOIN reminder_completions rc ON rc.reminder_id=r.id AND rc.day=?
        WHERE r.adult_id=? AND r.active=1 AND (r.day IS NULL OR r.day=?) ORDER BY r.time`).all(time,day,user.id,day);
      const all_reminders=db.prepare('SELECT * FROM reminders WHERE adult_id=? AND active=1 ORDER BY time').all(user.id);
      const connections=db.prepare(`SELECT c.id, u.name, c.started_at FROM connections c JOIN users u ON u.id=c.caregiver_id WHERE c.adult_id=? AND c.active=1`).all(user.id);
      return send(res,200,{day,time,deadline:user.checkin_deadline,checkin,history,reminders,all_reminders,connections});
    }
    if(method==='POST' && route==='/api/checkins') {
      roleOnly(user,'older_adult');
      const b=await body(req);
      ensure(['good','okay','not_well'].includes(b.mood)&&['done','partly','not_done','not_applicable'].includes(b.routine)&&['no','yes','urgent'].includes(b.needs_help),400,'Answer all three check-in questions.');
      ensure(b.note===undefined || (typeof b.note==='string' && b.note.length<=500),400,'Note must be at most 500 characters.');
      db.prepare(`INSERT INTO checkins(adult_id,day,mood,routine,needs_help,note,submitted_at) VALUES (?,?,?,?,?,?,?)
        ON CONFLICT(adult_id,day) DO UPDATE SET mood=excluded.mood,routine=excluded.routine,needs_help=excluded.needs_help,note=excluded.note,submitted_at=excluded.submitted_at`).run(user.id,day,b.mood,b.routine,b.needs_help,clean(b.note,500),stamp);
      refreshAlerts(db,now);
      return send(res,200,{checkin:db.prepare('SELECT * FROM checkins WHERE adult_id=? AND day=?').get(user.id,day),urgent_guidance:b.needs_help==='urgent'?'If you need immediate help, contact local emergency services or someone nearby now. Do not wait for this app.':null});
    }
    if(method==='POST' && route==='/api/reminders') {
      roleOnly(user,'older_adult');
      const b=await body(req), title=clean(b.title,100), reminderDay=b.day??null;
      ensure(title && ['medicine','appointment','task'].includes(b.kind)&&validTime(b.time)&&(reminderDay===null||validDay(reminderDay)&&reminderDay>=day),400,'Enter a valid title, type, time and optional upcoming date.');
      const result=db.prepare('INSERT INTO reminders(adult_id,title,kind,time,day) VALUES (?,?,?,?,?)').run(user.id,title,b.kind,b.time,reminderDay);
      return send(res,201,{reminder:db.prepare('SELECT * FROM reminders WHERE id=?').get(result.lastInsertRowid)});
    }
    if(/^\/api\/reminders\/\d+\/complete$/.test(route)&&method==='POST') {
      roleOnly(user,'older_adult');
      await body(req);
      const id=Number(route.split('/')[3]);
      const item=db.prepare('SELECT * FROM reminders WHERE id=? AND adult_id=? AND active=1').get(id,user.id);
      ensure(item && (item.day===null||item.day===day),404,'Reminder is not available today.');
      db.prepare('INSERT OR IGNORE INTO reminder_completions VALUES (?,?,?)').run(id,day,stamp);
      return send(res,200,{ok:true});
    }
    if(/^\/api\/reminders\/\d+$/.test(route)&&method==='DELETE') {
      roleOnly(user,'older_adult');
      const result=db.prepare('UPDATE reminders SET active=0 WHERE id=? AND adult_id=? AND active=1').run(resourceId(route),user.id);
      ensure(result.changes,404,'Reminder not found.');
      return send(res,200,{ok:true});
    }
    if(method==='POST' && route==='/api/consent/invitations') {
      roleOnly(user,'older_adult');
      await body(req);
      // Only a hash is stored; generating a fresh invite revokes older unused ones.
      db.prepare('DELETE FROM invitations WHERE adult_id=? AND consumed_at IS NULL').run(user.id);
      const code=token(), expires_at=new Date(now.getTime()+24*60*60*1000).toISOString();
      db.prepare('INSERT INTO invitations(code_hash,adult_id,expires_at) VALUES (?,?,?)').run(sha(code),user.id,expires_at);
      return send(res,201,{code,expires_at});
    }
    if(method==='POST' && route==='/api/consent/accept') {
      roleOnly(user,'caregiver');
      const b=await body(req);
      const invite=db.prepare('SELECT * FROM invitations WHERE code_hash=? AND consumed_at IS NULL AND expires_at>?').get(sha(clean(b.code,128)),stamp);
      ensure(invite,400,'Invitation invalid or expired.');
      db.exec('BEGIN');
      try {
        db.prepare('UPDATE invitations SET consumed_at=? WHERE code_hash=?').run(stamp,invite.code_hash);
        const existing=db.prepare('SELECT * FROM connections WHERE adult_id=? AND caregiver_id=?').get(invite.adult_id,user.id);
        if(!existing) db.prepare('INSERT INTO connections(adult_id,caregiver_id,started_at) VALUES (?,?,?)').run(invite.adult_id,user.id,stamp);
        else if(!existing.active) {
          db.prepare('DELETE FROM alerts WHERE connection_id=?').run(existing.id);
          db.prepare('UPDATE connections SET active=1,started_at=?,revoked_at=NULL WHERE id=?').run(stamp,existing.id);
        }
        db.exec('COMMIT');
      } catch(e) { db.exec('ROLLBACK'); throw e; }
      return send(res,200,{ok:true});
    }
    if(/^\/api\/consent\/connections\/\d+$/.test(route)&&method==='DELETE') {
      const id=resourceId(route);
      const field=user.role==='older_adult'?'adult_id':'caregiver_id';
      const connection=db.prepare(`SELECT * FROM connections WHERE id=? AND ${field}=? AND active=1`).get(id,user.id);
      ensure(connection,404,'Connection not found.');
      db.prepare('UPDATE connections SET active=0,revoked_at=? WHERE id=?').run(stamp,id);
      db.prepare('DELETE FROM invitations WHERE adult_id=? AND consumed_at IS NULL').run(connection.adult_id);
      return send(res,200,{ok:true});
    }
    if(method==='GET' && route==='/api/caregiver/dashboard') {
      roleOnly(user,'caregiver');
      refreshAlerts(db,now);
      const links=db.prepare(`SELECT c.id,c.adult_id,c.started_at,u.name,u.timezone,u.checkin_deadline FROM connections c JOIN users u ON u.id=c.adult_id WHERE c.caregiver_id=? AND c.active=1`).all(user.id);
      const adults=links.map(link=>{
        const local=localClock(now,link.timezone);
        const latest=db.prepare('SELECT day,mood,routine,needs_help,note,submitted_at FROM checkins WHERE adult_id=? AND submitted_at>=? ORDER BY day DESC LIMIT 1').get(link.adult_id,link.started_at)||null;
        const alerts=db.prepare('SELECT id,day,kind,created_at,acknowledged_at,resolved_at FROM alerts WHERE connection_id=? ORDER BY created_at DESC,id DESC LIMIT 100').all(link.id);
        const today=latest?.day===local.day;
        const status=today?'checked_in':alerts.some(a=>a.day===local.day&&a.kind==='missed_checkin'&&!a.resolved_at)?'missed_checkin':'awaiting_update';
        return {connection_id:link.id,name:link.name,day:local.day,deadline:link.checkin_deadline,latest,status,alerts};
      });
      return send(res,200,{adults});
    }
    if(/^\/api\/alerts\/\d+\/acknowledge$/.test(route)&&method==='POST') {
      roleOnly(user,'caregiver');
      await body(req);
      const id=Number(route.split('/')[3]);
      const owned=db.prepare('SELECT a.id FROM alerts a JOIN connections c ON c.id=a.connection_id WHERE a.id=? AND c.caregiver_id=? AND c.active=1').get(id,user.id);
      ensure(owned,404,'Alert not found.');
      db.prepare('UPDATE alerts SET acknowledged_at=COALESCE(acknowledged_at,?) WHERE id=?').run(stamp,id);
      return send(res,200,{ok:true});
    }
    throw error(404,'Endpoint not found.');
  }
  const server=http.createServer(async(req,res)=>{
    try {
      const route=new URL(req.url,'http://localhost').pathname;
      if(route.startsWith('/api/')) return await api(req,res,route);
      if(req.method!=='GET'&&req.method!=='HEAD') throw error(405,'Method not allowed.');
      
      const { readdirSync } = await import('node:fs');
      const files = readdirSync(root, {
        recursive: true,
        withFileTypes: true
      });

      const available = new Map();

      for (const entry of files) {
        if (!entry.isFile()) continue;
        const full = path.join(entry.parentPath, entry.name);
        const relative = path.relative(root, full).split(path.sep).join('/');
        available.set('/' + relative, full);
      }

      let target = available.get(decodeURIComponent(route));

      if (!target && !path.extname(route)) {
        target = available.get('/index.html');
      }

      if (!target) throw error(404, 'Not found.');

      const types = {
        '.html': 'text/html; charset=utf-8',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.svg': 'image/svg+xml',
        '.webp': 'image/webp',
        '.ico': 'image/x-icon',
        '.woff2': 'font/woff2',
        '.json': 'application/json'
      };

      const content = await readFile(target);

      res.writeHead(200, {
        'Content-Type': types[path.extname(target)] || 'application/octet-stream',
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"
      });

      res.end(req.method === 'HEAD' ? undefined : content);
    } catch(e) {
      if(!e.status) console.error(e);
      if(!res.headersSent) send(res,e.status||500,{error:e.status?e.message:'Unexpected server error.'}); else res.end();
    }
  });
  const interval=background?setInterval(()=>{try {refreshAlerts(db,clock());}catch(e){console.error('Reminder scan failed',e);}},60000):null;
  interval?.unref();
  server.on('close',()=>{if(interval)clearInterval(interval);db.close();});
  return {server,db};
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const {server}=createApp();
  const port=Number(process.env.PORT||3000);
  server.listen(port,process.env.HOST||'127.0.0.1',()=>console.log(`SAHAARA running on port ${port}`));
}
