const { getSocket } = require('../whatsapp');
const axios = require('axios');
const config = require('../config');

function setupMessageListener() {
    const sock = getSocket();
    
    if (!sock) {
        console.warn('WhatsApp socket not ready for message listener');
        return;
    }

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;

        for (const msg of messages) {
            // Ignore messages from self
            if (msg.key.fromMe) continue;

            const from = msg.key.remoteJid.replace('@s.whatsapp.net', '');
            const messageText = msg.message?.conversation || 
                              msg.message?.extendedTextMessage?.text || 
                              '';

            if (!messageText.trim()) continue;

            console.log(`📥 Message from ${from}: ${messageText}`);

            // Check if message contains TERIMA or TOLAK
const upperText = messageText.toUpperCase().trim();
            if (upperText.includes('TERIMA') || upperText.includes('TOLAK')) {
                try {
                    // Send to Laravel webhook
                    const response = await axios.post(`${config.LARAVEL_URL}/api/webhook/reply`, {
                        from,
                        message: messageText,
                    });

                    console.log(`✅ Reply forwarded to Laravel:`, response.data);

                    // Send confirmation back to agent
                    if (response.data.success) {
                        const confirmMessage = upperText.includes('TERIMA') 
                            ? '✅ Tugas telah diterima. Terima kasih!'
                            : '❌ Tugas telah ditolak.';
                        
                        await sock.sendMessage(msg.key.remoteJid, { text: confirmMessage });
                    }
                } catch (error) {
                    console.error('Error forwarding reply to Laravel:', error.message);
                }
            }
        }
    });

    console.log('👂 Message listener setup complete');
}

module.exports = {
    setupMessageListener,
};
