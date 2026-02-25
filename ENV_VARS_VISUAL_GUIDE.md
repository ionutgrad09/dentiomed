# Ghid Vizual: Environment Variables pentru DentioMed

## 📊 Diagrama Completă

```
┌─────────────────────────────────────────────────────────────────┐
│                    NETLIFY DASHBOARD                            │
│                 Environment Variables Page                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Frontend (Browser) ─────────────────────────────────────┐     │
│                                                           │     │
│  ✅ VITE_SUPABASE_URL        = https://xxx.supabase.co   │     │
│  ✅ VITE_SUPABASE_ANON_KEY   = eyJhbGciOiJIUzI1N...      │     │
│                                                           │     │
│  ──────────────────────────────────────────────────────────     │
│                                                                 │
│  Backend (Netlify Functions) ─────────────────────────────┐     │
│                                                           │     │
│  ✅ SUPABASE_URL             = https://xxx.supabase.co   │     │
│  ✅ SUPABASE_ANON_KEY        = eyJhbGciOiJIUzI1N...      │     │
│                                                           │     │
│  ──────────────────────────────────────────────────────────     │
│                                                                 │
│  Optional (Email) ───────────────────────────────────────┐     │
│                                                           │     │
│  ⭐ SENDGRID_API_KEY         = SG.xxxxxxxxxxxxxx         │     │
│                                                           │     │
└─────────────────────────────────────────────────────────────────┘
```

## 🔄 Flow-ul Variabilelor

### Frontend (React App)
```typescript
// În src/lib/supabase.ts
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;     // ✅ Folosește VITE_*
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);
```

**Folosit în:**
- HomePage.tsx
- AppointmentPage.tsx
- ContactPage.tsx (doar pentru redirect după success)
- AdminLoginPage.tsx
- AdminDashboard.tsx

### Backend (Netlify Functions)
```typescript
// În netlify/functions/send-contact-email.ts
const supabaseUrl = process.env.SUPABASE_URL;              // ✅ Folosește fără VITE_
const supabaseKey = process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);
```

**Folosit în:**
- send-contact-email.ts (salvează mesaje de contact)
- send-reminder.ts (trimite reminder-uri pentru programări)

## 🎯 Răspuns Rapid la Întrebarea Ta

### **În Netlify trebuie să adaugi VITE_SUPABASE_URL sau SUPABASE_URL?**

**Răspuns: AMBELE! 🎯**

```
Netlify Environment Variables:
┌──────────────────────────────────────┐
│ VITE_SUPABASE_URL      ✅ OBLIGATORIU │  → Pentru React/Frontend
│ VITE_SUPABASE_ANON_KEY ✅ OBLIGATORIU │  → Pentru React/Frontend
├──────────────────────────────────────┤
│ SUPABASE_URL           ✅ OBLIGATORIU │  → Pentru Netlify Functions
│ SUPABASE_ANON_KEY      ✅ OBLIGATORIU │  → Pentru Netlify Functions
├──────────────────────────────────────┤
│ SENDGRID_API_KEY       ⭐ OPȚIONAL   │  → Pentru email-uri automate
└──────────────────────────────────────┘
```

## 📝 Checklist Rapid

Când deploy-ezi pe Netlify, setează în **Site Settings > Environment Variables**:

- [ ] `VITE_SUPABASE_URL` = https://your-project.supabase.co
- [ ] `VITE_SUPABASE_ANON_KEY` = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
- [ ] `SUPABASE_URL` = https://your-project.supabase.co (același URL!)
- [ ] `SUPABASE_ANON_KEY` = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (același key!)
- [ ] `SENDGRID_API_KEY` = SG.xxxxxxxxxxxxxxxx (opțional)

## 💡 De ce AMBELE?

### Arhitectura Netlify:

```
┌─────────────────────────────────────────────────────────┐
│                   NETLIFY DEPLOYMENT                    │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  🌐 FRONTEND (Static Assets)                            │
│  ├─ index.html                                          │
│  ├─ assets/                                             │
│  └─ Variabile: VITE_* (embedded în JS la build time)   │
│                                                         │
│  ──────────────────────────────────────────────────     │
│                                                         │
│  ⚡ BACKEND (Serverless Functions)                      │
│  ├─ /.netlify/functions/send-contact-email             │
│  ├─ /.netlify/functions/send-reminder                  │
│  └─ Variabile: process.env.* (runtime, nu embedded)    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Key difference:**
- **VITE_*** = Embedded în JS la build time → vizibile în browser
- **Fără prefix** = Runtime în Functions → NU sunt vizibile în browser (securitate)

## ✅ Verificare Finală

După setare, testează:

1. **Frontend funcționează?**
   - Încearcă să te loghezi ca admin
   - Încearcă să vezi programările
   - Dacă funcționează → `VITE_*` sunt ok ✅

2. **Functions funcționează?**
   - Trimite un mesaj de contact
   - Verifică în Admin Dashboard dacă apare
   - Dacă apare → variabilele fără prefix sunt ok ✅

3. **Email-uri funcționează?** (opțional)
   - Trimite un mesaj de contact
   - Verifică dacă primești email
   - Dacă primești → `SENDGRID_API_KEY` este ok ✅

---

**Concluzie:** Trebuie să setezi în total **4 variabile obligatorii** (sau 5 cu SendGrid) în Netlify! 🎯
