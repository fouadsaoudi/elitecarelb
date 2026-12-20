import { animate } from 'animejs';
import { useRef, useState } from 'react';
import { reducedMotion } from '../lib/motion';
import Go from './Go';
import Logo from './Logo';

export const GARMENTS = [
    ['Shirt', 'pressing', ['M34 14L16 24L6 54L20 60L26 46V90H74V46L80 60L94 54L84 24L66 14L50 26Z', 'M34 14L40 32L50 26L60 32L66 14M50 26V90']],
    ['T-shirt', 'wash-fold', ['M34 16L8 30L16 50L27 45V88H73V45L84 50L92 30L66 16Q50 32 34 16Z']],
    ['Suit', 'garment-cleaning', ['M36 10L18 20L10 62L22 64L27 44V90H73V44L78 64L90 62L82 20L64 10L50 46Z', 'M36 10L30 30L50 58L70 30L64 10M50 58V90M44 14L50 24L56 14']],
    ['Dress', 'garment-cleaning', ['M36 8V24L30 40L38 50L18 92H82L62 50L70 40L64 24V8L58 22Q50 28 42 22Z', 'M38 50H62']],
    ['Towels', 'wash-fold', ['M14 64H86V82H14ZM18 42H82V64H18ZM14 20H86V42H14Z', 'M66 20V42M62 42V64M66 64V82']],
    ['Duvet', 'bedding-linen', ['M12 24Q50 12 88 24Q96 52 88 80Q50 90 12 80Q4 52 12 24Z', 'M37 18Q33 50 37 85M63 18Q67 50 63 85M8 52Q50 46 92 52']],
];

function Garment({ paths }) {
    return (
        <svg viewBox="0 0 100 100" className="garment" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
            {paths.map((d, i) => <path key={d} d={d} fill={i ? 'none' : '#fff'} />)}
        </svg>
    );
}

export default function BagPicker({ services }) {
    const [packed, setPacked] = useState([]);
    const bag = useRef(null);
    const garments = GARMENTS.filter(([, slug]) => services.some((service) => service.slug === slug));
    const needed = services.filter(({ slug }) => garments.some(([name, needs]) => needs === slug && packed.includes(name)));

    // A copy of the garment arcs into the bag, and the bag takes the weight.
    const drop = (button) => {
        if (reducedMotion()) return;
        const icon = button.querySelector('svg');
        const from = icon.getBoundingClientRect();
        const to = bag.current.getBoundingClientRect();
        const copy = icon.cloneNode(true);
        Object.assign(copy.style, { position: 'fixed', left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px`, zIndex: 30, pointerEvents: 'none' });
        document.body.append(copy);
        const x = to.left + to.width / 2 - from.left - from.width / 2;
        const y = to.top + to.height * 0.3 - from.top - from.height / 2;
        animate(copy, {
            translateX: { to: x, duration: 650, ease: 'linear' },
            translateY: [{ to: Math.min(0, y) - 110, duration: 290, ease: 'out(2)' }, { to: y, duration: 360, ease: 'in(2)' }],
            rotate: { to: 200, duration: 650, ease: 'linear' },
            scale: { to: 0.45, duration: 650, ease: 'in(2)' },
            opacity: { to: 0, delay: 570, duration: 80 },
            onComplete: () => {
                copy.remove();
                if (bag.current) animate(bag.current, { scaleY: [1, 0.93, 1.03, 1], scaleX: [1, 1.04, 0.99, 1], duration: 520, ease: 'out(2)' });
            },
        });
    };

    const toggle = (name, button) => {
        setPacked((items) => (items.includes(name) ? items.filter((item) => item !== name) : [...items, name]));
        if (!packed.includes(name)) drop(button);
    };

    return (
        <section className="bg-mint py-20 text-teal md:py-28">
            <div className="wrap grid items-center gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
                <div>
                    <h2 className="display-2">What is in your bag?</h2>
                    <p className="mt-5 max-w-md text-lg md:text-xl">Tap what needs care and we will work out the services for you.</p>
                    <div className="mt-10 grid grid-cols-3 gap-2 md:gap-4">
                        {garments.map(([name, , paths]) => (
                            <button key={name} type="button" className="garment-button" aria-pressed={packed.includes(name)} onClick={(event) => toggle(name, event.currentTarget)}>
                                <Garment paths={paths} />
                                {name}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex flex-col items-center text-center">
                    <svg ref={bag} viewBox="0 0 320 400" className="bag" aria-hidden="true">
                        <defs><clipPath id="bag-front"><path d="M20 96H300L288 396H32Z" /></clipPath></defs>
                        <path d="M102 100C96 10 224 10 218 100" fill="none" stroke="#063E45" strokeWidth="7" />
                        <path d="M20 96L38 78H282L300 96Z" fill="#8fc4b1" />
                        <g clipPath="url(#bag-front)">
                            <path d="M0 90H320V400H0Z" fill="#fff" />
                            <path d="M0 330C70 350 130 350 200 310S300 280 320 290V400H0Z" fill="#B9E5D4" />
                            <path d="M0 352C60 310 110 310 170 338S280 368 320 338V400H0Z" fill="#063E45" />
                        </g>
                        <path d="M110 104C104 24 216 24 210 104" fill="none" stroke="#063E45" strokeWidth="7" />
                        <svg x="68" y="150" width="184" height="90" className="text-teal"><Logo /></svg>
                    </svg>
                    <div aria-live="polite" className="mt-6 min-h-16 max-w-sm text-lg">
                        {needed.length ? <p>You need <strong>{needed.map(({ name }) => name.toLowerCase()).join(', ')}</strong>.</p> : <p>Your bag is empty for now.</p>}
                    </div>
                    {needed.length > 0 && <Go href={`/book?service=${needed.map(({ slug }) => slug).join(',')}`} className="btn btn-teal mt-2">Book this bag</Go>}
                </div>
            </div>
        </section>
    );
}
