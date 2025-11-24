<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Agent;

class AgentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $agents = [
            [
                'name' => 'Budi Santoso',
                'whatsapp_number' => '628123456789',
                'is_active' => true,
            ],
            [
                'name' => 'Siti Nurhaliza',
                'whatsapp_number' => '628234567890',
                'is_active' => true,
            ],
            [
                'name' => 'Ahmad Fauzi',
                'whatsapp_number' => '628345678901',
                'is_active' => true,
            ],
        ];

        foreach ($agents as $agent) {
            Agent::create($agent);
        }

        $this->command->info('✅ Sample agents created successfully!');
    }
}
