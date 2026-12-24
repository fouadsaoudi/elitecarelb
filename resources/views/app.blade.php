<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $page['props']['meta']['title'] ?? config('app.name') }}</title>
    <meta name="description" content="{{ $page['props']['meta']['description'] ?? '' }}">
    <meta property="og:title" content="{{ $page['props']['meta']['title'] ?? config('app.name') }}">
    <meta property="og:description" content="{{ $page['props']['meta']['description'] ?? '' }}">
    <meta property="og:image" content="{{ asset('images/storefront.webp') }}">
    <meta name="theme-color" content="#063E45">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    @viteReactRefresh
    @vite('resources/js/app.jsx')
</head>
<body>
    @inertia
    <noscript>Elite Care is a laundry and garment care service. Turn on JavaScript to see our services and contact us.</noscript>
</body>
</html>
