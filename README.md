# Sistem Informasi Manajemen Tugas CleanBandung

Sistem manajemen tugas lengkap dengan AI-powered parsing dan integrasi WhatsApp untuk CleanBandung.

## 🚀 Tech Stack

- **Backend**: Laravel 12 + Inertia.js
- **Frontend**: React.js (monolithic)
- **Database**: MySQL
- **AI Service**: OpenAI GPT-4o-mini (parsing WhatsApp chat)
- **WhatsApp Service**: Node.js + Baileys (microservice)

## ✨ Features

### 🤖 AI-Powered Parsing
- Admin paste chat WhatsApp pelanggan ke textarea
- AI (OpenAI GPT-4o-mini) otomatis ekstrak data
- Form terisi otomatis (nama, alamat, tanggal, jam, paket, dll)
- Tidak perlu input manual!

### 📋 Smart Workflow
1. **Draft Creation**: Save pesanan tanpa agen (status: unassigned)
2. **Assignment**: Pilih agen untuk tugas tertentu
3. **Notification**: WhatsApp otomatis dikirim ke agen
4. **Response**: Agen balas "TERIMA" atau "TOLAK"
5. **Auto-Update**: Status task otomatis berubah

### 💬 WhatsApp Integration
- Notifikasi otomatis ke agen via WhatsApp
- Deteksi reply agen (TERIMA/TOLAK)
- Auto-update status task
- Message history tracking

### 🎨 Modern UI
- Gradient backgrounds & smooth animations
- Responsive design
- Status filtering & color-coded badges
- Card-based layouts

## 📦 Project Structure

```
cleanbdg/
├── app/                          # Laravel application
│   ├── Http/Controllers/         # Controllers (Parser, Task, Agent, Webhook)
│   └── Models/                   # Eloquent models (Agent, Task, WaLog)
├── database/migrations/          # Database schema
├── resources/
│   ├── js/                       # React application
│   │   ├── Pages/                # Inertia pages (CreateTask, TaskList)
│   │   ├── Components/           # React components (AssignModal)
│   │   └── Layouts/              # Layout component
│   └── views/                    # Blade templates
├── whatsapp-service/             # Node.js WhatsApp microservice
│   ├── server.js                 # Express server
│   ├── whatsapp.js               # Baileys integration
│   ├── routes/                   # API routes
│   └── listeners/                # Message listeners
└── routes/web.php                # Application routes
```

## 🛠️ Setup Instructions

### 1. Prerequisites
- PHP 8.2+
- Node.js 18+
- MySQL
- Composer
- npm

### 2. Laravel Setup

```bash
# Clone & install dependencies
composer install
npm install

# Environment
cp .env.example .env
php artisan key:generate

# Configure .env
OPENAI_API_KEY=your_openai_api_key_here
DB_DATABASE=cleanbdg
DB_USERNAME=root
DB_PASSWORD=

# Database
php artisan migrate
php artisan db:seed --class=AgentSeeder

# Run servers
php artisan serve        # Terminal 1
npm run dev             # Terminal 2
```

### 3. WhatsApp Service Setup

```bash
cd whatsapp-service
npm install
npm start               # Terminal 3

# Scan QR code yang muncul
```

### 4. Access Application
- Laravel: http://localhost:8000
- WhatsApp Service: http://localhost:3000

## 📚 Usage Guide

### Create New Task
1. Buka http://localhost:8000/tasks/create
2. Paste chat WhatsApp pelanggan ke textarea
3. Klik "Generate Form via AI"
4. Review data yang di-extract (edit jika perlu)
5. Klik "Simpan Pesanan"

### Assign Agent
1. Buka http://localhost:8000/tasks
2. Filter "Belum Ditugaskan"
3. Klik "Assign Agen" pada task
4. Pilih agen dari dropdown
5. Klik "Assign & Kirim WA"
6. WhatsApp otomatis terkirim ke agen

### Agent Response Flow
1. Agen terima WhatsApp notification
2. Agen balas "TERIMA" atau "TOLAK"
3. Status task otomatis update (accepted/rejected)
4. Agen dapat konfirmasi otomatis

## 🔧 Environment Variables

```env
# OpenAI
OPENAI_API_KEY=sk-...

# Database
DB_CONNECTION=mysql
DB_DATABASE=cleanbdg
DB_USERNAME=root
DB_PASSWORD=

# WhatsApp Service (optional)
WHATSAPP_SERVICE_URL=http://localhost:3000
```

## 📖 API Documentation

### Parser API
**POST** `/api/parser/extract`
```json
{
  "text": "Nama : John Doe\\nAlamat detail : ..."
}
```

### Agent API
**GET** `/api/agents` - Get active agents

### WhatsApp Webhooks
- **POST** `/api/webhook/status` - Update WA delivery status
- **POST** `/api/webhook/reply` - Handle agent replies

### WhatsApp Service API
**POST** `http://localhost:3000/send-message`
```json
{
  "to": "628123456789",
  "message": "...",
  "task_id": 1,
  "wa_log_id": 5
}
```

## 🗄️ Database Schema

### DBML Schema (NEW! 🎉)

Database schema didefinisikan dalam DBML (Database Markup Language) untuk visualisasi dan dokumentasi yang lebih baik.

**Files**:
- [`database/schema.dbml`](./database/schema.dbml) - Complete DBML schema definition
- [`database/SCHEMA-README.md`](./database/SCHEMA-README.md) - Comprehensive documentation
- [`database/QUICK-START.md`](./database/QUICK-START.md) - Quick guide untuk generate ERD

**Generate ERD**:
1. Copy isi `database/schema.dbml`
2. Buka https://dbdiagram.io/d
3. Paste di editor
4. Export as PNG/PDF/SQL

**Database Tables**:

### Core Tables

- `id`, `name`, `whatsapp_number`, `is_active`

### tasks
- `id`, `order_code`, `customer_name`, `address`
- `booking_date`, `start_time`, `end_time`, `duration`
- `package_type`, `moving_service_note`
- `agent_id` (nullable), `status` (enum)

### wa_logs
- `id`, `task_id`, `recipient`, `message`
- `status`, `response_text`

## 🎯 Task Status Flow

```
unassigned → assigned → accepted → done
                     ↓
                  rejected
                     ↓
                 cancelled
```

## 🔐 Security Notes

- WhatsApp service requires QR authentication
- OpenAI API key harus di-protect
- Webhook endpoints tidak authenticated (add middleware di production)
- CSRF protection enabled untuk web forms

## 📝 Sample Data

Run seeder untuk create 3 sample agents:
```bash
php artisan db:seed --class=AgentSeeder
```

Agents:
- Budi Santoso (628123456789)
- Siti Nurhaliza (628234567890)
- Ahmad Fauzi (628345678901)

## 🐛 Troubleshooting

### Database Connection Failed
- Check MySQL running
- Verify .env database credentials
- Run `php artisan config:clear`

### WhatsApp Not Connected
- Ensure session folder exists
- Re-scan QR code
- Check port 3000 available

### OpenAI Parsing Failed
- Verify API key in .env
- Check OpenAI account has credits
- Try different model (gpt-4o vs gpt-4o-mini)

### WhatsApp Message Not Sent
- WhatsApp service must be running
- Check WHATSAPP_SERVICE_URL in .env
- Verify agent phone number format

## 📄 Documentation

- [Implementation Plan](./implementation_plan.md)
- [Walkthrough](./walkthrough.md)
- [WhatsApp Service README](./whatsapp-service/README.md)
- **[Database Schema (DBML)](./database/SCHEMA-README.md)** ⭐ NEW!
- [Quick Start: Generate ERD](./database/QUICK-START.md)

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## 📞 Support

For issues or questions, please contact the development team.

---

Built with ❤️ for CleanBandung
