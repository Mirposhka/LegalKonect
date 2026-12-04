<?php

namespace Database\Seeders;

use App\Models\Admin;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    use UsesAdminSeedCredentials;

    public function run(): void
    {
        $credentials = $this->adminSeedCredentials();

        if (! $credentials) {
            return;
        }

        Admin::create([
            'name' => 'Super Admin',
            'email' => $credentials['email'],
            'password' => Hash::make($credentials['password']),
            'is_active' => true,
        ]);

        echo "Admin created successfully!\n";
        echo "Email: {$credentials['email']}\n";
    }
}