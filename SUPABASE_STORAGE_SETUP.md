# Setup Supabase Storage pentru Upload Imagini

## 📦 Pasul 1: Creează Storage Bucket

1. Mergi în **Supabase Dashboard** → Proiectul tău
2. Click pe **Storage** în sidebar
3. Click **New bucket**
4. Setează:
   - **Name**: `images`
   - **Public bucket**: ✅ DA (checked) - Important pentru imagini publice!
   - **File size limit**: 50MB (opțional)
   - **Allowed MIME types**: `image/jpeg, image/jpg, image/png` (opțional)

5. Click **Create bucket**

## 🔒 Pasul 2: Setează Politici de Securitate

După crearea bucket-ului, trebuie să setezi politici RLS:

### În Supabase Dashboard:

1. Mergi la **Storage** → Click pe bucket-ul `images`
2. Click pe **Policies** tab
3. Adaugă următoarele politici:

#### Policy 1: Public Read Access
```sql
-- Permite citirea publică a imaginilor
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'images' );
```

#### Policy 2: Authenticated Upload
```sql
-- Permite upload doar pentru utilizatori autentificați (admin)
CREATE POLICY "Authenticated users can upload images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'images' );
```

#### Policy 3: Authenticated Delete
```sql
-- Permite ștergerea doar pentru utilizatori autentificați (admin)
CREATE POLICY "Authenticated users can delete images"
ON storage.objects FOR DELETE
TO authenticated
USING ( bucket_id = 'images' );
```

### SAU folosește SQL Editor:

Mergi în **SQL Editor** și rulează:

```sql
-- Enable RLS on storage.objects (dacă nu e deja activat)
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Politică pentru citire publică
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'images' );

-- Politică pentru upload (doar admin autentificat)
DROP POLICY IF EXISTS "Authenticated users can upload images" ON storage.objects;
CREATE POLICY "Authenticated users can upload images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'images' );

-- Politică pentru delete (doar admin autentificat)
DROP POLICY IF EXISTS "Authenticated users can delete images" ON storage.objects;
CREATE POLICY "Authenticated users can delete images"
ON storage.objects FOR DELETE
TO authenticated
USING ( bucket_id = 'images' );
```

## ✅ Pasul 3: Testează Upload-ul

1. Login ca admin în aplicație (`/admin/login`)
2. Mergi în **Dashboard** → Tab **Galerie**
3. Click **Adaugă Imagine**
4. Selectează un fișier JPG/PNG de pe laptop
5. Click **Încarcă**

### Dacă primești eroare:

**"Bucket images not found":**
- Verifică că ai creat bucket-ul cu numele exact `images` (lowercase)

**"new row violates row-level security policy":**
- Verifică că politicile RLS sunt setate corect
- Verifică că ești autentificat ca admin

**"File upload failed":**
- Verifică că fișierul e JPG/PNG
- Verifică dimensiunea fișierului (max 50MB default)

## 🗂️ Structura în Storage

După upload, imaginile vor fi stocate în:
```
Storage → images → gallery/
  ├── abc123-1234567890.jpg
  ├── def456-1234567891.png
  └── ...
```

## 📊 Ce se întâmplă la upload:

1. **Frontend** (AdminDashboard):
   - User selectează fișier
   - Click "Încarcă"

2. **Upload în Storage**:
   - Fișierul e uploadat în `images/gallery/`
   - Se generează un nume unic: `random-timestamp.extension`

3. **Salvare în Database**:
   - Se obține URL-ul public al imaginii
   - Se salvează în tabelul `gallery_images`:
     - `url`: URL public din Storage
     - `title`: Titlu sau numele fișierului
     - `order_index`: Ordine pentru afișare

4. **Afișare pe Site**:
   - HomePage preia imaginile din `gallery_images`
   - Afișează în carousel folosind URL-urile din Storage

## 🔄 Flowchart Complet:

```
User Upload (Admin)
    ↓
Supabase Storage (images/gallery/)
    ↓
Get Public URL
    ↓
Save to gallery_images table
    ↓
Display on HomePage (Carousel)
```

## 🚨 Troubleshooting

### Eroarea: "Bucket images not found"
**Soluție:** Creează bucket-ul `images` în Supabase Storage

### Eroarea: "RLS policy violation"
**Soluție:** Rulează SQL-ul cu politicile de mai sus

### Imaginile nu se afișează pe HomePage
**Soluție:** 
- Verifică că bucket-ul e **Public**
- Verifică că politica de SELECT permite acces public
- Verifică în browser console dacă URL-ul imaginii e corect

### Upload lent
**Normal!** Imaginile sunt uploadate în Supabase Storage (cloud). 
- Timp mediu: 2-10 secunde pentru 1-5MB
- Se afișează spinner în timpul upload-ului

## ✨ Features Implementate:

✅ Upload fișier de pe laptop (JPG, PNG)
✅ Preview nume fișier și dimensiune
✅ Loading indicator în timpul upload-ului
✅ Validare tip fișier (accept doar image/*)
✅ URL-uri publice automate din Storage
✅ Ștergere imagini (șterge și din Storage)
✅ Afișare în carousel pe HomePage

---

**Next Steps după setup:**
1. Creează bucket-ul `images` în Supabase
2. Setează politicile RLS
3. Testează upload-ul din Admin Dashboard
4. Imaginile vor apărea automat în carousel pe HomePage! 🎉
