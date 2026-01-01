# Database Schema Documentation

## DBML Schema untuk CleanBandung

File `schema.dbml` adalah definisi lengkap struktur database CleanBandung menggunakan DBML (Database Markup Language).

## 📊 Visualisasi ERD

Untuk generate ERD diagram:

1. **Online (Recommended)**:
   - Buka https://dbdiagram.io/
   - Copy isi file `schema.dbml`
   - Paste ke editor
   - Diagram akan ter-generate otomatis!

2. **Export Diagram**:
   - Dari dbdiagram.io, klik "Export"
   - Pilih format: PNG, PDF, atau SQL

3. **Export SQL**:
   - Klik "Export to SQL"
   - Pilih database: MySQL, PostgreSQL, SQL Server, dll
   - Download SQL file untuk migrasi

## 📋 Struktur Database

### Core Domain Tables

#### `agents`
Tabel master untuk agent/pekerja CleanBandung:
- `id`: Primary key
- `name`: Nama agent
- `whatsapp_number`: Nomor WhatsApp (unique, format: 628xxx)
- `is_active`: Status aktif/nonaktif

#### `tasks`
Tabel pesanan/tugas dari pelanggan:
- `id`: Primary key
- `order_code`: Kode pesanan unik
- `customer_name`: Nama pelanggan
- `address`: Alamat detail
- `booking_date`: Tanggal booking
- `start_time`, `end_time`: Waktu pekerjaan
- `duration`: Durasi (e.g: "2 jam", "1 hari")
- `package_type`: Jenis paket (e.g: "Basic", "Premium")
- `moving_service_note`: Catatan khusus
- `agent_id`: Foreign key ke agents (nullable)
- `status`: Enum status task

**Status Flow**:
```
unassigned → assigned → accepted → done
                     ↓
                  rejected
                     ↓
                 cancelled
```

#### `wa_logs`
Log histori WhatsApp:
- `id`: Primary key
- `task_id`: Foreign key ke tasks
- `recipient`: Nomor penerima WhatsApp
- `message`: Isi pesan
- `status`: pending, sent, delivered, failed
- `response_text`: Response agent (TERIMA/TOLAK)

### Authentication Tables

- `users`: Admin/staff system
- `password_reset_tokens`: Token reset password
- `sessions`: Session management

### Laravel System Tables

- `cache`, `cache_locks`: Cache storage
- `jobs`, `job_batches`, `failed_jobs`: Queue management

## 🔗 Relationships

### One-to-Many Relationships

1. **agents → tasks**
   - Satu agent bisa punya banyak tasks
   - `tasks.agent_id` → `agents.id`
   - Delete behavior: SET NULL (preserve history)

2. **tasks → wa_logs**
   - Satu task bisa punya banyak WA logs
   - `wa_logs.task_id` → `tasks.id`
   - Delete behavior: CASCADE (cleanup logs)

3. **users → sessions**
   - Satu user bisa punya banyak sessions
   - `sessions.user_id` → `users.id`

## 🔍 Indexes

Untuk performance optimization:

- `tasks`: agent_id, status, booking_date
- `wa_logs`: task_id, status
- `sessions`: user_id, last_activity
- `jobs`: queue

## 💼 Business Logic

### 1. AI Parsing Flow
```
Admin paste WhatsApp chat
    ↓
OpenAI GPT-4o-mini parse
    ↓
Extract data (nama, alamat, tanggal, dll)
    ↓
Auto-fill form
    ↓
Save as task (status: unassigned)
```

### 2. Assignment Flow
```
Admin pilih unassigned task
    ↓
Assign ke agent
    ↓
Status → 'assigned'
    ↓
WhatsApp notification sent
    ↓
wa_logs entry created (pending)
```

### 3. Agent Response Flow
```
Agent balas WhatsApp
    ↓
"TERIMA" → status: accepted
"TOLAK" → status: rejected
    ↓
wa_logs.response_text updated
    ↓
Webhook update status
```

## 🛠️ Usage

### Update Schema

Jika ada perubahan database:

1. Edit `schema.dbml`
2. Preview di dbdiagram.io
3. Generate migration Laravel jika perlu
4. Commit ke git

### Generate Migration dari DBML

Future enhancement: Bisa dibuat tool untuk auto-generate Laravel migrations dari DBML.

### Best Practices

1. **Selalu update schema.dbml** saat ada perubahan database
2. **Commit DBML file** ke version control
3. **Export ERD diagram** untuk dokumentasi
4. **Sync dengan migrations** yang ada di `database/migrations/`

## 📚 DBML Syntax Reference

### Field Types
```dbml
bigint              // Laravel: bigInteger
varchar             // Laravel: string
text                // Laravel: text
mediumtext          // Laravel: mediumText
longtext            // Laravel: longText
date                // Laravel: date
time                // Laravel: time
timestamp           // Laravel: timestamp
boolean             // Laravel: boolean
integer             // Laravel: integer
tinyint             // Laravel: tinyInteger
```

### Field Attributes
```dbml
[primary key]       // Primary key
[not null]          // Required field
[null]              // Nullable field
[unique]            // Unique constraint
[default: value]    // Default value
[increment]         // Auto increment
[ref: > table.id]   // Foreign key
[note: 'text']      // Field comment
```

### Relationship Types
```dbml
>   // many-to-one
<   // one-to-many
-   // one-to-one
<>  // many-to-many
```

### Delete Behaviors
```dbml
[delete: cascade]    // ON DELETE CASCADE
[delete: set null]   // ON DELETE SET NULL
[delete: restrict]   // ON DELETE RESTRICT
[delete: no action]  // ON DELETE NO ACTION
```

## 🔧 Tools

- **dbdiagram.io**: Online ERD generator
- **VS Code Extension**: DBML Language (syntax highlighting)
- **CLI Tools**: dbdocs (documentation), dbml-cli (converter)

## 📖 Additional Resources

- DBML Documentation: https://dbml.dbdiagram.io/docs
- dbdiagram.io: https://dbdiagram.io/
- GitHub: https://github.com/holistics/dbml

---

**Maintained by**: CleanBandung Development Team  
**Last Updated**: November 2025
