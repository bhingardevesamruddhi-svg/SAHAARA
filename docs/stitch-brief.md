# Prompt to paste into Stitch

Design an accessible mobile-first UI/UX for **SAHAARA**, a simple daily-care communication app for older adults and their trusted caregivers. It is a non-clinical tool, not an emergency monitoring or medical diagnosis system.

Use a calm, warm visual theme. Prefer high contrast, large readable labels, generous spacing, minimum 44 px touch targets, clear icon-plus-text buttons and plain, concise English. No tiny text, crowded charts or decorative dashboard clutter. Support easy navigation, visible error messages, keyboard focus and responsive layouts. Do not use color alone to indicate status.

Design these linked screens:
1. Onboarding: choose Older Adult or Caregiver, then register/sign in.
2. Older Adult Home: today's check-in status, one prominent "Check in" action, today's reminders, and trusted caregiver link.
3. Daily Check-In: three questions with simple options: How are you feeling? (Good, Okay, Not well); Have you completed your routine? (Done, Partly, Not done, Not applicable); Do you need help? (No, Yes, Urgent). Optional note, clearly identified as visible to connected caregivers. Submit and confirmation; allow updating today's entry.
4. Reminders: list today's tasks with time, pending/completed status and mark-complete action; add a reminder with title, category, time and optional date; manage/delete active reminders.
5. Trusted Caregiver & Consent: explain exactly what is shared, create/copy an invitation, list connected people, confirm revoke access. Show invitation expiration in 24 hours; sharing is voluntary.
6. Caregiver Home: accept invite code, list connected older adults, show the latest consented status, check-in time and report of help needed; no clinical scores. Distinguish checked in, awaiting update and missed check-in.
7. Caregiver Alerts: list missed check-in and self-reported concerns; mark acknowledged; show resolved missed check-ins.
8. Settings: account name, time zone, adjustable daily check-in deadline for older adult, sign out.

Include loading, empty, error, disconnected, and confirmation states. If someone selects urgent help, show clear immediate-support guidance: "If you need immediate help, contact local emergency services or someone nearby now. Do not wait for this app." Never claim real-time emergency response or automatic clinical escalation. Use fictional names and data.

Create a coherent mobile component set and a responsive desktop caregiver dashboard. Design the screens to be exported as frontend code, and make form fields, buttons and navigation easy to connect to existing REST endpoints.
