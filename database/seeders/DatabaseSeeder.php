<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    // Service names come from the brand guide's menu. Prices stay empty until the client confirms them.
    public function run(): void
    {
        $services = [
            ['wash-fold', 'Wash & fold', 'Everyday clothes, washed, dried and folded.', 'For the weekly pile. We sort by colour and fabric, wash, dry and fold, so it goes straight from the bag to the drawer.', ['Sorted by colour and fabric', 'Washed and fully dried', 'Folded and bagged']],
            ['pressing', 'Pressing', 'Shirts, trousers and dresses, pressed to wear.', 'Already clean, just creased. We press by hand at the heat the fabric allows and return it on a hanger or folded.', ['Heat matched to the fabric', 'Collars, cuffs and seams finished', 'On a hanger or folded']],
            ['garment-cleaning', 'Garment cleaning', 'Suits, coats and delicates, handled one by one.', 'For pieces that need more thought. We read the label, look over the garment with you, and choose the method that suits it.', ['Care label checked first', 'Cleaned piece by piece', 'Returned in a garment cover']],
            ['bedding-linen', 'Bedding & linen', 'Sheets, duvets and table linen, fresh and flat.', 'The big pieces that never quite fit the machine at home. Washed, dried right through and folded to fit the shelf.', ['Room to wash large pieces', 'Dried right through', 'Folded in sets']],
        ];

        foreach ($services as $position => [$slug, $name, $summary, $description, $includes]) {
            // Only fills gaps, so reseeding never undoes edits made later.
            Service::firstOrCreate(compact('slug'), compact('name', 'summary', 'description', 'includes', 'position'));
        }
    }
}
