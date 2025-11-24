<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WaLog extends Model
{
    protected $fillable = [
        'task_id',
        'recipient',
        'message',
        'status',
        'response_text',
    ];

    /**
     * Get the task this log belongs to
     */
    public function task(): BelongsTo
    {
        return $this->belongsTo(Task::class);
    }
}
