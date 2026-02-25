# Configurare Environment Variables în Netlify

## 📋 Variabile Necesare

În Netlify trebuie să setezi **6 variabile** (sau 7 cu SendGrid):

### Frontend (React/Vite):
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Backend (Netlify Functions):
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
```

### Opțional (Email):
```
SENDGRID_API_KEY=your-sendgrid-api-key
```

## ❓ De ce am nevoie de ambele seturi?

### VITE_* (Frontend)
- Variabilele cu prefix `VITE_` sunt expuse în **browser**
- Folosite de React/Vite în timpul build-ului
- Accesibile prin `import.meta.env.VITE_*`
- Necesare pentru: HomePage, AppointmentPage, ContactPage, AdminLoginPage, AdminDashboard

### Fără prefix (Backend)
- Variabilele fără prefix sunt disponibile doar în **Netlify Functions**
- NU sunt expuse în browser (securitate)
- Accesibile prin `process.env.*`
- Necesare pentru: send-contact-email, send-reminder

## 🔧 Cum setez variabilele în Netlify?

### Opțiunea 1: Prin Web UI
1. Mergi pe site-ul tău în Netlify Dashboard
2. Click **Site Settings**
3. Click **Environment Variables** (în sidebar)
4. Click **Add a variable**
5. Adaugă fiecare variabilă individual:
   - Key: `VITE_SUPABASE_URL`
   - Value: `https://your-project.supabase.co`
   - Scope: **All scopes** (Production, Deploy Previews, Branch deploys)
6. Repetă pentru toate cele 6 variabile

### Opțiunea 2: Prin Netlify CLI
```bash
# Instalează Netlify CLI (dacă nu ai deja)
npm install -g netlify-cli

# Login în Netlify
netlify login

# Link-uiește repo-ul local cu site-ul Netlify
netlify link

# Setează variabilele
netlify env:set VITE_SUPABASE_URL "https://your-project.supabase.co"
netlify env:set VITE_SUPABASE_ANON_KEY "your-anon-key"
netlify env:set SUPABASE_URL "https://your-project.supabase.co"
netlify env:set SUPABASE_ANON_KEY "your-anon-key"
netlify env:set SENDGRID_API_KEY "your-sendgrid-key" # opțional
```

## ✅ Verificare

După setarea variabilelor:

1. **Trigger un nou deploy** (variabilele nu se aplică retroactiv)
   - Mergi în **Deploys** tab
   - Click **Trigger deploy** > **Clear cache and deploy site**

2. **Verifică logs-urile**:
   - Dacă vezi erori despre "Missing Supabase environment variables"
   - Verifică că ai setat variabilele corect
   - Verifică că ai făcut redeploy după setarea variabilelor

3. **Testează funcționalitatea**:
   - Încearcă să trimiți un mesaj de contact
   - Verifică în Netlify Functions logs dacă mesajul a fost salvat
   - Verifică în Supabase dacă mesajul apare în tabel

## 🚨 Erori Comune

### "Cannot read property 'SUPABASE_URL' of undefined"
**Cauză:** Lipsesc variabilele pentru Netlify Functions
**Soluție:** Adaugă `SUPABASE_URL` și `SUPABASE_ANON_KEY` (fără prefix VITE_)

### "Missing Supabase environment variables"
**Cauză:** Variabilele nu sunt setate sau sunt setate greșit
**Soluție:** Verifică spelling-ul și redeploy

### Frontend funcționează, dar Functions nu
**Cauză:** Ai setat doar variabilele VITE_*, lipsesc cele pentru Functions
**Soluție:** Adaugă variabilele fără prefix VITE_

### Functions funcționează local, dar nu pe Netlify
**Cauză:** Local folosești `.env` care are toate variabilele, dar pe Netlify nu sunt setate
**Soluție:** Setează TOATE variabilele în Netlify UI/CLI

## 📊 Tabel Recapitulativ

| Variabilă | Unde e folosită | Obligatorie | Setată în Netlify UI |
|-----------|-----------------|-------------|---------------------|
| `VITE_SUPABASE_URL` | Frontend (React) | ✅ Da | ✅ Da |
| `VITE_SUPABASE_ANON_KEY` | Frontend (React) | ✅ Da | ✅ Da |
| `SUPABASE_URL` | Netlify Functions | ✅ Da | ✅ Da |
| `SUPABASE_ANON_KEY` | Netlify Functions | ✅ Da | ✅ Da |
| `SENDGRID_API_KEY` | Netlify Functions | ❌ Nu (opțional) | ⚠️ Doar dacă vrei email-uri |

## 💡 Best Practices

1. **Folosește aceleași valori** pentru `VITE_SUPABASE_URL` și `SUPABASE_URL` (același URL Supabase)
2. **Folosește aceleași valori** pentru `VITE_SUPABASE_ANON_KEY` și `SUPABASE_ANON_KEY` (același anon key)
3. **Nu commite** fișierul `.env` în Git (e deja în `.gitignore`)
4. **Rotația cheilor**: Dacă schimbi key-urile în Supabase, actualizează-le și în Netlify
5. **Scopes**: Setează variabilele pentru toate scope-urile (Production + Preview + Branches)

## 🎯 Rezultat Final

După configurare corectă:
- ✅ Frontend-ul se conectează la Supabase (programări, login admin, etc.)
- ✅ Netlify Functions pot salva mesaje de contact
- ✅ Netlify Functions pot trimite reminder-uri
- ✅ (Opțional) SendGrid trimite email-uri

---

**Notă:** Dacă ai probleme, verifică Netlify Function logs în **Functions** tab pe site-ul tău Netlify.
