<?php

// Facts only the client can confirm. Anything left empty is hidden on the site.
return [
    // Brand guide: delivery messages may only run if pickup and delivery are offered.
    'pickup' => (bool) env('ELITECARE_PICKUP', true),
    'whatsapp' => env('ELITECARE_WHATSAPP'),
    'address' => env('ELITECARE_ADDRESS'),
    'instagram' => env('ELITECARE_INSTAGRAM'),
    'hours' => env('ELITECARE_HOURS'),
    // Finishes the sentence "Fill all six and ..."
    'loyalty_reward' => env('ELITECARE_LOYALTY_REWARD'),

    // Bearer token for /api/v1/crm/*. While empty, those routes reject every request.
    'crm_token' => env('CRM_API_TOKEN'),
];
