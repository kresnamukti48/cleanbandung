<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->string('order_code')->unique();
            $table->string('customer_name');
            $table->text('address');
            $table->date('booking_date');
            $table->time('start_time');
            $table->time('end_time')->nullable();
            $table->string('duration');
            $table->string('package_type');
            $table->text('moving_service_note')->nullable();
            $table->foreignId('agent_id')->nullable()->constrained('agents')->onDelete('set null');
            $table->enum('status', ['unassigned', 'assigned', 'accepted', 'rejected', 'done', 'cancelled'])
                  ->default('unassigned');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
