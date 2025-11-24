<?php

namespace App\Http\Controllers;

use App\Models\Agent;
use App\Models\Task;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        return Inertia::render('Dashboard', [
            'stats' => [
                'total_tasks' => Task::count(),
                'unassigned_tasks' => Task::where('status', 'unassigned')->count(),
                'assigned_tasks' => Task::where('status', 'assigned')->count(),
                'completed_tasks' => Task::where('status', 'done')->count(),
                'total_agents' => Agent::count(),
                'active_agents' => Agent::where('is_active', true)->count(),
            ],
            'recent_tasks' => Task::with('agent')
                ->latest()
                ->take(5)
                ->get()
                ->map(function ($task) {
                    return [
                        'id' => $task->id,
                        'order_code' => $task->order_code,
                        'customer_name' => $task->customer_name,
                        'status' => $task->status,
                        'created_at' => $task->created_at->diffForHumans(),
                        'agent_name' => $task->agent ? $task->agent->name : '-',
                    ];
                }),
        ]);
    }
}
