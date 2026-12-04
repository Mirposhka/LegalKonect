<?php

namespace Tests\Feature;

use Database\Seeders\UsesAdminSeedCredentials;
use Illuminate\Database\Seeder;
use InvalidArgumentException;
use Tests\TestCase;

class AdminSeedCredentialsTest extends TestCase
{
    public function test_admin_seed_credentials_are_optional_and_validated(): void
    {
        config([
            'services.admin_seed.email' => null,
            'services.admin_seed.password' => null,
        ]);

        $seeder = new class extends Seeder {
            use UsesAdminSeedCredentials;

            public function credentials(): ?array
            {
                return $this->adminSeedCredentials();
            }
        };

        $this->assertNull($seeder->credentials());

        config([
            'services.admin_seed.email' => 'admin@example.test',
            'services.admin_seed.password' => str_repeat('x', 16),
        ]);
        $this->assertSame(
            ['email' => 'admin@example.test', 'password' => str_repeat('x', 16)],
            $seeder->credentials()
        );

        config(['services.admin_seed.password' => 'too-short']);
        $this->expectException(InvalidArgumentException::class);
        $seeder->credentials();
    }
}
