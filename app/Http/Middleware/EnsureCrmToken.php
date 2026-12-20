<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureCrmToken
{
    // shortcut: one shared token for the whole CRM, move to Sanctum when staff need their own logins.
    public function handle(Request $request, Closure $next): Response
    {
        $token = (string) config('elitecare.crm_token');

        abort_if($token === '' || ! hash_equals($token, (string) $request->bearerToken()), 401, 'Invalid CRM token.');

        return $next($request);
    }
}
