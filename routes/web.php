<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\ParserController;
use App\Http\Controllers\AgentController;
use App\Http\Controllers\WebhookController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\AuthController;

// =========================================
// PUBLIC ROUTES (No authentication required)
// =========================================

// Redirect homepage to dashboard (will redirect to login if not authenticated)
Route::get('/', function () {
    return redirect()->route('dashboard');
});

// Guest routes (redirect to dashboard if already logged in)
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login']);
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register']);
});

// Logout route
Route::post('/logout', [AuthController::class, 'logout'])->name('logout')->middleware('auth');

// WhatsApp webhook routes (called by Node.js service - MUST be public)
Route::post('/api/webhook/status', [WebhookController::class, 'handleStatus'])->name('api.webhook.status');
Route::post('/api/webhook/reply', [WebhookController::class, 'handleReply'])->name('api.webhook.reply');

// =========================================
// PROTECTED ROUTES (Authentication required)
// =========================================
Route::middleware('auth')->group(function () {
    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Task management routes (Inertia pages)
    Route::get('/tasks', [TaskController::class, 'index'])->name('tasks.index');
    Route::get('/tasks/create', [TaskController::class, 'create'])->name('tasks.create');
    Route::post('/tasks', [TaskController::class, 'store'])->name('tasks.store');
    Route::get('/tasks/{task}', [TaskController::class, 'show'])->name('tasks.show');
    Route::post('/tasks/{task}/assign', [TaskController::class, 'assignAgent'])->name('tasks.assign');
    Route::patch('/tasks/{task}/status', [TaskController::class, 'updateStatus'])->name('tasks.updateStatus');
    Route::post('/wa-logs/{waLog}/resend', [TaskController::class, 'resendMessage'])->name('waLogs.resend');

    // API routes for AJAX calls
    Route::post('/api/parser/extract', [ParserController::class, 'extractData'])->name('api.parser.extract');
    Route::get('/api/agents', [AgentController::class, 'listActive'])->name('api.agents.list');

    // Agent management routes
    Route::resource('agents', AgentController::class);

    // WhatsApp Connect Page
    Route::get('/whatsapp-connect', function () {
        return inertia('Whatsapp/Connect');
    })->name('whatsapp.connect');

    // Proxy to WhatsApp Service (avoid CORS issues)
    Route::get('/api/whatsapp/status', function () {
        try {
            $response = \Illuminate\Support\Facades\Http::timeout(5)
                ->get('http://localhost:3000/status');
            return response()->json($response->json());
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'WhatsApp service tidak dapat dihubungi',
                'qr' => null
            ], 503);
        }
    });
});
