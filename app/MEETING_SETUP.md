# Meeting setup

Apply meeting_schedule.sql to the previous CRM database before starting the patched API. Install missing packages in the API virtual environment with
`python -m pip install cryptography httpx python-dotenv`. Keep the existing FastAPI and Pydantic 2 installation. Restart the API after changing environment settings. Enable ASGI lifespan events for reminders.

## Tenant email

Use the existing Communication deployment's tenant_communication_integrations table and COMMUNICATION_ENCRYPTION_KEY in the API environment. Preserve the original key. Never generate a replacement for existing data. The previous app alone lacks the tenant SMTP settings service. If the table or integration is missing, configure and verify SMTP using the Communication deployment connected to this database first. This patch reads only enabled, connected, verified SMTP records for the meeting creator's tenant. It never falls back to platform mail. Use TLS or SSL.

One invitation is attempted after creation for both modes. The invitation uses UTC. Missing email or failed delivery leaves the meeting scheduled. No automatic resend. The CRM inbox polls every 30 seconds and the API checks reminders every 10 seconds. Reminders missed during downtime can be delivered until the meeting ends.

## Optional online providers

Manual HTTPS links and offline scheduling work without OAuth. For automatic generation register confidential web apps. Example environment for a local frontend and a public HTTPS backend (replace the host):

```dotenv
MEETING_API_BASE=https://api.example.com/api/v1
MEETING_WEB_ORIGIN=http://localhost:5173
MEETING_TOKEN_KEY=
MEETING_GOOGLE_CLIENT_ID=
MEETING_GOOGLE_CLIENT_SECRET=
MEETING_ZOOM_CLIENT_ID=
MEETING_ZOOM_CLIENT_SECRET=
MEETING_TEAMS_CLIENT_ID=
MEETING_TEAMS_CLIENT_SECRET=
```

Generate MEETING_TOKEN_KEY once with
`python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"`.
Keep this separate from the Communication key. Share it across API workers and keep all secrets out of Git and Vite.

Register these exact redirect URLs with the corresponding provider, replacing the host to match MEETING_API_BASE.

| Provider | Redirect URI | Setup |
| --- | --- | --- |
| Google Meet | https://api.example.com/api/v1/meetings/oauth/google/callback | Enable Google Meet REST API and meetings.space.created scope. Add test users while in testing. |
| Zoom | https://api.example.com/api/v1/meetings/oauth/zoom/callback | User-managed OAuth app with meeting:write:meeting. Use the matching development or production credentials. |
| Microsoft Teams | https://api.example.com/api/v1/meetings/oauth/teams/callback | Organizational accounts, delegated Graph OnlineMeetings.ReadWrite and offline_access. Use a Teams-enabled work or school account. |

Allow provider popups. Configure proxies to omit callback query strings from logs. Keep the opener relationship available for the callback. Check provider consent and any required administrator approvals. Saving is opt-in and stores encrypted refresh tokens per tenant, user and provider. Unchecking the option signs in for one use and does not delete a previous connection. Revoke access in the provider account to disconnect.

Generating creates the provider meeting immediately. Cancelling the CRM form does not remove that meeting. Changes to title, time or duration clear the link so you can generate a new one. CRM scheduling does not sync edits or cancellations back to providers.

## Smoke test

Use a test tenant and a controlled lead email. Schedule offline ten minutes ahead with a five-minute reminder. Check the inbox for the location and only the creator's CRM bell for the reminder. Repeat with a manual link. For each configured provider, check consent, join URL, saved reuse and cancelled login. Test a lead without email and a tenant without SMTP. Confirm the warning and single saved meeting.
