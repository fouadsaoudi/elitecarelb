<?php

use App\Models\Service;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

$page = function (string $component, string $title, string $description): Closure {
    // Keep this closure on its own line: route:cache mixes up closures that start on the same line.
    return fn () => Inertia::render($component, [
        'meta' => ['title' => $title, 'description' => $description],
        'services' => Service::active()->get(),
    ]);
};

Route::get('/', $page('Home', 'Elite Care | Laundry and garment care', 'Wash and fold, pressing, garment cleaning and bedding, with care in every detail.'));
Route::get('/services', $page('Services', 'Services | Elite Care', 'What each Elite Care service covers, and how to read the care label inside your clothes.'));
Route::get('/book', $page('Book', 'Book | Elite Care', 'Choose your services, a day and a time. We confirm every booking with you.'));
Route::get('/contact', $page('Contact', 'Contact | Elite Care', 'Ask Elite Care about a garment, a stain or a regular order.'));
