<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Message extends Model
{
    protected $fillable = ['name', 'phone', 'body', 'handled_at'];

    protected $casts = ['handled_at' => 'datetime'];
}
