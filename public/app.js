// Developer-only frontend. Keep these API calls when replacing the markup with Stitch components.
const $=id=>document.getElementById(id);
let user;
const message=text=>{$('feedback').textContent=text;};
async function api(path,method='GET',data) {
  const response=await fetch('/api'+path,{method,credentials:'same-origin',...(data!==undefined?{headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})});
  const result=await response.json();
  if(!response.ok) throw new Error(result.error||'Request failed');
  return result;
}
const data=form=>Object.fromEntries(new FormData(form));
const bind=(id,fn)=>$(id).addEventListener('submit',async e=>{e.preventDefault();try{await fn(data(e.currentTarget),e.currentTarget);}catch(err){message(err.message);}});
const action=(id,fn)=>$(id).addEventListener('click',async()=>{try{await fn();}catch(e){message(e.message);}});
function el(tag,text,parent,cls) {const item=document.createElement(tag);if(text!==undefined)item.textContent=text;if(cls)item.className=cls;if(parent)parent.append(item);return item;}
function button(text,parent,fn){const b=el('button',text,parent,'secondary');b.type='button';b.addEventListener('click',async()=>{try{await fn();}catch(e){message(e.message);}});return b;}
function list(id,arr,render,empty='Nothing yet.') {const target=$(id);target.replaceChildren();if(!arr.length)el('p',empty,target);for(const x of arr)render(x,el('div',undefined,target,'item'));}
const fmt=s=>String(s).replaceAll('_',' ');
async function refresh(){
  const {user:me}=await api('/me'); user=me;
  $('auth').hidden=true;$('session').hidden=false;
  $('identity').textContent=user.name+' · '+fmt(user.role);
  $('settings').timezone.value=user.timezone;$('settings').checkin_deadline.value=user.checkin_deadline;
  $('deadlineLabel').hidden=user.role!=='older_adult'; $('settings').checkin_deadline.disabled=user.role!=='older_adult';
  $('adult').hidden=user.role!=='older_adult';$('caregiver').hidden=user.role!=='caregiver';
  if(user.role==='older_adult') {
    const d=await api('/adult/dashboard');
    $('today').textContent=d.day+' · Deadline '+d.deadline+' · '+(d.checkin?'Check-in submitted':'Check-in pending');
    if(d.checkin) for(const field of ['mood','routine','needs_help','note']) $('checkin').elements[field].value=d.checkin[field];
    list('reminders',d.reminders,(r,p)=>{el('p',r.time+' · '+r.title+' · '+r.status,p);if(r.status!=='completed')button('Mark complete',p,async()=>{await api('/reminders/'+r.id+'/complete','POST',{});await refresh();});});
    list('allReminders',d.all_reminders,(r,p)=>{el('p',r.title+' · '+r.time+' · '+(r.day||'Daily'),p);button('Remove',p,async()=>{await api('/reminders/'+r.id,'DELETE');await refresh();});});
    list('connections',d.connections,(c,p)=>{el('p',c.name,p);button('Revoke access',p,async()=>{await api('/consent/connections/'+c.id,'DELETE');await refresh();});},'No connected caregivers.');
    list('history',d.history,(c,p)=>{el('p',c.day+' · '+fmt(c.mood)+' · Help: '+fmt(c.needs_help),p);if(c.note)el('p',c.note,p);});
  }else{
    const d=await api('/caregiver/dashboard');
    list('adults',d.adults,(a,p)=>{
      el('h3',a.name,p);el('p',fmt(a.status)+' · Deadline '+a.deadline,p);
      if(a.latest){el('p',a.latest.day+' · Feeling '+fmt(a.latest.mood)+' · Routine '+fmt(a.latest.routine)+' · Help '+fmt(a.latest.needs_help),p);if(a.latest.note)el('p','Note: '+a.latest.note,p);}
      el('h4','Alerts',p);
      if(!a.alerts.length)el('p','No alerts.',p);
      for(const alert of a.alerts){
        const row=el('div',undefined,p,'item');
        el('p',alert.day+' · '+fmt(alert.kind)+(alert.resolved_at?' · Resolved':alert.acknowledged_at?' · Acknowledged':''),row);
        if(!alert.acknowledged_at)button('Acknowledge',row,async()=>{await api('/alerts/'+alert.id+'/acknowledge','POST',{});await refresh();});
      }
      button('Disconnect',p,async()=>{await api('/consent/connections/'+a.connection_id,'DELETE');await refresh();});
    },'No older adults connected.');
  }
}
bind('register',async(d,form)=>{await api('/auth/register','POST',d);form.reset();message('Account created.');await refresh();});
bind('login',async(d,form)=>{await api('/auth/login','POST',d);form.reset();message('Signed in.');await refresh();});
bind('settings',async(d)=>{await api('/settings','PATCH',d);message('Settings saved.');await refresh();});
bind('checkin',async(d)=>{const r=await api('/checkins','POST',d);message(r.urgent_guidance||'Your check-in has been saved.');await refresh();});
bind('reminder',async(d,form)=>{if(!d.day)delete d.day;await api('/reminders','POST',d);form.reset();message('Reminder saved.');await refresh();});
bind('accept',async(d,form)=>{await api('/consent/accept','POST',d);form.reset();message('Connection accepted.');await refresh();});
action('refresh',refresh);
action('invite',async()=>{const r=await api('/consent/invitations','POST',{});$('inviteResult').replaceChildren();el('p','Copy this one-time invitation (expires in 24 hours):',$('inviteResult'));const input=el('input',undefined,$('inviteResult'));input.readOnly=true;input.value=r.code;input.setAttribute('aria-label','Invitation code');input.addEventListener('focus',()=>input.select());message('Invitation created.');});
action('logout',async()=>{await api('/auth/logout','POST',{});location.reload();});
refresh().catch(()=>{$('auth').hidden=false;});
