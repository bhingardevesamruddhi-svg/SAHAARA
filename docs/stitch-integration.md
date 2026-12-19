# Connect Stitch to the working SAHAARA backend

## 1. Design first

Use the prompt in [stitch-brief.md](stitch-brief.md). Export the UI source from Stitch when ready; choose the output option available in your account. The design itself does not implement authentication, persistence, consent or alerts.

## 2. Keep the frontend separate while integrating

Keep the exported source in a new frontend project/folder and retain this server and SQLite schema. Copy `frontend/api.mjs` into the generated project's source directory. It supplies one small reusable function for every API action. Import:

```js
import { sahaara } from './api.mjs';

// Example inside your daily check-in form's submit handler:
const result = await sahaara.submitCheckin({
  mood: 'okay', routine: 'done', needs_help: 'no', note: ''
});
if (result.urgent_guidance) {
  // Display the given guidance visibly; do not rely on a notification.
}
```

Handle validation and network errors in the interface, disable submit while requests are active, and refresh data after any mutation. Use `await sahaara.me()` on app load; HTTP 401 means render sign-in, not a dashboard. Route from the returned role; hiding a screen is not the actual security control.

## 3. Use the same origin

The API intentionally uses relative URLs and same-origin cookies. If your generated code uses Vite, configure its development proxy to forward `/api` to `http://127.0.0.1:3000` and launch the server separately. Proxy requests must preserve the frontend's origin for the origin check; set `PUBLIC_ORIGIN` to that frontend origin while developing (for example `http://localhost:5173`). Keep the same hostname throughout (localhost vs 127.0.0.1).

For deployment, host the built frontend and forward `/api` to Node under the same HTTPS origin, with persistent SQLite storage. Alternatively extend the server's static-file route for the generated assets. Do not simply enable permissive CORS or remove session/role checks. The supplied static route intentionally serves only the minimal testing UI.

## 4. Screen → function

| Screen | Imported client call |
|---|---|
| Sign-up | register |
| Login | login |
| Restore session | me |
| Adult home, history, reminders & linked caregivers | adultDashboard |
| Check-in | submitCheckin |
| Add reminder | createReminder |
| Mark reminder complete | completeReminder |
| Remove reminder | removeReminder |
| Create caregiver invite | invite |
| Accept invite (caregiver) | acceptInvitation |
| Revoke/disconnect | disconnect |
| Caregiver home & alerts | caregiverDashboard |
| Alert acknowledged | acknowledge |
| Settings | updateSettings |
| Logout | logout |

Read [api.md](api.md) for payload shapes. Do not put passwords, invitation codes, notes or care data in localStorage, analytics, logs or public repositories. In the UI, render data as text (React escapes text by default); do not inject notes as raw HTML.

## 5. Validate before demo

Test both roles, a mobile viewport, keyboard navigation, failed login, empty states, invitation acceptance, consent revocation, missed check-in, urgent guidance, reminder completion, refresh, and sign out. Cover the urgent and permission states with realistic but invented data only. The project is a local MVP, not a medical product.
