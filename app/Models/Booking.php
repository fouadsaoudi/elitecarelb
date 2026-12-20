<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Str;

class Booking extends Model
{
    public const STATUSES = ['new', 'confirmed', 'in_care', 'ready', 'completed', 'cancelled'];

    public const TIME_WINDOWS = ['morning', 'afternoon', 'evening'];

    protected $fillable = ['contact_name', 'method', 'address', 'date', 'time_window', 'notes', 'status'];

    protected $attributes = ['status' => 'new'];

    protected $casts = ['date' => 'date:Y-m-d'];

    protected static function booted(): void
    {
        static::creating(fn (Booking $booking) => $booking->reference = 'EC-'.Str::upper(Str::random(8)));
    }

    public function getRouteKeyName(): string
    {
        return 'reference';
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function services(): BelongsToMany
    {
        return $this->belongsToMany(Service::class);
    }
}
