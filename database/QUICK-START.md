# 🚀 Quick Start: Generate ERD

## Step-by-Step Guide

### 1️⃣ Copy DBML Schema

Buka file `database/schema.dbml` dan copy semua isinya (gunakan Ctrl+A, Ctrl+C).

### 2️⃣ Open dbdiagram.io

Buka browser dan kunjungi:
```
https://dbdiagram.io/d
```

### 3️⃣ Paste Schema

1. Klik di area editor (kiri)
2. Delete semua contoh code yang ada (Ctrl+A, Delete)
3. Paste DBML schema (Ctrl+V)
4. ERD akan otomatis ter-generate di kanan!

### 4️⃣ Customize Layout

- **Drag tables** untuk arrange posisi
- **Zoom**: Ctrl + scroll atau tombol zoom
- **Auto-arrange**: Click icon "Auto arrange" di toolbar

### 5️⃣ Export Diagram

Click tombol **Export**, pilih format:
- 📸 **PNG** - untuk dokumentasi
- 📄 **PDF** - untuk presentasi
- 💾 **SQL** - untuk database migration

### 6️⃣ Save Project (Optional)

- Click **Save** di toolbar
- Login dengan Google/GitHub (gratis)
- Beri nama project: "CleanBandung Database"
- Share link dengan team

## 📸 Preview

Setelah paste DBML, Anda akan melihat ERD seperti ini:

- ✅ **11 Tables** dengan semua fields
- ✅ **Relationships** ditampilkan dengan panah
- ✅ **Primary Keys** (🔑 icon)
- ✅ **Foreign Keys** (dengan garis penghubung)
- ✅ **Color-coded tables** untuk readability

## 💡 Tips

1. **Arrange Tables by Domain**:
   - Group core tables (agents, tasks, wa_logs) together
   - Auth tables (users, sessions) di area terpisah
   - System tables (jobs, cache) di pojok

2. **Use Notes**:
   - Hover table untuk lihat notes/comments
   - Click field untuk detail

3. **Collaborate**:
   - Share diagram link dengan team
   - Real-time collaboration (dengan login)

## 🎨 Color Customization

Di dbdiagram.io, Anda bisa customize warna:

```dbml
Table agents [headercolor: #3498db] {
  // ... fields
}
```

## Happy Modeling! 🎉
