<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    
    public function run(): void
    {
       
        $this->call([
            SpecializationsTableSeeder::class,
            LawyersTableSeeder::class,
            LawyerAvailabilitySeeder::class,
            FaqSeeder::class,
            SuperAdminSeeder::class,
            AdminTableSeeder::class,
        ]);

        if (app()->environment(['local', 'testing'])) {
            $this->call(AppointmentSeeder::class);
            $this->call(DemoDataSeeder::class);
        }
    }
}
