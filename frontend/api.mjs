// Reuse this browser module in the Stitch-generated frontend.
export async function request(path,{method='GET',data}={}) {
  const res=await fetch('/api'+path,{
    method, credentials:'same-origin',
    ...(data!==undefined?{headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
  });
  const result=await res.json();
  if(!res.ok)throw Object.assign(new Error(result.error||'Request failed'),{status:res.status});
  return result;
}
export const sahaara={
  register:data=>request('/auth/register',{method:'POST',data}),
  login:data=>request('/auth/login',{method:'POST',data}),
  logout:()=>request('/auth/logout',{method:'POST',data:{}}),
  me:()=>request('/me'),
  updateSettings:data=>request('/settings',{method:'PATCH',data}),
  adultDashboard:()=>request('/adult/dashboard'),
  submitCheckin:data=>request('/checkins',{method:'POST',data}),
  createReminder:data=>request('/reminders',{method:'POST',data}),
  completeReminder:id=>request('/reminders/'+id+'/complete',{method:'POST',data:{}}),
  removeReminder:id=>request('/reminders/'+id,{method:'DELETE'}),
  invite:()=>request('/consent/invitations',{method:'POST',data:{}}),
  acceptInvitation:code=>request('/consent/accept',{method:'POST',data:{code}}),
  disconnect:id=>request('/consent/connections/'+id,{method:'DELETE'}),
  caregiverDashboard:()=>request('/caregiver/dashboard'),
  acknowledge:id=>request('/alerts/'+id+'/acknowledge',{method:'POST',data:{}})
};
