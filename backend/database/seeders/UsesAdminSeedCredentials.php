<?php

namespace Database\Seeders;

trait UsesAdminSeedCredentials
{
    protected function adminSeedCredentials(): ?array
    {
        $email = config('services.admin_seed.email');
        $password = config('services.admin_seed.password');

        if (! $email || ! $password) {
            $this->command?->warn('Skipping admin seeding. Configure ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD to create admin accounts.');

            return null;
        }

        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new \InvalidArgumentException('ADMIN_SEED_EMAIL must be a valid email address.');
        }

        if (strlen($password) < 16) {
            throw new \InvalidArgumentException('ADMIN_SEED_PASSWORD must be at least 16 characters.');
        }

        return compact('email', 'password');
    }
}
