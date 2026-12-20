<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\Message;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class PublicController extends Controller
{
    private const PHONE = ['required', 'string', 'max:30', 'regex:/^\+?[\d\s().-]{7,}$/'];

    public function services(): JsonResponse
    {
        return response()->json(['data' => Service::active()->get()]);
    }

    public function storeBooking(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => self::PHONE,
            'services' => ['required', 'array', 'min:1'],
            'services.*' => ['distinct', Rule::exists('services', 'slug')->where('is_active', true)],
            'method' => ['required', Rule::in(config('elitecare.pickup') ? ['dropoff', 'pickup'] : ['dropoff'])],
            'address' => ['nullable', 'required_if:method,pickup', 'string', 'max:255'],
            'date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'time_window' => ['required', Rule::in(Booking::TIME_WINDOWS)],
            'notes' => ['nullable', 'string', 'max:1000'],
        ], $this->errorCopy());

        $booking = DB::transaction(function () use ($data) {
            // An existing customer is never overwritten: anyone can type anyone's number here.
            $customer = Customer::firstOrCreate(['phone' => $this->normalisePhone($data['phone'])], ['name' => $data['name']]);
            $booking = $customer->bookings()->create([...$data, 'contact_name' => $data['name']]);
            $booking->services()->attach(Service::whereIn('slug', $data['services'])->pluck('id'));

            return $booking;
        });

        return response()->json(['data' => [
            'reference' => $booking->reference,
            'status' => $booking->status,
            'method' => $booking->method,
            'date' => $booking->date->format('Y-m-d'),
            'time_window' => $booking->time_window,
            'services' => $booking->services()->orderBy('position')->pluck('name'),
        ]], 201);
    }

    public function storeMessage(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => self::PHONE,
            'body' => ['required', 'string', 'max:2000'],
        ], $this->errorCopy());

        Message::create([...$data, 'phone' => $this->normalisePhone($data['phone'])]);

        return response()->json(['data' => ['received' => true]], 201);
    }

    private function normalisePhone(string $phone): string
    {
        return preg_replace('/[^\d+]/', '', $phone);
    }

    private function errorCopy(): array
    {
        return [
            'name.required' => 'Add your name so we know whose garments these are.',
            'phone.required' => 'Add a phone number so we can confirm with you.',
            'phone.regex' => 'Enter a phone number with at least 7 digits.',
            'services.required' => 'Choose at least one service.',
            'address.required_if' => 'Add the address we should collect from.',
            'date.required' => 'Choose a day.',
            'date.after_or_equal' => 'Choose a day that has not passed.',
            'body.required' => 'Write your message.',
        ];
    }
}
