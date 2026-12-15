<?php

namespace Database\Factories;

use App\Models\PatientAssistantConversation;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PatientAssistantConversation>
 */
class PatientAssistantConversationFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
        ];
    }
}
