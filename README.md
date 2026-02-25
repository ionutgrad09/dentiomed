# DentioMed - Website Cabinet Stomatologic

Website modern și complet funcțional pentru cabinet stomatologic, construit cu React, TypeScript, Material UI și Supabase.

## ✨ Funcționalități

### Pentru Utilizatori:
- 🏠 **Pagină principală** cu parallax scrolling și carousel de imagini
- 📅 **Sistem de programare online** cu verificare sloturi disponibile
- 📧 **Formular de contact** cu salvare în bază de date
- ⚠️ **Banner global** pentru mesaje importante
- 📱 **Design 100% responsive** (mobile → desktop)
- 🎨 **UI modern** cu butoane rotunjite și animații

### Pentru Administratori:
- 🔐 **Login securizat** cu Supabase Authentication
- 📊 **Dashboard complet** cu 5 secțiuni:
  1. **Programări** - vizualizare și ștergere programări
  2. **Mesaje Contact** - ⭐ **NOU!** Vizualizare mesaje de contact
  3. **Program Lucru** - configurare program zilnic
  4. **Galerie** - gestionare imagini afișate pe homepage
  5. **Mesaj Global** - setare banner de avertizare
- 🔔 **Reminder-uri automate** pentru programări (24h și 2h înainte)

## 🚀 Quick Start

### 1. Instalare dependențe
```bash
npm install
```

### 2. Configurare Supabase

1. Creează cont pe [Supabase](https://supabase.com)
2. Creează un proiect nou
3. Rulează scriptul `database-setup.sql` în SQL Editor
4. Copiază URL-ul și API Key-ul din Project Settings

### 3. Configurare Environment Variables

Creează fișierul `.env` în root:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Opțional - pentru email-uri
SENDGRID_API_KEY=your-sendgrid-api-key
```

### 4. Creează Admin User

În Supabase Dashboard:
1. Mergi la **Authentication > Users**
2. Click **Add User** > **Create new user**
3. Introdu email și parolă
4. Folosește aceste credențiale pe `/admin/login`

### 5. Rulare locală

```bash
npm run dev
```

Aplicația va rula pe `http://localhost:5173`

## 📧 Sistem Contact Messages - ⭐ NOU!

Am implementat un sistem complet pentru gestionarea mesajelor de contact:

### Funcționalități:
- ✅ Salvare automată mesaje în Supabase
- ✅ Vizualizare mesaje în Admin Panel
- ✅ Status "Necitit" / "Citit" pentru fiecare mesaj
- ✅ Posibilitate de a șterge mesajele
- ✅ (Opțional) Trimitere email automat prin SendGrid

### Pentru detalii complete, vezi:
👉 **[CONTACT_MESSAGES_SETUP.md](./CONTACT_MESSAGES_SETUP.md)**

## 🗂️ Structura Proiectului

```
dentiomed/
├── src/
│   ├── components/          # Componente reutilizabile
│   │   ├── ImageCarousel.tsx
│   │   ├── Navbar.tsx
│   │   ├── ParallaxSection.tsx
│   │   └── ProtectedRoute.tsx
│   ├── context/
│   │   └── AuthContext.tsx  # Context pentru autentificare
│   ├── lib/
│   │   └── supabase.ts      # Client Supabase + TypeScript interfaces
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── AppointmentPage.tsx
│   │   ├── ContactPage.tsx
│   │   ├── AdminLoginPage.tsx
│   │   └── AdminDashboard.tsx  # ⭐ Include tab Mesaje Contact
│   ├── theme/
│   │   └── theme.ts         # Temă MUI personalizată
│   ├── App.tsx              # Rutare
│   └── main.tsx
├── netlify/
│   └── functions/
│       ├── send-contact-email.ts  # ⭐ Salvează mesaje + (opțional) trimite email
│       └── send-reminder.ts       # Reminder-uri pentru programări
├── database-setup.sql       # ⭐ Include tabel contact_messages
├── netlify.toml
└── README.md
```

## 📱 Tehnologii Folosite

- **Frontend:**
  - React 18
  - TypeScript
  - Material UI v7 (cu Stack pentru layout responsive)
  - React Router v6
  - date-fns pentru manipulare date

- **Backend:**
  - Supabase (PostgreSQL + Authentication + Row Level Security)
  - Netlify Functions (Serverless)
  - SendGrid (opțional, pentru email-uri)

## 🎨 Design Features

- ✅ **100% Responsive** cu Stack layout (fără Grid MUI)
- ✅ **Parallax scrolling** pentru efecte moderne
- ✅ **Image carousel** automat cu tranziții smooth
- ✅ **Butoane rotunjite** și animații hover
- ✅ **Gradient backgrounds** pentru titluri
- ✅ **Card-uri cu shadow** și efecte de hover

## 🔒 Securitate

- **Row Level Security (RLS)** în Supabase
- **Protected Routes** pentru admin
- **Autentificare** prin Supabase Auth
- **Type safety** cu TypeScript
- **Validare** pe frontend și backend

## 📊 Baza de Date

### Tabele:
1. **appointments** - Programări
2. **contact_messages** - ⭐ Mesaje de contact
3. **working_hours** - Program de lucru
4. **gallery_images** - Galerie imagini
5. **global_messages** - Mesaje globale/banner

Toate cu **RLS policies** configurate!

## 🚀 Deploy pe Netlify

1. Push proiectul pe GitHub
2. Conectează repo-ul la Netlify
3. Setează Environment Variables în **Site Settings > Environment Variables**:
   
   **Pentru Frontend (React/Vite):**
   - `VITE_SUPABASE_URL` = https://your-project.supabase.co
   - `VITE_SUPABASE_ANON_KEY` = your-anon-key
   
   **Pentru Backend (Netlify Functions):**
   - `SUPABASE_URL` = https://your-project.supabase.co
   - `SUPABASE_ANON_KEY` = your-anon-key
   
   **Opțional (pentru email-uri):**
   - `SENDGRID_API_KEY` = your-sendgrid-api-key

4. Deploy automat! 🎉

**💡 TIP:** Ambele seturi de variabile sunt necesare - unul pentru frontend, altul pentru Netlify Functions!

📖 **Pentru detalii complete despre configurarea variabilelor, vezi:**
- 👉 **[NETLIFY_ENV_VARS.md](./NETLIFY_ENV_VARS.md)** - Ghid complet cu instrucțiuni pas-cu-pas
- 👉 **[ENV_VARS_VISUAL_GUIDE.md](./ENV_VARS_VISUAL_GUIDE.md)** - Ghid vizual cu diagrame

## 🆘 Probleme Comune

**Mesajele de contact nu apar în admin**
- Verifică că tabelul `contact_messages` există în Supabase
- Verifică RLS policies pentru tabel
- Vezi detalii în **CONTACT_MESSAGES_SETUP.md**

**Admin login nu funcționează**
- Verifică că ai creat user-ul în Supabase Authentication

---

**DentioMed** - Website modern pentru cabinetul tău stomatologic! 🦷✨
