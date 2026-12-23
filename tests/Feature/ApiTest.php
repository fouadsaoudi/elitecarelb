<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Customer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class ApiTest extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withHeader('Origin', config('app.url'));
    }

    private function payload(array $overrides = []): array
    {
        return [...[
            'name' => 'Test Customer',
            'phone' => '+1 (555) 010-0000',
            'services' => ['pressing', 'wash-fold'],
            'method' => 'dropoff',
            'date' => now()->addDay()->format('Y-m-d'),
            'time_window' => 'morning',
        ], ...$overrides];
    }

    #[TestWith(['/'])]
    #[TestWith(['/services'])]
    #[TestWith(['/book'])]
    #[TestWith(['/contact'])]
    public function test_pages_load_without_leaking_the_crm_token(string $url): void
    {
        config(['elitecare.crm_token' => 'secret-token']);

        $this->withoutVite()->get($url)->assertOk()->assertSee('Wash & fold', false)->assertDontSee('secret-token');
    }

    #[TestWith(['/'])]
    #[TestWith(['/services'])]
    #[TestWith(['/book'])]
    #[TestWith(['/contact'])]
    public function test_pages_load_when_routes_are_cached(string $url): void
    {
        Route::getRoutes()->match(Request::create($url))->prepareForSerialization();

        $this->withoutVite()->get($url)->assertOk();
    }

    public function test_booking_is_stored_and_customers_are_matched_by_phone(): void
    {
        $this->postJson('/api/v1/bookings', $this->payload())
            ->assertCreated()
            ->assertJsonPath('data.services', ['Wash & fold', 'Pressing']);
        $this->postJson('/api/v1/bookings', $this->payload(['name' => 'Someone Else', 'phone' => '+15550100000']))->assertCreated();

        $this->assertSame(1, Customer::count());
        $this->assertSame('Test Customer', Customer::first()->name);
        $this->assertSame(['Test Customer', 'Someone Else'], Booking::pluck('contact_name')->all());
    }

    public function test_booking_rejects_bad_input(): void
    {
        $this->postJson('/api/v1/bookings', $this->payload([
            'phone' => 'abc', 'services' => ['nope'], 'method' => 'pickup', 'date' => '2020-01-01',
        ]))->assertJsonValidationErrors(['phone', 'services.0', 'address', 'date']);

        config(['elitecare.pickup' => false]);
        $this->postJson('/api/v1/bookings', $this->payload(['method' => 'pickup', 'address' => 'x']))->assertJsonValidationErrors('method');
    }

    #[TestWith(['bookings', 'https://evil.test'])]
    #[TestWith(['bookings', ''])]
    #[TestWith(['messages', 'https://evil.test'])]
    #[TestWith(['messages', ''])]
    public function test_other_websites_cannot_submit(string $path, string $origin): void
    {
        $this->withHeader('Origin', $origin)->postJson("/api/v1/$path", $this->payload(['body' => 'Hello']))->assertForbidden();
    }

    public function test_other_websites_cannot_read_the_api(): void
    {
        $this->withHeader('Origin', 'https://evil.test')->getJson('/api/v1/services')
            ->assertHeader('Access-Control-Allow-Origin', config('app.url'));
    }

    public function test_only_the_app_domain_is_served_in_production(): void
    {
        $this->app['env'] = 'production';
        config(['app.url' => 'https://elitecarelb.com']);

        try {
            $this->get('https://elitecarelb.com/up')->assertOk();
            $this->get('https://www.elitecarelb.com/up')->assertBadRequest();
            $this->get('https://evil.test/up')->assertBadRequest();
        } finally {
            Request::setTrustedHosts([]);
        }
    }

    public function test_message_is_stored(): void
    {
        $this->postJson('/api/v1/messages', ['name' => 'A', 'phone' => '5550100', 'body' => 'Hello'])->assertCreated();
        $this->assertDatabaseHas('messages', ['phone' => '5550100', 'body' => 'Hello']);
    }

    public function test_crm_needs_the_token_and_can_move_a_booking_along(): void
    {
        $ref = $this->postJson('/api/v1/bookings', $this->payload())->json('data.reference');

        config(['elitecare.crm_token' => null]);
        $this->getJson('/api/v1/crm/bookings')->assertUnauthorized();

        config(['elitecare.crm_token' => 'secret-token']);
        $this->withToken('wrong')->getJson('/api/v1/crm/customers')->assertUnauthorized();

        $this->withToken('secret-token');
        $this->patchJson("/api/v1/crm/bookings/$ref", ['status' => 'ready'])->assertOk()->assertJsonPath('data.status', 'ready');
        $this->getJson('/api/v1/crm/bookings?status=ready')->assertOk()->assertJsonPath('total', 1);
        $this->getJson('/api/v1/crm/bookings?status=new')->assertJsonPath('total', 0);
        $this->getJson('/api/v1/crm/messages')->assertOk();
    }
}
