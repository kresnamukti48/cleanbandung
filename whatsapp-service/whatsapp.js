const { default: makeWASocket, DisconnectReason, useMultiFileAuthState, fetchLatestBaileysVersion } = require('baileys');
const pino = require('pino');
const qrcode = require('qrcode-terminal');
const config = require('./config');

let sock = null;
let qrGenerated = false;
let retryCount = 0;
const MAX_RETRIES = 5;
let isReady = false; // Flag untuk track apakah siap kirim pesan
let currentQR = null;
let connectionStatus = 'disconnected'; // 'disconnected', 'scan_qr', 'connected', 'warming_up', 'ready', 'banned'

async function connectToWhatsApp() {
    // NOTE: useMultiFileAuthState is OK for development/testing
    // For production, implement custom auth state storage (database)
    const { state, saveCreds } = await useMultiFileAuthState(config.SESSION_DIR);
    
    // Fetch latest version info from WhatsApp
    const { version } = await fetchLatestBaileysVersion();
    
    sock = makeWASocket({
        version,
        auth: state,
        logger: pino({ level: 'silent' }),
        // PENTING: Pakai browser name yang native, bukan custom
        browser: ['Chrome (Linux)', '', ''], // Lebih aman dari 'CleanBandung'
        connectTimeoutMs: 60000,
        defaultQueryTimeoutMs: 60000,
        keepAliveIntervalMs: 30000,
        printQRInTerminal: false,
        // Anti-ban: Mark online on connect
        markOnlineOnConnect: true,
    });

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;
        
        // Handle QR code generation
        if (qr && !qrGenerated) {
            console.log('\n📱 SCAN QR CODE DENGAN WHATSAPP:');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
            qrcode.generate(qr, { small: true });
            console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log('⏰ QR akan expire dalam 60 detik');
            console.log('📲 Buka WhatsApp > Linked Devices > Link');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
            console.log('📲 Buka WhatsApp > Linked Devices > Link');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
            qrGenerated = true;
            currentQR = qr;
            connectionStatus = 'scan_qr';
        }
        
        // Handle connection states
        if (connection === 'connecting') {
            console.log('🔌 Connecting to WhatsApp...');
        }
        
        if (connection === 'open') {
            console.log('\n✅ WhatsApp Connected Successfully!');
            console.log(`📱 Phone: ${sock.user.id.split(':')[0]}`);
            console.log(`👤 Name: ${sock.user.name || 'Unknown'}`);
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            
            // ANTI-BAN: Warm-up period
            console.log('\n⏰ Warming up... (120 detik)');
            console.log('💡 Simulasi aktivitas human-like untuk avoid ban\n');
            
            isReady = false;
            retryCount = 0;
            qrGenerated = false;
            currentQR = null;
            connectionStatus = 'warming_up'; // Status warming up dulu
            
            // Setup message listener now that we're connected
            const { setupMessageListener } = require('./listeners/incoming');
            setupMessageListener();
            console.log('👂 Message listener activated!');
            
            // Simulate human-like behavior
            setTimeout(async () => {
                try {
                    // 1. Fetch contact list (simulate user browsing)
                    console.log('📇 Loading contacts...');
                    
                    // 2. Mark as available
                    await sock.sendPresenceUpdate('available');
                    console.log('🟢 Status: Available');
                    
                    // 3. Ready to send messages
                    isReady = true;
                    connectionStatus = 'ready'; // Sekarang sudah ready
                    console.log('\n✅ READY! Sekarang aman untuk kirim pesan.');
                    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
                } catch (err) {
                    console.log('⚠️  Warm-up error (non-critical):', err.message);
                    isReady = true; // Still set ready
                    connectionStatus = 'ready';
                }
            }, 120000); // 2 menit warm-up
        }
        
        if (connection === 'close') {
            const statusCode = lastDisconnect?.error?.output?.statusCode;
            const reason = lastDisconnect?.error?.message || 'Unknown';
            
            console.log(`\n❌ Connection Closed: ${reason}`);
            console.log(`   Status Code: ${statusCode || 'none'}\n`);
            
            // Handle different disconnect reasons
            if (statusCode === 401 || statusCode === 403) {
                connectionStatus = 'banned';
                console.log('🚫 ACCOUNT BANNED by WhatsApp!');
                console.log('💡 This number is restricted/banned.');
                console.log('   Actions:');
                console.log('   1. Use a DIFFERENT phone number');
                console.log('   2. Clear session: Remove-Item -Force -Recurse session');
                console.log('   3. Restart service\n');
                console.log('⚠️  Service will stop retrying...\n');
                // Don't retry for banned accounts
                return;
            }
            else if (statusCode === DisconnectReason.loggedOut) {
                console.log('🔐 Logged out from WhatsApp - Need to scan QR again\n');
                retryCount = 0;
                retryCount = 0;
                qrGenerated = false;
                currentQR = null;
                connectionStatus = 'disconnected';
                // Don't clear session, just reconnect
                setTimeout(() => connectToWhatsApp(), 2000);
            } 
            else if (statusCode === DisconnectReason.restartRequired) {
                console.log('🔄 Restart required - reconnecting...\n');
                qrGenerated = false;
                setTimeout(() => connectToWhatsApp(), 1000);
            }
            else if (statusCode === DisconnectReason.timedOut) {
                console.log('⏱️  Connection timed out - retrying...\n');
                console.log('⏱️  Connection timed out - retrying...\n');
                qrGenerated = false;
                connectionStatus = 'connecting';
                setTimeout(() => connectToWhatsApp(), 3000);
            }
            // Connection Failure or other errors
            else if (retryCount < MAX_RETRIES) {
                retryCount++;
                console.log(`🔄 Connection error - Reconnecting... (${retryCount}/${MAX_RETRIES})\n`);
                console.log(`🔄 Connection error - Reconnecting... (${retryCount}/${MAX_RETRIES})\n`);
                qrGenerated = false;
                connectionStatus = 'connecting';
                setTimeout(() => connectToWhatsApp(), 5000);
            } 
            else {
                console.log('\n⚠️  Failed after multiple attempts');
                console.log('💡 Troubleshooting:');
                console.log('   1. Check internet connection');
                console.log('   2. Clear session: rm -r -fo auth_info_baileys');
                console.log('   3. Restart: npm start');
                console.log('   4. Try different number (current might be banned)\n');
                
                // Reset retry count after 1 minute
                setTimeout(() => {
                    console.log('🔄 Resetting retry counter...\n');
                    retryCount = 0;
                    connectToWhatsApp();
                }, 60000);
            }
        }
    });

    // Save credentials whenever they update
    sock.ev.on('creds.update', saveCreds);
    
    return sock;
}

function getSocket() {
    return sock;
}

function checkReady() {
    return isReady;
}

module.exports = {
    connectToWhatsApp,
    getSocket,
    checkReady,
    getQrCode: () => currentQR,
    getStatus: () => connectionStatus,
};
