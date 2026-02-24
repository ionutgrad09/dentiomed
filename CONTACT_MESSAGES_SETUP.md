# DentioMed - Setup Contact Messages

## 📧 Sistem Contact Messages Implementat!

Am adăugat funcționalitatea completă pentru mesaje de contact:

### ✅ Ce am implementat:

1. **Tabel nou în Supabase:** `contact_messages`
2. **Netlify Function:** `send-contact-email.ts` pentru salvarea mesajelor
3. **Admin Panel:** Tab nou "Mesaje Contact" pentru vizualizarea mesajelor
4. **Interface TypeScript:** `ContactMessage` în `supabase.ts`

### 📋 Pași pentru activare:

#### 1. Actualizează baza de date Supabase

Rulează scriptul `database-setup.sql` în Supabase SQL Editor. Acest script va crea:
- Tabelul `contact_messages` cu coloane: id, name, email, message, status, created_at
- Indexuri pentru performanță
- Politici RLS pentru securitate

```sql
-- Tabelul este deja inclus în database-setup.sql
-- Doar rulează întregul script
```

#### 2. Testează funcționalitatea

1. **Frontend (ContactPage):**
   - Mergi pe `/contact`
   - Completează formularul de contact
   - Trimite un mesaj test

2. **Backend:**
   - Mesajul va fi salvat automat în Supabase în tabelul `contact_messages`
   - Status-ul implicit este `unread`

3. **Admin Panel:**
   - Loghează-te ca admin la `/admin/login`
   - Mergi pe tab-ul "Mesaje Contact" (al 2-lea tab)
   - Vei vedea toate mesajele primite
   - Poți marca mesajele ca citite
   - Poți șterge mesajele

### 🎨 Caracteristici Admin Panel:

- **Badge "Necitit"** pentru mesaje noi (evidențiate cu albastru)
- **Badge "Citit"** pentru mesaje deschise
- **Buton "Marchează ca citit"** pentru mesaje noi
- **Buton "Șterge"** pentru toate mesajele
- **Tabel sortат** după data creării (cele mai noi primele)
- **Preview mesaj** cu maxim 2 linii (text trunchiat)

### 📧 Opțional: Configurare Email (SendGrid)

Pentru a primi email-uri automate când cineva trimite un mesaj:

#### 1. Instalează SendGrid:
```bash
npm install @sendgrid/mail
```

#### 2. Obține API Key de la SendGrid:
- Mergi pe https://sendgrid.com
- Creează cont gratuit
- Generează API Key în Settings > API Keys
- Verifică un email de la care vei trimite (Settings > Sender Authentication)

#### 3. Configurează variabilele de mediu:

**Local (.env):**
```env
SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxxxxxxx
```

**Netlify:**
- Mergi în Site Settings > Environment Variables
- Adaugă `SENDGRID_API_KEY` cu valoarea ta

#### 4. Decomentează codul din `send-contact-email.ts`:

Deschide `netlify/functions/send-contact-email.ts` și decomentează secțiunea SendGrid (liniile ~45-75):

```typescript
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const msg = {
  to: 'contact@dentiomed.ro', // Email-ul tău
  from: 'noreply@dentiomed.ro', // Email verificat în SendGrid
  subject: `Mesaj nou de la ${name}`,
  // ... rest of code
};

await sgMail.send(msg);
```

**Important:** Schimbă email-urile:
- `to`: Email-ul tău unde vrei să primești notificări
- `from`: Email-ul verificat în SendGrid

### 📊 Structura Contact Messages:

```typescript
interface ContactMessage {
  id: string;              // UUID automat
  name: string;            // Numele persoanei
  email: string;           // Email-ul persoanei
  message: string;         // Mesajul complet
  status: 'unread' | 'read' | 'archived';
  created_at: string;      // Timestamp automat
}
```

### 🔒 Securitate (RLS):

- ✅ **Oricine** poate CREA mesaje de contact (public)
- ✅ **Doar admin-ii autentificați** pot VEDEA mesajele
- ✅ **Doar admin-ii autentificați** pot ACTUALIZA mesajele (mark as read)
- ✅ **Doar admin-ii autentificați** pot ȘTERGE mesajele

### 🎯 Flow complet:

1. **User** completează formularul pe `/contact`
2. **Frontend** trimite POST la `/.netlify/functions/send-contact-email`
3. **Netlify Function** salvează mesajul în Supabase
4. **(Opțional)** Netlify Function trimite email prin SendGrid
5. **Admin** vede mesajul în dashboard cu status "Necitit"
6. **Admin** marchează mesajul ca citit sau îl șterge

### 🚀 Gata!

Sistemul de contact este acum complet funcțional! 

Pentru întrebări sau probleme, verifică:
- Supabase logs pentru erori de bază de date
- Netlify Function logs pentru erori de backend
- Browser console pentru erori de frontend

---

**Next Steps:**
1. Rulează `database-setup.sql` în Supabase
2. Testează trimiterea unui mesaj
3. Verifică în Admin Panel dacă apare
4. (Opțional) Configurează SendGrid pentru email-uri
