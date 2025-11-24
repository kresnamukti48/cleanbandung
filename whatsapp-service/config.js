module.exports = {
    // Laravel webhook URL
    LARAVEL_URL: process.env.LARAVEL_URL || 'http://localhost:8000',
    
    // Server port
    PORT: process.env.PORT || 3000,
    
    // Session directory
    SESSION_DIR: './session',
    
    // Log level
    LOG_LEVEL: process.env.LOG_LEVEL || 'info',
};
