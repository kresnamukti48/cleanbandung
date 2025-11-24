const { default: makeWASocket, DisconnectReason, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const pino = require('pino');
const qrcode = require('qrcode-terminal');
const config = require('./config');

let sock = null;
let qrGenerated = false;

async function connectToWhatsApp() {
    const { state, saveCreds } = await useMultiFileAuthState(config.SESSION_DIR);
    
    sock = makeWASocket({
        auth: state,
        printQRInTerminal: false,
        logger: pino({ level: config.LOG_LEVEL }),
        browser: ['CleanBandung', 'Chrome', '121.0.0'],
    });

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;
        
        if (qr && !qrGenerated) {
            console.log('\n📱 Scan QR code below to connect WhatsApp:\n');
            qrcode.generate(qr, { small: true });
            qrGenerated = true;
        }
        
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('Connection closed. Reconnecting:', shouldReconnect);
            
            if (shouldReconnect) {
                qrGenerated = false;
                connectToWhatsApp();
            }
        } else if (connection === 'open') {
            console.log('✅ WhatsApp connected successfully!');
            qrGenerated = false;
        }
    });

    sock.ev.on('creds.update', saveCreds);
    
    return sock;
}

function getSocket() {
    return sock;
}

module.exports = {
    connectToWhatsApp,
    getSocket,
};
