const express = require('express');
const { connectToWhatsApp } = require('./whatsapp');
const messageRoutes = require('./routes/message');
const mockRoutes = require('./routes/mock');
const config = require('./config');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS - Handle preflight requests
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    // Handle preflight OPTIONS request
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    
    next();
});

// Routes
app.get('/', (req, res) => {
    res.json({
        service: 'CleanBandung WhatsApp Service',
        status: 'running',
        version: '1.0.0',
    });
});

app.get('/status', (req, res) => {
    const { getStatus, getQrCode } = require('./whatsapp');
    res.json({
        status: getStatus(),
        qr: getQrCode(),
        timestamp: new Date().toISOString()
    });
});

app.use('/', messageRoutes);
app.use('/', mockRoutes); // Mock endpoints untuk testing

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
const PORT = config.PORT;
const ENABLE_WHATSAPP = process.env.ENABLE_WHATSAPP !== 'false'; // Default true, set to false untuk testing

app.listen(PORT, async () => {
    console.log(`\n🚀 CleanBandung WhatsApp Service`);
    console.log(`📡 Server running on port ${PORT}`);
    console.log(`🔗 Laravel webhook URL: ${config.LARAVEL_URL}\n`);
    
    if (ENABLE_WHATSAPP) {
        // Connect to WhatsApp (Real)
        console.log('🔌 Connecting to WhatsApp...');
        await connectToWhatsApp();
        // Message listener is now setup inside whatsapp.js when connection opens
    } else {
        console.log('⚠️  WhatsApp connection DISABLED (Mock Mode)');
        console.log('💡 Menggunakan mock endpoints untuk testing');
        console.log('   POST /send-message-mock - Simulate sending message\n');
    }
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down gracefully...');
    process.exit(0);
});
