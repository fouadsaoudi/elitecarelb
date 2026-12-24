<?php

namespace Tests\Feature;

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

    public function test_home_page_loads_without_leaking_the_crm_token(): void
    {
        config(['elitecare.crm_token' => 'secret-token']);

        $this->withoutVite()->get('/')->assertOk()->assertSee('Wash & fold', false)->assertDontSee('secret-token');
    }

    public function test_home_page_loads_when_routes_are_cached(): void
    {
        Route::getRoutes()->match(Request::create('/'))->prepareForSerialization();

        $this->withoutVite()->get('/')->assertOk();
    }

    public function test_old_page_links_go_to_the_home_page(): void
    {
        $this->get('/services')->assertRedirect('/');
        $this->get('/contact')->assertRedirect('/#contact');
    }

    public function test_booking_is_gone_from_the_website(): void
    {
        $this->get('/book')->assertRedirect('/#contact');
        $this->postJson('/api/v1/bookings')->assertNotFound();
    }

    #[TestWith(['https://evil.test'])]
    #[TestWith([''])]
    public function test_other_websites_cannot_submit(string $origin): void
    {
        $this->withHeader('Origin', $origin)->postJson('/api/v1/messages', ['name' => 'A', 'phone' => '5550100', 'body' => 'Hello'])->assertForbidden();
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
        $customer = Customer::create(['name' => 'Test Customer', 'phone' => '+15550100000']);
        $ref = $customer->bookings()->create(['contact_name' => 'Test Customer', 'method' => 'dropoff', 'date' => now()->addDay(), 'time_window' => 'morning'])->reference;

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
