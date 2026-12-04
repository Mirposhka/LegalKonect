<?php

namespace Database\Seeders;

use App\Models\Admin;
use App\Models\Appointment;
use App\Models\CaseModel;
use App\Models\CaseTodo;
use App\Models\Earning;
use App\Models\Lawyer;
use App\Models\Notification;
use App\Models\Review;
use App\Models\Specialization;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DemoDataSeeder extends Seeder
{
    private const PASSWORD = 'DemoPassword123!';

    public function run(): void
    {
        if (!app()->environment(['local', 'testing'])) {
            $this->command?->warn('DemoDataSeeder only runs in local/testing. Skipping.');

            return;
        }

        $this->call([SpecializationsTableSeeder::class, FaqSeeder::class]);

        $specializations = Specialization::pluck('id', 'name');

        $admin = User::updateOrCreate(
            ['email' => 'admin@demo.test'],
            [
                'name' => 'Demo Super Admin',
                'password' => Hash::make(self::PASSWORD),
                'role' => User::ROLE_SUPER_ADMIN,
                'email_verified_at' => now(),
                'status' => 'active',
                'phone' => '09170000000',
                'city' => 'Davao City',
                'province' => 'Davao del Sur',
            ]
        );

        Admin::updateOrCreate(
            ['email' => 'admin@demo.test'],
            [
                'name' => 'Demo Super Admin',
                'password' => Hash::make(self::PASSWORD),
                'role' => Admin::ROLE_SUPER_ADMIN,
                'is_active' => true,
            ]
        );

        User::updateOrCreate(
            ['email' => 'manager@demo.test'],
            [
                'name' => 'Demo Admin',
                'password' => Hash::make(self::PASSWORD),
                'role' => User::ROLE_ADMIN,
                'email_verified_at' => now(),
                'status' => 'active',
                'phone' => '09170000004',
                'city' => 'Tagum City',
                'province' => 'Davao del Norte',
            ]
        );

        Admin::updateOrCreate(
            ['email' => 'manager@demo.test'],
            [
                'name' => 'Demo Admin',
                'password' => Hash::make(self::PASSWORD),
                'role' => Admin::ROLE_ADMIN,
                'is_active' => true,
            ]
        );

        $client = User::updateOrCreate(
            ['email' => 'client@demo.test'],
            [
                'name' => 'Ken Rivera',
                'password' => Hash::make(self::PASSWORD),
                'role' => User::ROLE_CLIENT,
                'email_verified_at' => now(),
                'status' => 'active',
                'phone' => '09170000001',
                'address' => 'Matina, Davao City',
                'city' => 'Davao City',
                'province' => 'Davao del Sur',
                'latitude' => 7.0731,
                'longitude' => 125.6128,
                'profile_picture' => 'https://randomuser.me/api/portraits/men/32.jpg',
            ]
        );

        $client2 = User::updateOrCreate(
            ['email' => 'liza@demo.test'],
            [
                'name' => 'Liza Mendoza',
                'password' => Hash::make(self::PASSWORD),
                'role' => User::ROLE_CLIENT,
                'email_verified_at' => now(),
                'status' => 'active',
                'phone' => '09170000002',
                'address' => 'Tagum City, Davao del Norte',
                'city' => 'Tagum City',
                'province' => 'Davao del Norte',
                'profile_picture' => 'https://randomuser.me/api/portraits/women/44.jpg',
            ]
        );

        $client3 = User::updateOrCreate(
            ['email' => 'jose@demo.test'],
            [
                'name' => 'Jose Garcia',
                'password' => Hash::make(self::PASSWORD),
                'role' => User::ROLE_CLIENT,
                'email_verified_at' => now(),
                'status' => 'active',
                'phone' => '09170000003',
                'address' => 'Digos City, Davao del Sur',
                'city' => 'Digos City',
                'province' => 'Davao del Sur',
                'profile_picture' => 'https://randomuser.me/api/portraits/men/75.jpg',
            ]
        );

        $lawyerData = [
            'lawyer@demo.test' => [
                'first_name' => 'Maria',
                'last_name' => 'Santos',
                'phone' => '09181110001',
                'city' => 'Davao City',
                'province' => 'Davao del Sur',
                'office_address' => 'Poblacion District, Davao City, Davao del Sur',
                'office_latitude' => 7.0731,
                'office_longitude' => 125.6128,
                'bio' => 'Family and estate lawyer with 12 years of experience handling settlements, custody, and property disputes.',
                'license_number' => 'DEMO-IBP-1001',
                'ibp_number' => 'IBP-DEMO-1001',
                'roll_of_attorneys_number' => 'ROLL-DEMO-1001',
                'prc_license_number' => 'PRC-DEMO-1001',
                'years_experience' => 12,
                'hourly_rate' => 1500,
                'reservation_fee' => 250,
                'profile_photo' => 'https://randomuser.me/api/portraits/women/65.jpg',
                'specializations' => ['Family Law', 'Real Estate Law'],
            ],
            'juan@demo.test' => [
                'first_name' => 'Juan',
                'last_name' => 'Dela Cruz',
                'phone' => '09181110002',
                'city' => 'Tagum City',
                'province' => 'Davao del Norte',
                'office_address' => 'Tagum City, Davao del Norte',
                'office_latitude' => 7.4478,
                'office_longitude' => 125.8078,
                'bio' => 'Criminal defense and labor law practitioner focused on employee disputes, dismissal cases, and bail hearings.',
                'license_number' => 'DEMO-IBP-1002',
                'ibp_number' => 'IBP-DEMO-1002',
                'roll_of_attorneys_number' => 'ROLL-DEMO-1002',
                'prc_license_number' => 'PRC-DEMO-1002',
                'years_experience' => 8,
                'hourly_rate' => 1200,
                'reservation_fee' => 200,
                'profile_photo' => 'https://randomuser.me/api/portraits/men/52.jpg',
                'specializations' => ['Criminal Law', 'Labor Law'],
            ],
            'ana@demo.test' => [
                'first_name' => 'Ana',
                'last_name' => 'Reyes',
                'phone' => '09181110003',
                'city' => 'Digos City',
                'province' => 'Davao del Sur',
                'office_address' => 'Digos City, Davao del Sur',
                'office_latitude' => 6.7496,
                'office_longitude' => 125.3572,
                'bio' => 'Corporate and immigration counsel advising startups on incorporation, contracts, visas, and regulatory compliance.',
                'license_number' => 'DEMO-IBP-1003',
                'ibp_number' => 'IBP-DEMO-1003',
                'roll_of_attorneys_number' => 'ROLL-DEMO-1003',
                'prc_license_number' => 'PRC-DEMO-1003',
                'years_experience' => 15,
                'hourly_rate' => 2000,
                'reservation_fee' => 500,
                'profile_photo' => 'https://randomuser.me/api/portraits/women/46.jpg',
                'specializations' => ['Corporate Law', 'Immigration Law'],
            ],
        ];

        $lawyers = [];

        foreach ($lawyerData as $email => $data) {
            $user = User::updateOrCreate(
                ['email' => $email],
                [
                    'name' => $data['first_name'] . ' ' . $data['last_name'],
                    'password' => Hash::make(self::PASSWORD),
                    'role' => User::ROLE_LAWYER,
                    'email_verified_at' => now(),
                    'status' => 'active',
                    'phone' => $data['phone'],
                    'address' => $data['office_address'],
                    'city' => $data['city'],
                    'province' => $data['province'],
                    'profile_picture' => $data['profile_photo'],
                ]
            );

            $lawyer = Lawyer::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'first_name' => $data['first_name'],
                    'last_name' => $data['last_name'],
                    'bio' => $data['bio'],
                    'license_number' => $data['license_number'],
                    'ibp_number' => $data['ibp_number'],
                    'roll_of_attorneys_number' => $data['roll_of_attorneys_number'],
                    'prc_license_number' => $data['prc_license_number'],
                    'years_experience' => $data['years_experience'],
                    'hourly_rate' => $data['hourly_rate'],
                    'reservation_fee' => $data['reservation_fee'],
                    'office_address' => $data['office_address'],
                    'office_latitude' => $data['office_latitude'],
                    'office_longitude' => $data['office_longitude'],
                    'office_phone' => $data['phone'],
                    'office_hours' => 'Mon-Fri, 9:00 AM - 5:00 PM',
                    'profile_photo' => $data['profile_photo'],
                    'status' => 'approved',
                    'verification_status' => 'verified',
                    'verified_at' => now(),
                    'verified_by' => $admin->id,
                    'is_available' => true,
                    'gcash_number' => $data['phone'],
                    'gcash_account_name' => $data['first_name'] . ' ' . $data['last_name'],
                    'bank_name' => 'BDO',
                    'bank_account_number' => '00123456789' . $user->id,
                    'bank_account_name' => $data['first_name'] . ' ' . $data['last_name'],
                    'preferred_payout_method' => 'gcash',
                ]
            );

            $lawyer->specializations()->sync(
                collect($data['specializations'])->map(fn ($name) => $specializations[$name])->all()
            );

            $lawyers[$email] = $lawyer;
        }

        foreach ($lawyers as $lawyer) {
            foreach (['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as $day) {
                DB::table('lawyer_schedules')->updateOrInsert(
                    ['lawyer_id' => $lawyer->id, 'day_of_week' => $day],
                    [
                        'start_time' => '09:00:00',
                        'end_time' => '17:00:00',
                        'is_active' => true,
                        'daily_appointment_limit' => 6,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]
                );
            }
        }

        $maria = $lawyers['lawyer@demo.test'];
        $juan = $lawyers['juan@demo.test'];
        $ana = $lawyers['ana@demo.test'];

        // shortcut: demo appointments are keyed by client_notes, so editing that note makes a re-seed create a duplicate.
        $completed = Appointment::updateOrCreate(
            [
                'user_id' => $client->id,
                'client_notes' => 'Demo seed: Need help settling a family estate.',
            ],
            [
                'lawyer_id' => $maria->id,
                'appointment_date' => now()->subDays(10)->toDateString(),
                'appointment_time' => '14:00:00',
                'specialization_id' => $specializations['Family Law'],
                'confirmed_specialization_id' => $specializations['Family Law'],
                'specialization_confirmed_at' => now()->subDays(11),
                'duration_minutes' => 60,
                'status' => 'completed',
                'consultation_fee' => $maria->hourly_rate,
                'payment_status' => 'paid',
                'payment_method' => 'gcash',
                'payment_method_used' => 'gcash',
                'payment_reference' => 'DEMO-GCASH-1001',
                'payment_confirmed' => true,
                'payment_confirmed_at' => now()->subDays(12),
                'lawyer_notes' => 'Consultation completed. Documents reviewed.',
                'meeting_type' => 'video',
                'meeting_link' => 'https://meet.example.com/demo-consultation',
            ]
        );

        $completed2 = Appointment::updateOrCreate(
            [
                'user_id' => $client2->id,
                'client_notes' => 'Demo seed: Question about an unfair dismissal case.',
            ],
            [
                'lawyer_id' => $juan->id,
                'appointment_date' => now()->subDays(20)->toDateString(),
                'appointment_time' => '15:00:00',
                'specialization_id' => $specializations['Labor Law'],
                'confirmed_specialization_id' => $specializations['Labor Law'],
                'specialization_confirmed_at' => now()->subDays(21),
                'duration_minutes' => 60,
                'status' => 'completed',
                'consultation_fee' => $juan->hourly_rate,
                'payment_status' => 'paid',
                'payment_method' => 'gcash',
                'payment_method_used' => 'gcash',
                'payment_reference' => 'DEMO-GCASH-1002',
                'payment_confirmed' => true,
                'payment_confirmed_at' => now()->subDays(21),
                'lawyer_notes' => 'Reviewed the notice and separation package.',
                'meeting_type' => 'in-person',
            ]
        );

        $upcoming = Appointment::updateOrCreate(
            [
                'user_id' => $client->id,
                'client_notes' => 'Demo seed: Follow-up on the settlement draft.',
            ],
            [
                'lawyer_id' => $maria->id,
                'appointment_date' => now()->addDays(3)->toDateString(),
                'appointment_time' => '10:00:00',
                'specialization_id' => $specializations['Family Law'],
                'confirmed_specialization_id' => $specializations['Family Law'],
                'specialization_confirmed_at' => now()->subDay(),
                'duration_minutes' => 60,
                'status' => 'confirmed',
                'consultation_fee' => $maria->hourly_rate,
                'payment_status' => 'paid',
                'payment_method' => 'gcash',
                'payment_method_used' => 'gcash',
                'payment_reference' => 'DEMO-GCASH-1003',
                'payment_confirmed' => true,
                'payment_confirmed_at' => now()->subDay(),
                'meeting_type' => 'in-person',
            ]
        );

        $upcoming2 = Appointment::updateOrCreate(
            [
                'user_id' => $client3->id,
                'client_notes' => 'Demo seed: Incorporation and shareholder agreement review.',
            ],
            [
                'lawyer_id' => $ana->id,
                'appointment_date' => now()->addDays(4)->toDateString(),
                'appointment_time' => '13:00:00',
                'specialization_id' => $specializations['Corporate Law'],
                'confirmed_specialization_id' => $specializations['Corporate Law'],
                'specialization_confirmed_at' => now(),
                'duration_minutes' => 60,
                'status' => 'confirmed',
                'consultation_fee' => $ana->hourly_rate,
                'payment_status' => 'paid',
                'payment_method' => 'gcash',
                'payment_method_used' => 'gcash',
                'payment_reference' => 'DEMO-GCASH-1004',
                'payment_confirmed' => true,
                'payment_confirmed_at' => now(),
                'meeting_type' => 'video',
                'meeting_link' => 'https://meet.example.com/demo-corporate',
            ]
        );

        $pending = Appointment::updateOrCreate(
            [
                'user_id' => $client->id,
                'client_notes' => 'Demo seed: Request for a second consultation about custody.',
            ],
            [
                'lawyer_id' => $maria->id,
                'appointment_date' => now()->addDays(5)->toDateString(),
                'appointment_time' => '11:00:00',
                'specialization_id' => $specializations['Family Law'],
                'duration_minutes' => 60,
                'status' => 'pending',
                'consultation_fee' => $maria->hourly_rate,
                'payment_status' => 'unpaid',
                'payment_confirmed' => false,
                'meeting_type' => 'phone',
            ]
        );

        $cancelled = Appointment::updateOrCreate(
            [
                'user_id' => $client2->id,
                'client_notes' => 'Demo seed: Cancelled consultation about a criminal matter.',
            ],
            [
                'lawyer_id' => $juan->id,
                'appointment_date' => now()->subDays(7)->toDateString(),
                'appointment_time' => '09:00:00',
                'specialization_id' => $specializations['Criminal Law'],
                'duration_minutes' => 60,
                'status' => 'cancelled',
                'consultation_fee' => $juan->hourly_rate,
                'payment_status' => 'refunded',
                'payment_method' => 'gcash',
                'payment_method_used' => 'gcash',
                'payment_reference' => 'DEMO-GCASH-1005',
                'payment_confirmed' => true,
                'payment_confirmed_at' => now()->subDays(9),
                'cancellation_reason' => 'Client resolved the matter before the consultation.',
                'cancelled_at' => now()->subDays(8),
                'cancelled_by' => $client2->id,
                'refund_notes' => 'Full refund processed for the cancellation.',
                'refund_processed_at' => now()->subDays(8),
                'meeting_type' => 'in-person',
            ]
        );

        Review::updateOrCreate(
            ['appointment_id' => $completed->id],
            [
                'user_id' => $client->id,
                'lawyer_id' => $maria->id,
                'rating' => 5,
                'comment' => 'Atty. Santos explained the settlement options clearly and kept me updated throughout.',
                'is_approved' => true,
            ]
        );

        Review::updateOrCreate(
            ['appointment_id' => $completed2->id],
            [
                'user_id' => $client2->id,
                'lawyer_id' => $juan->id,
                'rating' => 4,
                'comment' => 'Helpful advice on my labor case. The consultation started a few minutes late.',
                'is_approved' => true,
            ]
        );

        foreach ([$maria, $juan] as $lawyer) {
            $approvedReviews = $lawyer->reviews()->where('is_approved', true);

            $lawyer->update([
                'rating' => round((float) $approvedReviews->avg('rating'), 2),
                'total_reviews' => $approvedReviews->count(),
            ]);
        }

        Earning::updateOrCreate(
            ['appointment_id' => $completed->id],
            [
                'lawyer_id' => $maria->id,
                'gross_amount' => $completed->consultation_fee,
                'platform_fee' => round($completed->consultation_fee * 0.20, 2),
                'net_amount' => round($completed->consultation_fee * 0.80, 2),
                'platform_fee_percentage' => 20,
                'status' => 'completed',
                'completed_at' => now()->subDays(9),
                'notes' => 'Demo completed consultation.',
            ]
        );

        Earning::updateOrCreate(
            ['appointment_id' => $completed2->id],
            [
                'lawyer_id' => $juan->id,
                'gross_amount' => $completed2->consultation_fee,
                'platform_fee' => round($completed2->consultation_fee * 0.20, 2),
                'net_amount' => round($completed2->consultation_fee * 0.80, 2),
                'platform_fee_percentage' => 20,
                'status' => 'completed',
                'completed_at' => now()->subDays(19),
                'notes' => 'Demo completed consultation.',
            ]
        );

        $ongoingCase = CaseModel::updateOrCreate(
            ['appointment_id' => $completed->id],
            [
                'user_id' => $client->id,
                'lawyer_id' => $maria->id,
                'title' => 'Rivera Family Estate Settlement',
                'description' => 'Partition and settlement of a family estate involving three heirs.',
                'case_type' => 'Family Law',
                'status' => 'ongoing',
                'lawyer_updates' => 'Title documents received. Draft settlement is being prepared.',
                'started_at' => now()->subDays(9),
            ]
        );

        $closedCase = CaseModel::updateOrCreate(
            ['appointment_id' => $completed2->id],
            [
                'user_id' => $client2->id,
                'lawyer_id' => $juan->id,
                'title' => 'Mendoza Labor Complaint',
                'description' => 'Unfair dismissal complaint against a former employer.',
                'case_type' => 'Labor Law',
                'status' => 'closed',
                'lawyer_updates' => 'Settlement agreement signed by both parties.',
                'resolution_summary' => 'The employer agreed to a separation package and released the final pay.',
                'started_at' => now()->subDays(19),
                'closed_at' => now()->subDays(2),
            ]
        );

        $todos = [
            [
                'title' => 'Review submitted documents',
                'description' => 'Check the land titles and death certificate.',
                'priority' => 'high',
                'is_completed' => true,
                'completed_at' => now()->subDays(7),
                'due_date' => now()->subDays(7),
            ],
            [
                'title' => 'Draft settlement agreement',
                'description' => 'Prepare the extrajudicial settlement for all heirs.',
                'priority' => 'high',
                'is_completed' => false,
                'due_date' => now()->addDays(5),
            ],
            [
                'title' => 'File with the Registry of Deeds',
                'description' => 'Submit the notarized settlement and pay registration fees.',
                'priority' => 'medium',
                'is_completed' => false,
                'due_date' => now()->addDays(12),
            ],
        ];

        foreach ($todos as $todo) {
            CaseTodo::updateOrCreate(
                ['case_id' => $ongoingCase->id, 'title' => $todo['title']],
                $todo
            );
        }

        CaseTodo::updateOrCreate(
            ['case_id' => $closedCase->id, 'title' => 'Release final pay'],
            [
                'description' => 'Confirm the client received the separation package.',
                'priority' => 'low',
                'is_completed' => true,
                'completed_at' => now()->subDays(2),
                'due_date' => now()->subDays(2),
            ]
        );

        Notification::updateOrCreate(
            ['user_id' => $client->id, 'title' => 'Appointment confirmed'],
            [
                'type' => 'appointment_confirmed',
                'message' => 'Your consultation with Atty. Maria Santos is confirmed.',
                'data' => ['appointment_id' => $upcoming->id],
                'read_at' => null,
            ]
        );

        Notification::updateOrCreate(
            ['user_id' => $client->id, 'title' => 'Payment received'],
            [
                'type' => 'payment_received',
                'message' => 'Your GCash payment for the upcoming consultation was confirmed.',
                'data' => ['appointment_id' => $upcoming->id],
                'read_at' => now()->subHours(4),
            ]
        );

        Notification::updateOrCreate(
            ['user_id' => $client->id, 'title' => 'Case update'],
            [
                'type' => 'case_updated',
                'message' => 'Atty. Santos added an update to your estate settlement case.',
                'data' => ['appointment_id' => $completed->id, 'case_id' => $ongoingCase->id],
                'read_at' => null,
            ]
        );

        Notification::updateOrCreate(
            ['user_id' => $client2->id, 'title' => 'Refund processed'],
            [
                'type' => 'payment_refunded',
                'message' => 'Your refund for the cancelled consultation has been processed.',
                'data' => ['appointment_id' => $cancelled->id],
                'read_at' => now()->subDays(8),
            ]
        );

        Notification::updateOrCreate(
            ['user_id' => $maria->user_id, 'title' => 'New appointment request'],
            [
                'type' => 'appointment_created',
                'message' => 'Ken Rivera requested a consultation on ' . $pending->appointment_date->format('M d, Y') . '.',
                'data' => ['appointment_id' => $pending->id],
                'read_at' => null,
            ]
        );

        Notification::updateOrCreate(
            ['user_id' => $maria->user_id, 'title' => 'New review received'],
            [
                'type' => 'new_review',
                'message' => 'Ken Rivera left you a 5-star review.',
                'data' => ['appointment_id' => $completed->id],
                'read_at' => null,
            ]
        );

        foreach (['divorce lawyer', 'child custody', 'notary public'] as $index => $query) {
            DB::table('faq_searches')->updateOrInsert(
                ['query' => $query, 'user_id' => $client->id],
                [
                    'results_count' => 3 - $index,
                    'created_at' => now()->subHours($index + 1),
                    'updated_at' => now()->subHours($index + 1),
                ]
            );
        }

        $this->command?->info('Demo data seeded.');
        $this->command?->info('Super Admin : admin@demo.test   / ' . self::PASSWORD);
        $this->command?->info('Admin       : manager@demo.test / ' . self::PASSWORD);
        $this->command?->info('Lawyer      : lawyer@demo.test  / ' . self::PASSWORD);
        $this->command?->info('Client      : client@demo.test  / ' . self::PASSWORD);
        $this->command?->info('Other demo: liza@demo.test, jose@demo.test, juan@demo.test, ana@demo.test');
    }
}
