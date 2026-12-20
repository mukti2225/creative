# CreativeOS — Personal Studio

Source code Next.js (App Router), TypeScript, React, Prisma 7, Better Auth, PostgreSQL dan Supabase Storage (opsional). Konversi CreativeOS versi ChatGPT Sites ke aplikasi mandiri untuk satu akun pribadi atau sejumlah pengguna dengan workspace terpisah.

## Fitur
- Dashboard, CRUD brand kustom (warna, font, audiens, tone of voice, pillar, guideline).
- Idea Bank, Creative Brief, production Kanban drag-and-drop, kalender publikasi.
- Trend Radar (sumber dan catatan manual), Asset Library (tautan dan file privat opsional), analytics manual.
- Copy prompt AI dengan konteks brand; **tidak memanggil AI API** atau scraping tren otomatis.
- Email/password via Better Auth, data PostgreSQL terisolasi per akun, revisi optimistik untuk mencegah kehilangan perubahan lintas perangkat; simpan eksplisit.
- Impor/ekspor JSON dari CreativeOS sebelumnya. Demo lokal di /demo.
- UI responsif, CSS kustom (mempertahankan tampilan asli), ikon Lucide. Bukan shadcn/Tailwind.

## 1. Jalankan demo tanpa database

Kebutuhan Node.js >=22.12 (disarankan 22 LTS atau 24 LTS), npm.

```bash
npm ci
npm run dev
```

Buka http://localhost:3000/demo. Mode ini berbeda dengan workspace cloud: localStorage browser dengan dua contoh brand. Gunakan halaman Pengaturan > Ekspor backup untuk migrasi. Build juga dapat berjalan tanpa kredensial, tetapi login dan cloud API memerlukan env yang valid saat runtime.

## 2. Konfigurasi cloud Supabase

1. Buat proyek Supabase di https://supabase.com/dashboard.
2. Pada dashboard > Connect, ambil connection string PostgreSQL. Escape karakter khusus pada password dengan URL encoding. Untuk Vercel gunakan transaction pooler untuk DATABASE_URL; DIRECT_URL gunakan direct connection untuk migrasi (jika IPv6 tidak tersedia, gunakan session pooler yang mendukung migrasi). Gunakan kredensial pemilik database server, bukan anon key.
3. Salin .env.example menjadi .env (jangan commit .env):

```bash
cp .env.example .env
openssl rand -base64 32
```

Windows PowerShell: `Copy-Item .env.example .env`. Buat secret acak panjang, simpan hanya di env.
4. Isi DATABASE_URL, DIRECT_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL=http://localhost:3000.
5. Untuk workspace pribadi, isi ALLOWED_SIGNUP_EMAIL dengan email milikmu. Jalankan pendaftaran saat deployment masih lokal/pribadi, kemudian set DISABLE_SIGNUP=true setelah akun berhasil dibuat. Validasi email via link/verifikasi email dan reset password belum diimplementasikan; pembatasan email tanpa verifikasi bukan bukti kepemilikan email. Jangan buka pendaftaran publik jika tidak diperlukan.
6. Jalankan:

```bash
npm run db:deploy
npm run db:generate
npm run dev
```

Buka http://localhost:3000, klik Daftar sekali, lalu Masuk. Restart setelah mengganti env. SQL migration awal sudah tersedia. Gunakan `npm run db:migrate -- --name perubahan` hanya untuk perubahan schema berikutnya pada database development. Jangan reset database produksi.
Migrasi mengaktifkan RLS tanpa policy pada tabel internal agar API Supabase publik tidak membuka data auth/workspace. Prisma mengakses database melalui koneksi backend pemilik database.

### Cloud file storage (opsional)

- Supabase Storage > Buckets > buat bucket privat bernama creativeos-assets (atau nama di SUPABASE_BUCKET). **Jangan aktifkan Public bucket.**
- Isi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY dengan URL dan key server-side yang sesuai. Jangan gunakan NEXT_PUBLIC_.
- Asset Library mendukung upload PNG, JPEG, WEBP, GIF, PDF, MP4 hingga 3 MB melalui API Next.js. File disimpan dengan prefix ID akun; akses unduh lewat signed URL berlaku 60 detik.
- Untuk desain/video besar gunakan tautan Figma/Drive atau mekanisme upload langsung yang dapat dikembangkan kemudian. Menghapus metadata asset tidak menghapus objek dari bucket; hapus file yang sudah tidak dibutuhkan secara manual di dashboard Supabase. Backup JSON hanya metadata, bukan isi file. File yang diupload namun form dibatalkan dapat menjadi orphan. Upload eksternal belum diuji dengan bucket nyata.

## 3. Deploy ke Vercel

1. Buat repository GitHub pribadi baru, commit seluruh source (kecuali .env, node_modules, .next, generated).
2. Buka Vercel > Add New Project > Import repo. Framework preset Next.js, root directory direktori yang berisi package.json, install command npm ci, build command npm run build.
3. Set Environment Variables sesuai .env.example. Gunakan BETTER_AUTH_URL = origin domain produksi (contoh https://creativeos-milikmu.vercel.app), **tanpa path dan tanpa trailing slash**. Atur URL yang tepat untuk setiap environment terpisah; contoh source ini mengharapkan origin yang sama untuk mutasi API. Preview URL dinamis tidak otomatis diizinkan.
4. Dari komputer lokal/CI yang memiliki DIRECT_URL produksi, lakukan npm run db:deploy **sebelum** membuka aplikasi produksi. Tidak ada migrasi/reset otomatis pada Vercel build.
5. Deploy, login dengan akun yang sudah dibuat. Akses dari perangkat lain dengan akun dan origin yang sama, lalu muat ulang untuk melihat data terkini.

## 4. Migrasi data ChatGPT Sites lama

Buka situs CreativeOS lama > Pengaturan > Ekspor backup. Di aplikasi Next.js, login ke akun cloud > Pengaturan > Impor backup. JSON schema diperiksa, dan impor mengganti seluruh workspace setelah konfirmasi. Ekspor data cloud sebelumnya apabila perlu.

## 5. Struktur project

```
app/
  api/auth/[...all]/route.ts  Better Auth
  api/workspace/route.ts    API GET/PUT snapshot per akun
  api/assets/route.ts       Upload/download privat
  demo/page.tsx             Workspace lokal
  login/page.tsx            Login/registrasi
  page.tsx                   Halaman cloud terlindungi session
  globals.css                Desain responsif
components/
  workspace.tsx              Dashboard, modul, form dan navigasi
  login.tsx                  Auth UI
lib/
  auth.ts                    Konfigurasi Better Auth server
  auth-client.ts             Auth React client
  prisma.ts                  Prisma PostgreSQL driver
  workspace.ts               Zod schema dan tipe data
prisma/
  schema.prisma
  migrations/                SQL migration
tests/                       Tes validasi data dan kompatibilitas backup
.env.example
```

## 6. Desain data dan batas MVP

PostgreSQL menyimpan tabel User, Session, Account, Verification dan Workspace. Workspace menyimpan brands, contents, trends, assets dalam JSONB snapshot per user. Ini sengaja sederhana untuk personal studio, mendukung backup asli dan atomic revision check. Bukan skema relational per entitas; untuk SaaS tim berukuran besar, normalisasikan Brand, Content, Asset, dan role-based membership kemudian.

API workspace berisi sesi terotentikasi, scoping userId, validasi Zod, origin check dan optimistic concurrency. Bila dua perangkat menyimpan versi yang berbeda, server menolak perubahan versi lama (HTTP 409); muat ulang lalu ulangi edit. Tidak ada autosave on keystroke atau realtime collaborative editing. Saat ini versi data disinkronkan pada load/reload setelah simpan sukses. Payload maksimal 2.000.000 karakter; file fisik disimpan terpisah. Batas item dan field ada di schema. Metrics tidak mengambil data platform sosial otomatis. 
Tidak ada payment, email verification/reset password, atau kolaborasi tim. Untuk produksi publik, tambahkan security review, rate limiting infrastruktur, verifikasi email, observabilitas dan backup database reguler.

## 7. Pemeriksaan lokal

```bash
npm test
npm run typecheck
npm run build
npx prisma validate
```

Dokumentasi referensi:
- Next.js: https://nextjs.org/docs
- Better Auth + Prisma: https://better-auth.com/docs/adapters/prisma
- Prisma PostgreSQL dan driver adapter: https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/postgresql
- Supabase Storage: https://supabase.com/docs/guides/storage
- Vercel: https://vercel.com/docs/frameworks/nextjs

### Uji integrasi (opsional)

Jalankan hanya pada database testing lokal yang dapat dibuang, dengan registrasi diizinkan:
```bash
TEST_BASE_URL=http://127.0.0.1:3137 node tests/integration.mjs
```
Tes membuat dua akun dummy, menguji login, session, penyimpanan workspace, isolasi data, konflik revisi, serta route demo/protected. Sesuaikan port dan BETTER_AUTH_URL pada server testing. Jangan menjalankan terhadap database produksi.

Hasil verifikasi saat pembuatan: Prisma validate dan migration deploy berhasil, TypeScript berhasil, production build berhasil, empat tes unit lulus dan delapan pengecekan integrasi lulus dengan PostgreSQL lokal. Deployment Vercel dan upload ke Supabase Storage asli belum dijalankan karena membutuhkan akun/kredensial pengguna.
