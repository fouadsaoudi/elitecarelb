import { GARMENTS, Garment } from './BagPicker';

const drawn = (name) => GARMENTS.find(([garment]) => garment === name)[2];
const SHIRT = drawn('Shirt');
const TSHIRT = drawn('T-shirt');
const SUIT = drawn('Suit');
const DRESS = drawn('Dress');
const JACKET = ['M36 14L18 24L8 66L22 68L28 46V86H72V46L78 68L92 66L82 24L64 14L50 22Z', 'M50 22V86M34 64H42M58 64H66'];
const TROUSERS = ['M30 12H70L78 90H56L50 38L44 90H22Z', 'M29 22H71'];
const SHORTS = ['M26 24H74L84 72H56L50 48L44 72H16Z', 'M24 34H76'];
const SKIRT = ['M34 18H66L86 84H14Z', 'M31 28H69M43 28L36 84M57 28L64 84'];
const SWEATER = ['M36 16L18 26L8 72L20 76L28 50V86H72V50L80 76L92 72L82 26L64 16Q50 28 36 16Z', 'M28 77H72'];
const COAT = 'M36 8L18 18L10 64L22 66L27 44L22 94H78L73 44L78 66L90 64L82 18L64 8L50 26Z';

// From the client's price list, in plain words. Prices are left out on purpose. Last value: the panel's look.
const GROUPS = [
    ['Hotel linen', 'Sheets and towels, big or small. We wash, dry and fold them.', [
        ['Bed sheets', ['M10 48L24 26H76L90 48V76H10Z', 'M10 48H90M28 26V38H47V26M53 26V38H72V26']],
        ['Duvet covers', drawn('Duvet')],
        ['Pillow cases', ['M14 28Q50 36 86 28Q92 50 86 72Q50 64 14 72Q8 50 14 28Z', 'M74 31Q78 50 74 69']],
        ['Bath towels', ['M24 10H76V90H24Z', 'M24 70H76M24 78H76']],
        ['Face towels', ['M30 26H70V74H30Z', 'M30 63H70']],
        ['Bath mats', ['M8 34H92V70H8Z', 'M18 43H82V61H18Z']],
        ['Bath robes', [COAT, 'M36 8L50 52L64 8M50 52V94M25 54H75M50 54L42 70M50 54L58 70']],
        ['Blankets', ['M14 18H86V78H14Z', 'M14 58H86M14 67H86M22 78V88M36 78V88M50 78V88M64 78V88M78 78V88']],
    ], 'is-wide bg-teal text-white'],
    ['Staff uniforms', 'Clean, neat uniforms for your whole team.', [
        ['Suits', SUIT],
        ['Jackets', JACKET],
        ['Shirts', SHIRT],
        ['Blouses', SWEATER],
        ['T-shirts', TSHIRT],
        ['Trousers', TROUSERS],
        ['Shorts', SHORTS],
        ['Skirts', SKIRT],
        ['Dresses', DRESS],
    ], 'bg-mint'],
    ['Clothes', 'For hotel guests, and for you at home. We can dry clean them or just iron them.', [
        ['Suits', SUIT],
        ['Jackets', JACKET],
        ['Coats', [COAT, 'M36 8L32 28L50 46L68 28L64 8M50 46V94M32 68H41M59 68H68']],
        ['Vests', ['M34 12L24 22L28 42L24 84L50 92L76 84L72 42L76 22L66 12L50 46Z', 'M50 46V92']],
        ['Shirts', SHIRT],
        ['Silk shirts', SHIRT],
        ['T-shirts', TSHIRT],
        ['Polo shirts', [TSHIRT[0], 'M34 16L42 34L50 26L58 34L66 16M50 26V46']],
        ['Blouses and sweaters', SWEATER],
        ['Trousers', TROUSERS],
        ['Shorts', SHORTS],
        ['Skirts', SKIRT],
        ['Dresses', DRESS],
        ['Evening dresses', ['M38 8L36 26L42 42L14 92H86L58 42L64 26L62 8L50 22Z', 'M42 42H58M47 42L38 92M53 42L62 92']],
        ['Abayas', ['M38 10L20 26L6 70L22 76L28 56L20 94H80L72 56L78 76L94 70L80 26L62 10Q50 20 38 10Z', 'M50 15V94']],
        ['Overalls', ['M34 10V34L28 44L24 92H44L50 60L56 92H76L72 44L66 34V10H58V30H42V10Z', 'M28 46H72']],
        ['Tracksuits', [SWEATER[0], 'M50 22V86M24 30L15 74M76 30L85 74']],
        ['Pyjamas', [SHIRT[0], 'M34 14L50 34L66 14M50 34V90M57 56H67V68H57Z']],
        ['Nightgowns', ['M36 10V22L26 34L32 44L22 92H78L68 44L74 34L64 22V10L56 20Q50 24 44 20Z', 'M32 44H68M24 82H76']],
        ['Underwear', ['M14 30H86L82 48Q62 50 58 72H42Q38 50 18 48Z', 'M16 39H84']],
        ['Socks', ['M38 10H64V52L84 70Q90 84 76 88Q64 90 54 82L38 64Z', 'M38 21H64']],
        ['Neckties', ['M42 10H58L62 22L56 30L66 74L50 92L34 74L44 30L38 22Z', 'M44 30H56M41 48L60 60']],
        ['Scarves', ['M30 14Q50 28 70 14L78 28Q64 40 56 38L62 88H38L42 38Q34 40 22 28Z', 'M39 77H61M42 38H56']],
        ['Handkerchiefs', ['M18 18H82V82H18Z', 'M26 26H74V74H26Z']],
    ], 'border-2 border-teal'],
];

export default function CleanList() {
    return (
        <section className="bg-white pt-16 pb-20 text-teal md:pt-20 md:pb-28">
            <div className="wrap">
                <h2 className="display-2">Our specialty</h2>
                <div className="clean-panels">
                    {GROUPS.map(([title, text, items, look]) => (
                        <div key={title} className={`clean-panel ${look}`}>
                            <div>
                                <h3 className={look.includes('is-wide') ? 'display-2' : 'display-3'}>{title}</h3>
                                <p className="mt-3 max-w-sm text-lg">{text}</p>
                            </div>
                            <ul className="clean-list">
                                {items.map(([name, paths]) => <li key={name}><Garment paths={paths} />{name}</li>)}
                            </ul>
                        </div>
                    ))}
                </div>
                <p className="mt-14 text-lg font-bold md:text-xl">Not sure? Just ask us.</p>
                <a href="#contact" className="btn btn-teal mt-5">Contact us</a>
            </div>
        </section>
    );
}
