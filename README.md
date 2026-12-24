# Elite Care

Marketing site for Elite Care Laundry. Laravel 13, Inertia, React 19, Tailwind 4 and Anime.js 5.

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
| `ELITECARE_PICKUP` | `false` removes every pickup and delivery message |
| `ELITECARE_WHATSAPP`, `ELITECARE_ADDRESS`, `ELITECARE_INSTAGRAM`, `ELITECARE_HOURS` | Contact details |
| `ELITECARE_LOYALTY` | `true` shows the loyalty card section. Hidden by default |
| `ELITECARE_LOYALTY_REWARD` | Finishes "Fill all six and ..." on the loyalty card. Empty says the reward is coming soon |
| `CRM_API_TOKEN` | Secret for the CRM endpoints. They reject everything until it is set |

The phone numbers, and the WhatsApp number used while `ELITECARE_WHATSAPP` is empty, are in `config/elitecare.php`. The site shows no prices. The list of things we clean is in `resources/js/components/CleanList.jsx`.

## Deploy with Docker

Point the DNS of `elitecarelb.com` at the server and open ports 80 and 443. Nothing else may be using them. HTTPS is set up automatically. Only `elitecarelb.com` is served; the domain is set in `compose.yaml`.

```sh
git clone https://github.com/fouadsaoudi/elitecarelb.git && cd elitecarelb
cp .env.example .env
sed -i "s|^APP_KEY=.*|APP_KEY=base64:$(openssl rand -base64 32)|" .env
nano .env   # set the keys under "Before launch"
docker compose up -d --build
```

Generate `APP_KEY` once and keep it. Logs: `docker compose logs -f app`. Update: `git pull && docker compose up -d --build`. After editing `.env`, run `docker compose up -d`.

Bookings, customers and messages live in the `storage` volume. `docker compose down -v` deletes them. To back up:

```sh
docker compose stop app
docker compose cp app:/app/storage/app/database.sqlite ../elitecare-backup.sqlite
docker compose start app
```

## API

| Method | Path | Access |
| --- | --- | --- |
| GET | `/api/v1/services` | Public |
| POST | `/api/v1/messages` | From this website only, 10 per minute |
| GET | `/api/v1/crm/bookings?status=new` | Token |
| GET, PATCH | `/api/v1/crm/bookings/{reference}` | Token. PATCH takes `status` |
| GET | `/api/v1/crm/customers` | Token |
| GET | `/api/v1/crm/messages` | Token |

Send the token as `Authorization: Bearer <CRM_API_TOKEN>`. Booking statuses: `new`, `confirmed`, `in_care`, `ready`, `completed`, `cancelled`. The website no longer takes bookings; these endpoints serve the ones already stored.
# elitecare
# elitecarelb
# elitecarelb
