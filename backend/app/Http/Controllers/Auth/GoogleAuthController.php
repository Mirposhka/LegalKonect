<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class GoogleAuthController extends Controller
{
    /**
     * Handle Google OAuth authentication after server-side token verification
     */
    public function handleGoogleAuth(Request $request)
    {
        $request->validate([
            'access_token' => 'required|string',
        ]);

        try {
            // Verify the access token directly with Google's userinfo endpoint
            $googleResponse = Http::timeout(10)
                ->withToken($request->access_token)
                ->get('https://www.googleapis.com/oauth2/v3/userinfo');

            if (!$googleResponse->successful()) {
                return response()->json([
                    'message' => 'Invalid or expired Google access token',
                ], 401);
            }

            $googleUser = $googleResponse->json();
            $email = $googleUser['email'] ?? null;
            $googleSub = $googleUser['sub'] ?? null;
            $name = $googleUser['name'] ?? ($email ? explode('@', $email)[0] : 'User');
            $picture = $googleUser['picture'] ?? null;

            if (!$email || !$googleSub || empty($googleUser['email_verified'])) {
                return response()->json([
                    'message' => 'Google account email is not verified',
                ], 401);
            }

            $user = User::where('google_id', $googleSub)
                ->orWhere('email', $email)
                ->first();

            if (!$user) {
                $user = User::create([
                    'name' => $name,
                    'email' => $email,
                    'password' => Hash::make(Str::random(32)),
                    'email_verified_at' => now(),
                    'google_id' => $googleSub,
                    'auth_provider' => 'google',
                    'profile_picture' => $picture,
                ]);
            } else {
                if (($user->status ?? 'active') === 'suspended') {
                    return response()->json([
                        'message' => 'Your account has been suspended. Please contact support.',
                    ], 403);
                }

                $updates = [
                    'google_id' => $googleSub,
                    'email_verified_at' => $user->email_verified_at ?? now(),
                ];
                if ($picture && !$user->profile_picture) {
                    $updates['profile_picture'] = $picture;
                }
                $user->update($updates);
            }

            $user->load('lawyer');

            if ($user->lawyer) {
                if ($user->lawyer->status === 'suspended') {
                    return response()->json([
                        'message' => 'Your lawyer account has been suspended.',
                    ], 403);
                }
            }

            $token = $user->createToken('auth-token')->plainTextToken;

            return response()->json([
                'token' => $token,
                'user' => $user,
                'message' => 'Successfully authenticated with Google',
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Google authentication failed',
            ], 500);
        }
    }
}
