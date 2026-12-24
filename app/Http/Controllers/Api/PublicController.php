<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicController extends Controller
{
    private const PHONE = ['required', 'string', 'max:30', 'regex:/^\+?[\d\s().-]{7,}$/'];

    public function services(): JsonResponse
    {
        return response()->json(['data' => Service::active()->get()]);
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
            'name.required' => 'Add your name so we know who is asking.',
            'phone.required' => 'Add a phone number so we can reply.',
            'phone.regex' => 'Enter a phone number with at least 7 digits.',
            'body.required' => 'Write your message.',
        ];
    }
}
