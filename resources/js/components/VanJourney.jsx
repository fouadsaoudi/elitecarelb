import { createTimeline, onScroll } from 'animejs';
import { useMotion } from '../lib/motion';
import Go from './Go';
import Logo from './Logo';

const STOPS = [
    ['We come to your door', 'Choose a day and a part of the day. Have the bag ready and we will collect it.'],
    ['Cared for at the shop', 'Every piece is checked in, then washed, cleaned or pressed the way its label asks.'],
    ['Back, ready to wear', 'Folded or on a hanger, covered, and brought to the same door.'],
];

function House() {
    return (
        <svg viewBox="0 0 400 380" aria-hidden="true">
            <path d="M40 380V150L200 40L360 150V380Z" fill="#fff" />
            <path d="M16 168L200 38L384 168" fill="none" stroke="#063E45" strokeWidth="22" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M162 380V246Q162 208 200 208T238 246V380Z" fill="#063E45" />
            <circle cx="224" cy="300" r="5" fill="#B9E5D4" />
            {[76, 268].map((x) => <path key={x} d={`M${x} 222h56v66h-56zM${x + 28} 222v66M${x} 255h56`} fill="#B9E5D4" stroke="#063E45" strokeWidth="6" />)}
            <path d="M148 372H252V380H148Z" fill="#7fb8a5" />
        </svg>
    );
}

function Shop() {
    return (
        <svg viewBox="0 0 620 400" aria-hidden="true">
            <path d="M10 400V20H610V400Z" fill="#063E45" />
            <svg x="205" y="36" width="210" height="92" className="text-white"><Logo /></svg>
            <path d="M44 152H400V372H44Z" fill="#f3fbf7" />
            <path d="M434 152H574V400H434Z" fill="#B9E5D4" />
            <path d="M504 152V400" stroke="#063E45" strokeWidth="6" />
            <path d="M74 196H370" stroke="#063E45" strokeWidth="6" />
            {[104, 164, 224, 284, 334].map((x, i) => <path key={x} d={`M${x} 196v12l-22 14v${i % 2 ? 78 : 62}h44v-${i % 2 ? 78 : 62}l-22-14`} fill={i % 2 ? '#063E45' : '#B9E5D4'} stroke="#063E45" strokeWidth="4" strokeLinejoin="round" />)}
            <path d="M44 336H400V372H44Z" fill="#8fc4b1" />
        </svg>
    );
}

function Van() {
    const body = 'M16 196V62Q16 30 48 30H322Q352 30 372 54L414 106L474 120Q502 127 502 156V196Z';
    return (
        <svg viewBox="0 0 520 240" aria-hidden="true">
            <defs><clipPath id="van-body"><path d={body} /></clipPath></defs>
            <g className="van-body">
                <g clipPath="url(#van-body)">
                    <path d="M0 0H520V240H0Z" fill="#fff" />
                    <path d="M0 150C90 170 160 168 250 140S420 120 520 146V240H0Z" fill="#8ed3ba" />
                    <path d="M0 172C80 140 150 146 240 168S430 184 520 164V240H0Z" fill="#063E45" />
                </g>
                <path d={body} fill="none" stroke="#063E45" strokeWidth="5" />
                <path d="M334 52H352Q358 52 362 57L398 104H334Z" fill="#063E45" />
                <path d="M322 34V190M340 122H356" stroke="#063E45" strokeWidth="4" strokeLinecap="round" />
                <path d="M480 140H501V158H486Z" fill="#B9E5D4" />
                <svg x="78" y="46" width="200" height="86" className="text-teal"><Logo /></svg>
            </g>
            {[112, 412].map((x) => (
                <g key={x} className="wheel">
                    <circle cx={x} cy="196" r="36" fill="#052f35" stroke="#B9E5D4" strokeWidth="3" />
                    <circle cx={x} cy="196" r="18" fill="#fff" />
                    <path d={`M${x} 182V210M${x - 14} 196H${x + 14}`} stroke="#052f35" strokeWidth="5" />
                </g>
            ))}
        </svg>
    );
}

function Parcel({ className }) {
    return (
        <svg viewBox="0 0 60 76" className={`parcel ${className}`} aria-hidden="true">
            <path d="M19 22C17 2 43 2 41 22" fill="none" stroke="#063E45" strokeWidth="4" />
            <path d="M5 20H55L52 74H8Z" fill="#fff" stroke="#063E45" strokeWidth="4" strokeLinejoin="round" />
            <path d="M8 56Q22 46 32 54T53 52L52 74H8Z" fill="#063E45" />
        </svg>
    );
}

export default function VanJourney() {
    const root = useMotion(() => {
        // translateX, not x: on an <svg>, Anime.js sets x as an attribute.
        // Wait at the door, drive, wait at the shop, drive, wait at the door.
        const tl = createTimeline({
            defaults: { ease: 'inOut(2)' },
            autoplay: onScroll({ target: root.current, enter: 'top top', leave: 'bottom bottom', sync: 0.5 }),
        });
        for (const [leg, start] of [[0, 350], [1, 1650]]) {
            tl.add('.world', { x: [`${leg * -100}vw`, `${(leg + 1) * -100}vw`], duration: 1000 }, start)
                .add('.hills', { translateX: [`${leg * -30}vw`, `${(leg + 1) * -30}vw`], duration: 1000 }, start)
                .add('.wheel', { rotate: [leg * 900, (leg + 1) * 900], duration: 1000 }, start)
                .add('.van-body', { rotate: [0, -1.2, 0, 1, 0], duration: 1000 }, start);
        }
        tl.add('.parcel-out', { translateX: [0, -90], translateY: [0, -70], scale: [1, 0], duration: 260, ease: 'in(2)' }, 60)
            .add('.parcel-back', { translateX: [-90, 0], translateY: [-70, 0], scale: [0, 1], duration: 300, ease: 'out(2)' }, 2700);
    });

    return (
        <section ref={root} className="journey bg-mint text-teal" aria-label="How pickup works">
            <div className="journey-pin">
                <svg className="hills" viewBox="0 0 1600 300" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M0 120C200 20 380 40 560 120S900 220 1100 110S1420 40 1600 120V300H0Z" fill="#a3d8c4" />
                    <path d="M0 200C240 120 420 160 640 200S1060 250 1240 180S1500 150 1600 190V300H0Z" fill="#8fcab4" />
                </svg>
                <div className="world">
                    {STOPS.map(([title, text], i) => (
                        <div key={title} className="stop">
                            <div className="wrap stop-copy">
                                <h2 className="display-2">{title}</h2>
                                <p className="mt-4 max-w-md text-lg md:text-xl">{text}</p>
                                {i === 2 && <Go href="/book?method=pickup" className="btn btn-teal mt-6">Book a pickup</Go>}
                            </div>
                            <div className={i === 1 ? 'building is-shop' : 'building'}>
                                {i === 1 ? <Shop /> : <House />}
                                {i === 0 && <Parcel className="parcel-out" />}
                                {i === 2 && <Parcel className="parcel-back" />}
                            </div>
                        </div>
                    ))}
                    <div className="road" />
                </div>
                <div className="van"><Van /></div>
            </div>
        </section>
    );
}
