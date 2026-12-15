<?php

use App\Models\Patient;
use Inertia\Testing\AssertableInertia as Assert;

test('renders the dashboard with typed clinic props', function () {
    $this->actingAs(superAdmin())
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->has('stats', 6)
            ->has('charts.dailyActivity', 7)
            ->has('recentAppointments')
            ->has('upcomingFollowUps')
            ->has('activeBookings')
            ->has('recentBills'));
});

test('guests cannot view the dashboard', function () {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
});

test('the patients stat reflects the patient count', function () {
    Patient::factory()->count(2)->create();

    $this->actingAs(superAdmin())
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('stats.0.key', 'patients')
            ->where('stats.0.value', (string) Patient::query()->count()));
});
