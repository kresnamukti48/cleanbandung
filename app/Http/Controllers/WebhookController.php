<?php

namespace App\Http\Controllers;

use App\Models\Task;
use App\Models\WaLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class WebhookController extends Controller
{
    /**
     * Handle WhatsApp message status updates
     */
    public function handleStatus(Request $request)
    {
        $request->validate([
            'wa_log_id' => 'required|exists:wa_logs,id',
            'status' => 'required|in:sent,delivered,failed',
        ]);

        $waLog = WaLog::findOrFail($request->wa_log_id);
        $waLog->update(['status' => $request->status]);

        Log::info('WhatsApp status updated', [
            'wa_log_id' => $waLog->id,
            'status' => $request->status,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Status updated successfully',
        ]);
    }

    /**
     * Handle incoming WhatsApp replies from agents
     */
    public function handleReply(Request $request)
    {
        $request->validate([
            'from' => 'required|string',
            'message' => 'required|string',
            'task_id' => 'nullable|integer',
        ]);

        $from = $request->from;
        $message = trim(strtoupper($request->message));
        $taskId = $request->task_id;

        Log::info('WhatsApp reply received', [
            'from' => $from,
            'message' => $message,
            'task_id' => $taskId,
        ]);

        // If task_id is provided, use it. Otherwise, try to find latest assigned task for this agent
        if ($taskId) {
            $task = Task::find($taskId);
        } else {
            // Try to find latest task for this agent (assigned or accepted)
            // Handle both 62... and 08... formats in database
            $task = Task::whereHas('agent', function ($query) use ($from) {
                $query->where('whatsapp_number', $from);
                
                // Also check 08... format if incoming is 62...
                if (str_starts_with($from, '62')) {
                    $localFormat = '0' . substr($from, 2);
                    $query->orWhere('whatsapp_number', $localFormat);
                }
            })->whereIn('status', ['assigned', 'accepted'])->latest()->first();
        }

        if (!$task) {
            return response()->json([
                'success' => false,
                'message' => 'No pending task found for this agent',
            ], 404);
        }

        // Log the response
        $waLog = WaLog::where('task_id', $task->id)
            ->where('recipient', $from)
            ->latest()
            ->first();

        if ($waLog) {
            $waLog->update(['response_text' => $request->message]);
        }

        // Parse the reply
        $newStatus = null;
        if (str_contains($message, 'TERIMA')) {
            $newStatus = 'accepted';
        } elseif (str_contains($message, 'TOLAK')) {
            $newStatus = 'rejected';
        } elseif (str_contains($message, 'SELESAI')) {
            // If task is already done, respond with success (idempotent)
            if ($task->status === 'done') {
                return response()->json([
                    'success' => true,
                    'message' => 'Task sudah ditandai selesai sebelumnya',
                    'task_id' => $task->id,
                    'status' => 'done',
                ]);
            }
            // Only allow SELESAI if task is in 'accepted' status
            if ($task->status !== 'accepted') {
                return response()->json([
                    'success' => false,
                    'message' => 'Task harus dalam status diterima sebelum bisa ditandai selesai',
                ], 400);
            }
            $newStatus = 'done';
        }

        if ($newStatus) {
            $task->update(['status' => $newStatus]);
            
            Log::info('Task status updated from agent reply', [
                'task_id' => $task->id,
                'new_status' => $newStatus,
                'agent_number' => $from,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Task status updated to ' . $newStatus,
                'task_id' => $task->id,
                'status' => $newStatus,
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Reply not recognized. Please reply TERIMA, TOLAK, or SELESAI',
        ], 400);
    }
}
