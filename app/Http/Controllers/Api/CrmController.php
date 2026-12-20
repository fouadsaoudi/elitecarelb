<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\Message;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CrmController extends Controller
{
    public function bookings(Request $request)
    {
        $filters = $request->validate(['status' => [Rule::in(Booking::STATUSES)]]);

        return Booking::with(['customer', 'services'])->where($filters)->latest('id')->paginate(25)->withQueryString();
    }

    public function booking(Booking $booking)
    {
        return ['data' => $booking->load(['customer', 'services'])];
    }

    public function updateBooking(Request $request, Booking $booking)
    {
        $booking->update($request->validate(['status' => ['required', Rule::in(Booking::STATUSES)]]));

        return $this->booking($booking);
    }

    public function customers()
    {
        return Customer::withCount('bookings')->latest('id')->paginate(25);
    }

    public function messages()
    {
        return Message::latest('id')->paginate(25);
    }
}
