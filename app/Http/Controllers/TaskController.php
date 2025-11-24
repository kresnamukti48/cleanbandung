<?php

namespace App\Http\Controllers;

use App\Models\Task;
use App\Models\Agent;
use App\Models\WaLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class TaskController extends Controller
{
    /**
     * Display a listing of tasks
     */
    public function index(Request $request)
    {
        $status = $request->input('status', 'all');
        
        $query = Task::with('agent');
        
        if ($status !== 'all') {
            $query->where('status', $status);
        }
        
        $tasks = $query->latest()->get();
        
        return Inertia::render('TaskList', [
            'tasks' => $tasks,
            'currentStatus' => $status,
        ]);
    }

    /**
     * Show the form for creating a new task
     */
    public function create()
    {
        return Inertia::render('CreateTask');
    }

    /**
     * Store a newly created task
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_name' => 'required|string|max:255',
            'address' => 'required|string',
            'booking_date' => 'required|date',
            'start_time' => 'required',
            'end_time' => 'nullable',
            'duration' => 'required|string',
            'package_type' => 'required|string',
            'moving_service_note' => 'nullable|string',
        ]);

        // Generate unique order code
        $validated['order_code'] = Task::generateOrderCode();
        $validated['status'] = 'unassigned';

        $task = Task::create($validated);

        return redirect()->route('tasks.index')->with('success', 'Task created successfully!');
    }

    /**
     * Display the specified task
     */
    public function show(Task $task)
    {
        $task->load(['agent', 'waLogs']);
        
        return Inertia::render('TaskDetail', [
            'task' => $task,
        ]);
    }

    /**
     * Assign an agent to a task
     */
    public function assignAgent(Request $request, Task $task)
    {
        $request->validate([
            'agent_id' => 'required|exists:agents,id',
        ]);

        if (!$task->canBeAssigned()) {
            return back()->with('error', 'Task cannot be assigned. Current status: ' . $task->status);
        }

        $agent = Agent::findOrFail($request->agent_id);

        // Assign the agent
        $task->assignToAgent($agent->id);

        // Prepare WhatsApp message
        $message = "🔔 *Tugas Baru CleanBandung*\n\n";
        $message .= "Kode Pesanan: {$task->order_code}\n";
        $message .= "Pelanggan: {$task->customer_name}\n";
        $message .= "Alamat: {$task->address}\n";
        $message .= "Tanggal: {$task->booking_date->format('d/m/Y')}\n";
        $message .= "Jam: {$task->start_time}" . ($task->end_time ? " - {$task->end_time}" : "") . "\n";
        $message .= "Durasi: {$task->duration}\n";
        $message .= "Paket: {$task->package_type}\n";
        if ($task->moving_service_note) {
            $message .= "Catatan Pindahan: {$task->moving_service_note}\n";
        }
        $message .= "\nBalas *TERIMA* untuk menerima atau *TOLAK* untuk menolak tugas ini.";

        // Create WA log entry
        $waLog = WaLog::create([
            'task_id' => $task->id,
            'recipient' => $agent->whatsapp_number,
            'message' => $message,
            'status' => 'pending',
        ]);

        // Send to WhatsApp service
        try {
            $waServiceUrl = config('services.whatsapp.url', 'http://localhost:3000');
            
            $response = Http::timeout(10)->post("{$waServiceUrl}/send-message", [
                'to' => $agent->whatsapp_number,
                'message' => $message,
                'task_id' => $task->id,
                'wa_log_id' => $waLog->id,
            ]);

            if ($response->successful()) {
                $waLog->update(['status' => 'sent']);
            } else {
                $waLog->update(['status' => 'failed']);
                Log::error('WhatsApp service error: ' . $response->body());
            }
        } catch (\Exception $e) {
            $waLog->update(['status' => 'failed']);
            Log::error('WhatsApp service connection error: ' . $e->getMessage());
            
            return back()->with('warning', 'Task assigned but WhatsApp notification failed to send.');
        }

        return back()->with('success', 'Task assigned to ' . $agent->name . ' successfully!');
    }

    /**
     * Update task status
     */
    public function updateStatus(Request $request, Task $task)
    {
        $request->validate([
            'status' => 'required|in:unassigned,assigned,accepted,rejected,done,cancelled',
        ]);

        $task->update(['status' => $request->status]);

        return back()->with('success', 'Task status updated successfully!');
    }
}
