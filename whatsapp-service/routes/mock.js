const express = require('express');
const router = express.Router();

/**
 * Mock endpoint untuk testing tanpa WhatsApp connection
 * Simulate sending message ke agent
 */
router.post('/send-message-mock', async (req, res) => {
    const { to, message } = req.body;
    
    console.log('\n📱 [MOCK] Sending WhatsApp message:');
    console.log(`   To: ${to}`);
    console.log(`   Message: ${message}`);
    
    // Simulate success response
    setTimeout(() => {
        res.json({
            success: true,
            message: 'Mock message sent successfully',
            recipient: to,
            mock: true
        });
    }, 500); // Simulate network delay
});

module.exports = router;
