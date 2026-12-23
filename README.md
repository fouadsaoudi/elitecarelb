# Elite Care

Marketing and booking site for Elite Care Laundry. Laravel 13, Inertia, React 19, Tailwind 4 and Anime.js 5.

## Run it

```sh
composer install && npm install
cp .env.example .env && php artisan key:generate
php artisan migrate --seed
npm run build && php artisan serve
```

Use `npm run dev` beside `php artisan serve` while editing. Run the tests with `php artisan test`.

## Before launch

Set these in `.env`. Empty contact details are hidden on the site.

| Key | Meaning |
| --- | --- |
| `ELITECARE_PICKUP` | `false` removes every pickup and delivery message and option |
| `ELITECARE_WHATSAPP`, `ELITECARE_ADDRESS`, `ELITECARE_INSTAGRAM`, `ELITECARE_HOURS` | Contact details |
| `ELITECARE_LOYALTY_REWARD` | Finishes "Fill all six and ..." on the loyalty card. Empty says the reward is coming soon |
| `CRM_API_TOKEN` | Secret for the CRM endpoints. They reject everything until it is set |

Prices live in the `services.price` column. While empty, the site shows "Ask us for a price".

## API

| Method | Path | Access |
| --- | --- | --- |
| GET | `/api/v1/services` | Public |
| POST | `/api/v1/bookings` | Public, 10 per minute |
| POST | `/api/v1/messages` | Public, 10 per minute |
| GET | `/api/v1/crm/bookings?status=new` | Token |
| GET, PATCH | `/api/v1/crm/bookings/{reference}` | Token. PATCH takes `status` |
| GET | `/api/v1/crm/customers` | Token |
| GET | `/api/v1/crm/messages` | Token |

Send the token as `Authorization: Bearer <CRM_API_TOKEN>`. Booking statuses: `new`, `confirmed`, `in_care`, `ready`, `completed`, `cancelled`.
# elitecare
# elitecarelb
# elitecarelb
