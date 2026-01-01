<?php

namespace App\Http\Controllers;

use App\Models\Agent;
use Illuminate\Http\Request;

class AgentController extends Controller
{
    /**
     * Get all active agents for dropdown
     */
    /**
     * Display a listing of agents (Inertia page)
     */
    public function index()
    {
        $agents = Agent::orderBy('name')->get();

        return \Inertia\Inertia::render('Agents/Index', [
            'agents' => $agents,
        ]);
    }

    /**
     * Get active agents for dropdown (API)
     */
    public function listActive()
    {
        $agents = Agent::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'whatsapp_number']);

        return response()->json([
            'success' => true,
            'data' => $agents,
        ]);
    }

    /**
     * Show the form for creating a new agent
     */
    public function create()
    {
        return \Inertia\Inertia::render('Agents/Create');
    }

    /**
     * Store a newly created agent
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'whatsapp_number' => 'required|string|unique:agents,whatsapp_number',
            'is_active' => 'boolean',
        ]);

        // Normalize phone number to start with 62
        if (isset($validated['whatsapp_number'])) {
            $phone = preg_replace('/[^0-9]/', '', $validated['whatsapp_number']);
            if (str_starts_with($phone, '0')) {
                $phone = '62' . substr($phone, 1);
            }
            $validated['whatsapp_number'] = $phone;
        }

        Agent::create($validated);

        return redirect()->route('agents.index')->with('success', 'Agent created successfully!');
    }

    /**
     * Show the form for editing the specified agent
     */
    public function edit(Agent $agent)
    {
        return \Inertia\Inertia::render('Agents/Edit', [
            'agent' => $agent,
        ]);
    }

    /**
     * Update the specified agent
     */
    public function update(Request $request, Agent $agent)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'whatsapp_number' => 'required|string|unique:agents,whatsapp_number,' . $agent->id,
            'is_active' => 'boolean',
        ]);

        // Normalize phone number to start with 62
        if (isset($validated['whatsapp_number'])) {
            $phone = preg_replace('/[^0-9]/', '', $validated['whatsapp_number']);
            if (str_starts_with($phone, '0')) {
                $phone = '62' . substr($phone, 1);
            }
            $validated['whatsapp_number'] = $phone;
        }

        $agent->update($validated);

        return redirect()->route('agents.index')->with('success', 'Agent updated successfully!');
    }

    /**
     * Remove the specified agent
     */
    public function destroy(Agent $agent)
    {
        $agent->delete();

        return redirect()->route('agents.index')->with('success', 'Agent deleted successfully!');
    }
}
