# 🪷 Guru ka Langar — v4

Community-powered platform to discover free langars across India. Mobile-first, fast, trusted.

## 🆕 What's New in v4

### ✅ Fix 1: Auto-Login After Register
- Registration now happens in 2 steps on the **same page**: fill form → enter OTP
- After OTP verify → **auto logged in** and redirected to `/langars`
- No separate redirect to login page

### ✅ Fix 2: No More 2-Person Verification
- **New logic**: Verified orgs and high-trust users (score ≥ 70) → **instant approval**
- Others go to **admin review queue** (no fake-account gaming)
- Reports still trigger graduated punishment: warning → 7-day ban → permanent block

### ✅ Fix 3: New Mobile-First Design
- **New `/langars`** list page with card grid, search, filters, Hunger Mode
- Langar **details locked behind login** (shows "Login to view" for guests)
- **Bottom tab bar** on mobile (Find Langar, Map, Add, Donate, Profile)
- **Hamburger drawer** on mobile with full navigation
- Separate desktop navbar and mobile topbar

### ✅ Fix 4: New Pages
- **`/donate`** — UPI payment, impact breakdown, preset amounts, multiple payment methods
- **`/about`** — Mission, team/author profiles, project timeline, values

### ✅ Fix 5: More Pages
- **`/contact`** — Contact form, response times, organisation verification info
- **`/terms`** — Full Terms & Conditions (11 sections)

---

## 📱 Pages

| Route | Access | Description |
|-------|--------|-------------|
| `/` | Public | Home landing page |
| `/langars` | Public (list) / Login (detail) | Find langars list |
| `/langar/:id` | Login required | Langar detail, comments, ratings |
| `/map` | Public | Map with filters + Hunger Mode |
| `/add` | Login required | Add new langar |
| `/my-langars` | Login required | My submitted langars |
| `/verify` | Login required | Community verification queue |
| `/profile` | Login required | Profile, trust score, notifications |
| `/volunteer` | Login required | Volunteer registration |
| `/donate` | Public | Donation page with UPI |
| `/about` | Public | About us + authors |
| `/contact` | Public | Contact form |
| `/terms` | Public | Terms & Conditions |
| `/admin` | Admin token | Admin panel |

---

## 🚀 Setup

```bash
# Server
cd server && npm install
cp .env.example .env   # Fill in DB, JWT, SMTP details
mysql -u root -p < db/schema.sql
npm run dev

# Client
cd client && npm install
npm run dev
```

---

## 🗄️ Key Schema Changes
- `users`: trust_score, account_status, ban_until, org_verified, is_volunteer, lang_pref
- `langars`: langar_type, live_status, like_count, avg_rating, rating_count
- New tables: langar_likes, langar_ratings, comments, volunteers, notifications, flagged_reports, admins

---

*ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖਾਲਸਾ, ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫਤਹਿ 🙏*
