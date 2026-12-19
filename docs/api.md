# REST API contract

Base: `/api`. Request and response bodies are JSON; send `Content-Type: application/json` for POST/PATCH. Login and register issue a HttpOnly SameSite session cookie. Make requests from the same origin and include browser credentials. Most routes require a signed-in user. Errors: `{"error":"Human-readable message"}`; codes include 400 invalid input, 401 no session, 403 wrong role/origin, 404 inaccessible resource, 409 duplicate email, 429 auth rate limit.

## Accounts

| Method | Path | JSON request | Success |
|---|---|---|---|
| GET | /health | — | `{status:"ok"}` |
| POST | /auth/register | `{name,email,password,role,timezone?}` | 201 `{user}` |
| POST | /auth/login | `{email,password}` | 200 `{user}` |
| POST | /auth/logout | `{}` | `{ok:true}` |
| GET | /me | — | `{user,day,time}` |
| PATCH | /settings | `{timezone?,checkin_deadline?}` | `{user}` |

Role values: `older_adult` or `caregiver`. Password: 10–128 characters. User: `{id,name,email,role,timezone,checkin_deadline}`. Dates use local `YYYY-MM-DD`; times use 24-hour `HH:mm`. All stored timestamps are ISO UTC. Default timezone Asia/Kolkata; daily deadline 19:00.

## Older adult

| Method | Path | JSON request | Success |
|---|---|---|---|
| GET | /adult/dashboard | — | `{day,time,deadline,checkin,history,reminders,all_reminders,connections}` |
| POST | /checkins | `{mood,routine,needs_help,note?}` | `{checkin,urgent_guidance}` |
| POST | /reminders | `{title,kind,time,day?}` | 201 `{reminder}` |
| POST | /reminders/:id/complete | `{}` | `{ok:true}` |
| DELETE | /reminders/:id | — | `{ok:true}` |
| POST | /consent/invitations | `{}` | 201 `{code,expires_at}` |

Check-in enums: mood `good|okay|not_well`; routine `done|partly|not_done|not_applicable`; needs_help `no|yes|urgent`. Note is optional, maximum 500 characters; show the sharing disclosure in the UI. One check-in per local date; submitting again updates it. Response `urgent_guidance` is null or a user-visible string.

Check-in fields: id, adult_id, day, mood, routine, needs_help, note, submitted_at.

Reminder kind: `medicine|appointment|task`; title, time required; omitted/null day means daily. Dashboard reminders include `status` (completed, due, upcoming) and `completed_at`; all_reminders includes every active reminder for management.

Connection in adult dashboard: id, name (caregiver), started_at. New invite invalidates older unused invitations; one-time 24-hour expiry. Share the code privately.

## Caregiver and shared

| Method | Path | JSON request | Success |
|---|---|---|---|
| POST | /consent/accept | `{code}` | `{ok:true}` |
| GET | /caregiver/dashboard | — | `{adults:[...]}` |
| POST | /alerts/:id/acknowledge | `{}` | `{ok:true}` |
| DELETE | /consent/connections/:id | — | `{ok:true}` (either connected user) |

Example caregiver dashboard:

```json
{
  "adults": [{
    "connection_id": 1,
    "name": "Demo Adult",
    "day": "2026-12-19",
    "deadline": "19:00",
    "latest": {
      "day": "2026-12-19",
      "mood": "not_well",
      "routine": "partly",
      "needs_help": "yes",
      "note": "Please call me.",
      "submitted_at": "2026-12-19T11:00:00.000Z"
    },
    "status": "checked_in",
    "alerts": [{
      "id": 1,
      "day": "2026-12-19",
      "kind": "reported_concern",
      "created_at": "2026-12-19T11:00:00.000Z",
      "acknowledged_at": null,
      "resolved_at": null
    }]
  }]
}
```

Latest can be null. Status is `checked_in|missed_checkin|awaiting_update`; "checked in" means submitted, not medically well or safe. Alert kinds: `missed_checkin|reported_concern|urgent_concern`. Acknowledgment records human review, not response or resolution of a health concern.

## Transparent rule engine

- Missing check-in at/after the selected local deadline → missed_checkin alert for active caregiver connection.
- Mood not_well or needs_help yes → reported_concern.
- Needs_help urgent → urgent_concern and immediate help guidance to the older adult.
- A late check-in resolves the day's missed-check-in alert. Concern alerts remain in dashboard history even if a check-in is edited later.
- Duplicate alerts for the same type/day/connection are suppressed. The scanner checks up to 30 days of missed check-in history since consent; it runs each minute and on relevant API calls.
- Unlinked people cannot view the record; revocation removes it from future caregiver responses. Previously seen/copied data cannot be recalled. No automatic SMS/push or emergency escalation.
