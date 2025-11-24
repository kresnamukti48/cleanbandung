<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\ParserController;
use App\Http\Controllers\AgentController;
use App\Http\Controllers\WebhookController;

use App\Http\Controllers\DashboardController;

// Redirect homepage to dashboard
Route::get('/', function () {
    return redirect()->route('dashboard');
});

Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

// Task management routes (Inertia pages)
Route::get('/tasks', [TaskController::class, 'index'])->name('tasks.index');
Route::get('/tasks/create', [TaskController::class, 'create'])->name('tasks.create');
Route::post('/tasks', [TaskController::class, 'store'])->name('tasks.store');
Route::get('/tasks/{task}', [TaskController::class, 'show'])->name('tasks.show');
Route::post('/tasks/{task}/assign', [TaskController::class, 'assignAgent'])->name('tasks.assign');
Route::patch('/tasks/{task}/status', [TaskController::class, 'updateStatus'])->name('tasks.updateStatus');

// API routes for AJAX calls
Route::post('/api/parser/extract', [ParserController::class, 'extractData'])->name('api.parser.extract');
Route::get('/api/agents', [AgentController::class, 'listActive'])->name('api.agents.list');

// Agent management routes
Route::resource('agents', AgentController::class);

// WhatsApp webhook routes (called by Node.js service)
Route::post('/api/webhook/status', [WebhookController::class, 'handleStatus'])->name('api.webhook.status');
Route::post('/api/webhook/reply', [WebhookController::class, 'handleReply'])->name('api.webhook.reply');
