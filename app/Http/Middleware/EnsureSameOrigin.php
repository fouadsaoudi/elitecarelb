<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureSameOrigin
{
    // shortcut: stops other websites, but scripts can fake the Origin header. Add a CAPTCHA if spam messages appear.
    public function handle(Request $request, Closure $next): Response
    {
        abort_unless(parse_url((string) $request->header('Origin'), PHP_URL_HOST) === $request->getHost(), 403, 'Requests are only accepted from this website.');

        return $next($request);
    }
}
