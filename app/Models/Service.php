<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    protected $fillable = ['slug', 'name', 'summary', 'description', 'includes', 'price', 'is_active', 'position'];

    protected $casts = ['includes' => 'array', 'is_active' => 'boolean'];

    protected $hidden = ['pivot', 'is_active', 'position', 'created_at', 'updated_at'];

    public function scopeActive(Builder $query): void
    {
        $query->where('is_active', true)->orderBy('position');
    }
}
