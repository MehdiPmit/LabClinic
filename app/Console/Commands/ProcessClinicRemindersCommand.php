<?php

namespace App\Console\Commands;

use App\Services\Reminder\ReminderService;
use Illuminate\Console\Command;

class ProcessClinicRemindersCommand extends Command
{
    protected $signature = 'clinic:process-reminders {--limit=100 : Maximum due reminders to dispatch per run}';

    protected $description = 'Generate upcoming clinic reminders and dispatch due SMS notifications';

    public function handle(ReminderService $reminders): int
    {
        $generated = $reminders->generateUpcoming();
        $stats = $reminders->dispatchDue((int) $this->option('limit'));

        $this->info("Generated {$generated} upcoming reminders; processed {$stats['processed']} due reminders (sent: {$stats['sent']}, skipped: {$stats['skipped']}, failed: {$stats['failed']}).");

        return self::SUCCESS;
    }
}
