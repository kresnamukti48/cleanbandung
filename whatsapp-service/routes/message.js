const express = require('express');
const { getSocket } = require('../whatsapp');
const axios = require('axios');
const config = require('../config');

const router = express.Router();

/**
 * Send WhatsApp message
 * POST /send-message
 * Body: { to, message, task_id, wa_log_id }
 */
router.post('/send-message', async (req, res) => {
    try {
        const { to, message, task_id, wa_log_id } = req.body;

        if (!to || !message) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: to, message',
            });
        }

        const sock = getSocket();
        
        if (!sock) {
            return res.status(503).json({
                success: false,
                error: 'WhatsApp not connected. Please scan QR code first.',
            });
        }

        // Format phone number (remove - and spaces, add @s.whatsapp.net)
        let phoneNumber = to.replace(/[-\s]/g, '');
        if (!phoneNumber.startsWith('62')) {
            phoneNumber = '62' + phoneNumber.replace(/^0/, '');
        }
        const jid = phoneNumber + '@s.whatsapp.net';

        // Send message
        await sock.sendMessage(jid, { text: message });

        // Callback to Laravel to update status
        if (wa_log_id) {
            try {
                await axios.post(`${config.LARAVEL_URL}/api/webhook/status`, {
                    wa_log_id,
                    status: 'sent',
                });
            } catch (error) {
                console.error('Error updating Laravel status:', error.message);
            }
        }

        console.log(`✅ Message sent to ${phoneNumber}`);

        res.json({
            success: true,
            message: 'Message sent successfully',
            to: phoneNumber,
            task_id,
        });

    } catch (error) {
        console.error('Error sending message:', error);
        
        // Try to update Laravel with failed status
        if (req.body.wa_log_id) {
            try {
                await axios.post(`${config.LARAVEL_URL}/api/webhook/status`, {
                    wa_log_id: req.body.wa_log_id,
                    status: 'failed',
                });
            } catch (err) {
                console.error('Error updating Laravel failed status:', err.message);
            }
        }

        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
});

module.exports = router;
