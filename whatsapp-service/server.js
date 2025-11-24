const express = require('express');
const { connectToWhatsApp } = require('./whatsapp');
const { setupMessageListener } = require('./listeners/incoming');
const messageRoutes = require('./routes/message');
const config = require('./config');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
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

app.use('/', messageRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
const PORT = config.PORT;

app.listen(PORT, async () => {
    console.log(`\n🚀 CleanBandung WhatsApp Service`);
    console.log(`📡 Server running on port ${PORT}`);
    console.log(`🔗 Laravel webhook URL: ${config.LARAVEL_URL}\n`);
    
    // Connect to WhatsApp
    console.log('🔌 Connecting to WhatsApp...');
    await connectToWhatsApp();
    
    // Setup message listener after a short delay
    setTimeout(() => {
        setupMessageListener();
    }, 2000);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down gracefully...');
    process.exit(0);
});
