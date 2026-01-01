<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Task extends Model
{
    protected $fillable = [
        'order_code',
        'customer_name',
        'address',
        'booking_date',
        'start_time',
        'end_time',
        'duration',
        'package_type',
        'moving_service_note',
        'agent_id',
        'status',
    ];

    protected $casts = [
        'booking_date' => 'date',
    ];

    /**
     * Get the agent assigned to this task
     */
    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }

    /**
     * Get all WhatsApp logs for this task
     */
    public function waLogs(): HasMany
    {
        return $this->hasMany(WaLog::class);
    }

    /**
     * Generate unique order code
     */
    public static function generateOrderCode(): string
    {
        $date = now()->format('Ymd');
        $lastTask = static::whereDate('created_at', now())->latest('id')->first();
        $sequence = $lastTask ? (intval(substr($lastTask->order_code, -4)) + 1) : 1;
        
        return 'CB-' . $date . '-' . str_pad($sequence, 4, '0', STR_PAD_LEFT);
    }

    /**
     * Check if task can be assigned to an agent
     */
    public function canBeAssigned(): bool
    {
        // Allow assignment for new tasks OR re-assignment for rejected tasks
        return in_array($this->status, ['unassigned', 'rejected']);
    }

    /**
     * Assign agent to this task
     */
    public function assignToAgent(int $agentId): bool
    {
        if (!$this->canBeAssigned()) {
            return false;
        }

        $this->agent_id = $agentId;
        $this->status = 'assigned';
        
        return $this->save();
    }
}
