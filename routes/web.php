<?php

use App\Models\Service;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn () => Inertia::render('Home', [
    'meta' => ['title' => 'Elite Care | Laundry and garment care', 'description' => 'Wash and fold, pressing, garment cleaning and bedding, with care in every detail.'],
    'services' => Service::active()->get(),
]));

// Old links to pages that are now part of the home page.
Route::redirect('/services', '/');
Route::redirect('/contact', '/#contact');
Route::redirect('/book', '/#contact');
