<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Admin;
use Illuminate\Support\Facades\Hash;

class AdminTableSeeder extends Seeder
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

        Admin::updateOrCreate(
            ['email' => $credentials['email']],
            [
                'name' => 'Super Admin',
                'email' => $credentials['email'],
                'password' => Hash::make($credentials['password']),
                'role' => Admin::ROLE_SUPER_ADMIN,
                'is_active' => true,
                'last_login_at' => null,
            ]
        );

        $this->command->info('✓ Admin account created in admins table!');
        $this->command->info("Email: {$credentials['email']}");
    }
}
