<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('appointments:send-reminders')
    ->dailyAt('09:00')
    ->timezone('Asia/Manila')
    ->appendOutputTo(storage_path('logs/appointment-reminders.log'));

Schedule::command('appointments:process-unpaid')
    ->hourly()
    ->timezone('Asia/Manila')
    ->appendOutputTo(storage_path('logs/unpaid-appointments.log'));
