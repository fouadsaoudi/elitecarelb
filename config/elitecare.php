<?php

// Facts only the client can confirm. Anything left empty is hidden on the site.
return [
    // Brand guide: delivery messages may only run if pickup and delivery are offered.
    'pickup' => (bool) env('ELITECARE_PICKUP', true),
    // Lebanese numbers as people dial them here. The site adds +961 to the call links.
    'phones' => ['70 696 690', '21 349 396'],
    'whatsapp' => env('ELITECARE_WHATSAPP') ?: '+961 70 696 690',
    // Where the shop's pin sits on the map (latitude,longitude).
    'map' => '33.8974526,35.4836998',
    'address' => env('ELITECARE_ADDRESS'),
    'instagram' => env('ELITECARE_INSTAGRAM'),
    'hours' => env('ELITECARE_HOURS'),
    // Shows the loyalty card section on the home page.
    'loyalty' => (bool) env('ELITECARE_LOYALTY', false),
    // Finishes the sentence "Fill all six and ..."
    'loyalty_reward' => env('ELITECARE_LOYALTY_REWARD'),

    // Bearer token for /api/v1/crm/*. While empty, those routes reject every request.
    'crm_token' => env('CRM_API_TOKEN'),
];
