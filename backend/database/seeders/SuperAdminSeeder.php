<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class SuperAdminSeeder extends Seeder
{
    use UsesAdminSeedCredentials;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $credentials = $this->adminSeedCredentials();

        if (! $credentials) {
            return;
        }

        User::updateOrCreate(
            ['email' => $credentials['email']],
            [
                'name' => 'Super Admin',
                'email' => $credentials['email'],
                'password' => Hash::make($credentials['password']),
                'role' => User::ROLE_SUPER_ADMIN,
                'email_verified_at' => now(),
                'status' => 'active',
            ]
        );

        $this->command->info('Super Admin created successfully!');
        $this->command->info("Email: {$credentials['email']}");
    }
}
