# ScootOver

Recruitment marketplace prototype: companies post jobs, recruiters bid, and the two sides work
through contract, escrow, candidates, interviews, checks, offer and hire.

This build is a **team prototype**. Everyone using the same deployment shares one set of data, so a
company in one browser and a recruiter in another see each other's moves within a few seconds.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without a database configured, shared data is kept in `.data/store.json`,
so several browsers (or tabs) on the same machine still share it.

## How sign-in works in the prototype

- Sign-in is by email only, with no password or real LinkedIn. Use any made-up email, e.g.
  `acme@test.com` for a company and `sam@test.com` for a recruiter.
- A new company signs in with email, then fills in its name, contact email, website and industry
  ("Tell Us About Your Company") and its location. "Continue with LinkedIn" signs everyone into the
  same sample account (Dina Vyapuri, or Logitech Ireland for companies), so teammates testing
  together should each use their own email instead.
- Each **browser tab** keeps its own sign-in. To play both sides yourself, use two tabs (or two
  browsers); signing in with the same email again brings back that account.
- Dashed **"Demo: …"** buttons stand in for people who don't have accounts yet (candidates accepting
  offers, uploading documents, signing) and for approvals such as KYC. Payments are simulated; no
  card details are ever asked for.

## Walk through the whole flow

1. **Company tab**: Get started → Company → sign in → post a job and publish it.
2. **Recruiter tab**: Get started → Recruiter → sign in → Explore jobs → bid on the company's job.
3. **Company**: My Jobs → View Bid(s) → accept the bid → sign the contract → pay (demo).
4. **Recruiter**: Contracts → sign → Track candidates → release up to 3 candidates.
5. **Company**: Contracts → request interviews → Interviews → run them, record outcomes → checks →
   offer → employment contract → Mark as Hired & Close Job.
6. **Recruiter**: the pipeline shows each step; the placement, escrow release and earnings appear
   once the company hires.

Whatever one side does shows up on the other within a few seconds, with no reload. The **bell** in the
top bar lists what the other side has done (new bids, signatures, payment, submitted candidates,
interview requests, offers, hires, the released fee), a red dot marks anything new, and news that
arrives while a page is open pops up in the bottom-right corner. Click an item to jump to it.

To start over for everyone, open `/reset` and clear all data.

## Deploy to Vercel

1. Import this GitHub repository in Vercel (Add New → Project). Framework: Next.js; no build
   settings need changing.
2. In the project's **Storage** tab, add **Upstash for Redis** (free tier is plenty) and connect it to
   the project. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` automatically.
3. In **Settings → Environment Variables**, add `PROTOTYPE_PASSWORD` with the password your team will
   use.
4. Redeploy. Share the URL and the password with the team.

| Variable | Purpose |
| --- | --- |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Shared database (added by the Upstash integration). `UPSTASH_REDIS_REST_URL` / `_TOKEN` also work. |
| `PROTOTYPE_PASSWORD` | Team password. Leave unset to keep the site open. |
| `NEXT_PUBLIC_SHOW_DEMO_CONTROLS` | Set to `false` to hide the "Demo: …" buttons. |

## Limits of the prototype

- Changes reach other browsers by polling every ~2.5 seconds, not instantly.
- If two people change the *same field* of the same record at the same moment, the later one wins.
- Uploaded files (CVs, documents, letters as files) are not stored: only their names are kept.
- Anyone with the team password can see and change all data.
