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
            // Allow self-messages for testing, but prevent infinite loops
            // if (msg.key.fromMe) continue; 
            
            const from = msg.key.remoteJid.replace('@s.whatsapp.net', '');
            const messageText = msg.message?.conversation || 
                              msg.message?.extendedTextMessage?.text || 
                              '';

            // Ignore bot's own confirmation messages to prevent loops
            if (messageText.startsWith('✅') || messageText.startsWith('❌')) continue;

            if (!messageText.trim()) continue;

            console.log(`📥 Message from ${from}: ${messageText}`);

            // Check if message contains TERIMA, TOLAK, or SELESAI
            const upperText = messageText.toUpperCase().trim();
            if (upperText.includes('TERIMA') || upperText.includes('TOLAK') || upperText.includes('SELESAI')) {
                try {
                    // Send to Laravel webhook
                    const response = await axios.post(`${config.LARAVEL_URL}/api/webhook/reply`, {
                        from,
                        message: messageText,
                    });

                    console.log(`✅ Reply forwarded to Laravel:`, response.data);

                    // Send confirmation back to agent
                    if (response.data.success) {
                        let confirmMessage = '';
                        
                        if (upperText.includes('TERIMA')) {
                            confirmMessage = '✅ Tugas telah diterima. Terima kasih!\n\n';
                            confirmMessage += '📋 Setelah pekerjaan selesai, balas *SELESAI* untuk mengubah status tugas.';
                        } else if (upperText.includes('TOLAK')) {
                            confirmMessage = '❌ Tugas telah ditolak.';
                        } else if (upperText.includes('SELESAI')) {
                            confirmMessage = '🎉 Tugas telah diselesaikan. Kerja bagus!';
                        }
                        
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
