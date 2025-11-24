# CleanBandung WhatsApp Service

Microservice untuk mengirim dan menerima pesan WhatsApp menggunakan Baileys.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Konfigurasi (opsional):
   - Edit `config.js` untuk mengubah port atau Laravel URL
   - Atau set environment variables:
     - `PORT`: Port server (default: 3000)
     - `LARAVEL_URL`: URL Laravel app (default: http://localhost:8000)

3. Jalankan service:
```bash
npm start
# atau untuk development dengan auto-reload:
npm run dev
```

4. Scan QR code yang muncul di terminal menggunakan WhatsApp di HP Anda

## API Endpoints

### POST /send-message
Mengirim pesan WhatsApp ke nomor tertentu.

**Request Body:**
```json
{
  "to": "628123456789",
  "message": "Halo, ini adalah pesan dari CleanBandung",
  "task_id": 1,
  "wa_log_id": 5
}
```

**Response:**
```json
{
  "success": true,
  "message": "Message sent successfully",
  "to": "628123456789",
  "task_id": 1
}
```

### GET /health
Health check endpoint.

## Features

- ✅ Kirim pesan WhatsApp
- ✅ Terima balasan (TERIMA/TOLAK)
- ✅ Auto-reconnect jika koneksi terputus
- ✅ Session persistence (tidak perlu scan QR setiap restart)
- ✅ Webhook ke Laravel untuk update status
- ✅ Logging

## Cara Kerja

1. Service terhubung ke WhatsApp Web menggunakan Baileys
2. Laravel memanggil endpoint `/send-message` untuk kirim notifikasi ke agen
3. Agen balas dengan "TERIMA" atau "TOLAK"
4. Service deteksi balasan dan kirim webhook ke Laravel `/api/webhook/reply`
5. Laravel update status task sesuai balasan agen
