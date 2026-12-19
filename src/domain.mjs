import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';

export const sha = value => createHash('sha256').update(value).digest('hex');
export const token = () => randomBytes(32).toString('hex');
export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return salt + ':' + scryptSync(password, salt, 64).toString('hex');
}
export function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, 'hex'));
}
export function validTimezone(zone) {
  try { new Intl.DateTimeFormat('en', { timeZone: zone }); return typeof zone === 'string'; }
  catch { return false; }
}
export const validTime = value => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
export function validDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0,10) === value;
}
export function localClock(date, zone) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, year:'numeric', month:'2-digit', day:'2-digit',
    hour:'2-digit', minute:'2-digit', hourCycle:'h23'
  }).formatToParts(date).map(p => [p.type,p.value]));
  return { day: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}
export const concernKind = c => c.needs_help === 'urgent' ? 'urgent_concern'
  : c.needs_help === 'yes' || c.mood === 'not_well' ? 'reported_concern' : null;
export function publicUser(user) {
  return { id:user.id, name:user.name, email:user.email, role:user.role, timezone:user.timezone, checkin_deadline:user.checkin_deadline };
}
// An alert is a communication prompt, not a prediction or clinical assessment.
export function refreshAlerts(db, now) {
  const stamp = now.toISOString();
  const links = db.prepare(`SELECT c.id, c.adult_id, c.started_at, u.timezone, u.checkin_deadline
    FROM connections c JOIN users u ON u.id=c.adult_id WHERE c.active=1`).all();
  const add = db.prepare('INSERT OR IGNORE INTO alerts(connection_id,day,kind,created_at) VALUES (?,?,?,?)');
  for (const link of links) {
    const { day, time } = localClock(now,link.timezone);
    const startDay = localClock(new Date(link.started_at),link.timezone).day;
    // Recover missed days since consent, including after server downtime, at most 30 days.
    const cursor = new Date(day + 'T00:00:00Z');
    cursor.setUTCDate(cursor.getUTCDate()-29);
    for (let i=0;i<30;i++,cursor.setUTCDate(cursor.getUTCDate()+1)) {
      const dueDay = cursor.toISOString().slice(0,10);
      if (dueDay < startDay) continue;
      const checkin = db.prepare('SELECT * FROM checkins WHERE adult_id=? AND day=?').get(link.adult_id,dueDay);
      if (checkin) {
        db.prepare("UPDATE alerts SET resolved_at=COALESCE(resolved_at,?) WHERE connection_id=? AND day=? AND kind='missed_checkin'").run(stamp,link.id,dueDay);
        // Do not disclose a check-in performed before the connection was consented.
        if (checkin.submitted_at >= link.started_at) {
          const kind = concernKind(checkin);
          if (kind) add.run(link.id,dueDay,kind,stamp);
        }
      } else if (dueDay < day || time >= link.checkin_deadline) {
        add.run(link.id,dueDay,'missed_checkin',stamp);
      }
    }
  }
}
