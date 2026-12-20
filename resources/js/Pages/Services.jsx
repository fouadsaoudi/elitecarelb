import { animate, createDrawable, stagger } from 'animejs';
import { useEffect, useRef, useState } from 'react';
import Fabric from '../components/Fabric';
import Go from '../components/Go';
import PressedHeading from '../components/PressedHeading';
import { reducedMotion } from '../lib/motion';

const TUB = 'M8 26L18 78H82L92 26M8 26Q22 38 36 28T64 28T92 26';
const IRON = 'M10 74H90L80 38Q78 30 68 30H34M18 74Q22 52 46 50H82';
const SYMBOLS = [
    ['Wash at 30', [TUB], '30°', 'Machine wash, water no warmer than 30 °C. Good for colours and anything lightly worn.'],
    ['Hand wash', [TUB, 'M37 8V42Q37 60 50 60T63 42V8M63 40L75 24'], null, 'Too delicate for a normal machine cycle. Wash gently by hand in cool to lukewarm water, up to 40 °C.'],
    ['No bleach', ['M50 14L90 82H10Z', 'M14 14L86 88M86 14L14 88'], null, 'Keep every kind of bleach away from it, including the bleach found in some stain removers.'],
    ['Iron, low heat', [IRON, 'M50 62h.1'], null, 'One dot means a cool iron, up to 110 °C. Two dots is medium and three is hot.'],
    ['Professional clean', ['M50 12A38 38 0 1 1 49.9 12Z'], 'P', 'Needs professional dry cleaning. The letter tells the cleaner which solvents are safe. Leave this one to us.'],
    ['Do not tumble dry', ['M14 14H86V86H14Z', 'M50 22A28 28 0 1 1 49.9 22Z', 'M8 8L92 92M92 8L8 92'], null, 'Heat and tumbling can shrink or misshape it. Dry it on a line or lying flat.'],
];

function LabelReader() {
    const [index, setIndex] = useState(0);
    const large = useRef(null);
    const [name, paths, letter, meaning] = SYMBOLS[index];

    useEffect(() => {
        if (reducedMotion()) return;
        const drawing = animate(createDrawable(large.current.querySelectorAll('path')), { draw: ['0 0', '0 1'], duration: 900, delay: stagger(160), ease: 'inOut(2)' });
        return () => drawing.cancel();
    }, [index]);

    return (
        <section className="bg-mint py-24 text-teal md:py-36">
            <div className="wrap">
                <h2 className="display-2 max-w-3xl">What is your label trying to say?</h2>
                <div className="mt-14 grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
                    <div className="grid grid-cols-3 gap-3">
                        {SYMBOLS.map(([label, shapes, glyph], i) => (
                            <button key={label} type="button" aria-pressed={i === index} onClick={() => setIndex(i)} className="symbol">
                                <Symbol paths={shapes} letter={glyph} />
                                <span>{label}</span>
                            </button>
                        ))}
                    </div>
                    <div className="care-label" aria-live="polite">
                        <div ref={large} key={index}><Symbol paths={paths} letter={letter} className="w-40 md:w-52" /></div>
                        <h3 className="display-3 mt-6">{name}</h3>
                        <p className="mt-3 max-w-sm text-lg">{meaning}</p>
                    </div>
                </div>
            </div>
        </section>
    );
}

function Symbol({ paths, letter, className = 'w-14 md:w-16' }) {
    return (
        <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {paths.map((d) => <path key={d} d={d} />)}
            {letter && <text x="50" y={letter === 'P' ? 64 : 66} textAnchor="middle" fontSize={letter === 'P' ? 40 : 26} fontWeight="700" fill="currentColor" stroke="none">{letter}</text>}
        </svg>
    );
}

export default function Services({ services }) {
    return (
        <>
            <section className="bg-white pt-40 pb-16 md:pt-56 md:pb-24">
                <div className="wrap">
                    <PressedHeading className="display-1">Our services</PressedHeading>
                </div>
            </section>
            <section className="bg-white pb-28 md:pb-40">
                <div className="wrap">
                    {services.map((service) => (
                        <article key={service.slug} className="grid gap-x-12 gap-y-6 border-t-2 border-teal py-12 md:grid-cols-[14rem_1fr] lg:grid-cols-[18rem_1.3fr_1fr]">
                            <div className="service-cloth bg-mint"><Fabric tone="mint" service={service.slug} /></div>
                            <div>
                                <h2 className="display-3">{service.name}</h2>
                                <p className="mt-4 max-w-lg text-lg">{service.description}</p>
                            </div>
                            <div className="md:col-start-2 lg:col-start-3">
                                <ul className="list-disc space-y-1 pl-5 text-lg">{service.includes.map((item) => <li key={item}>{item}</li>)}</ul>
                                <p className="mt-6 text-lg font-bold">{service.price ?? <Go href="/contact" className="link">Ask us for a price</Go>}</p>
                                <Go href={`/book?service=${service.slug}`} className="btn btn-teal mt-6">Book {service.name.toLowerCase()}</Go>
                            </div>
                        </article>
                    ))}
                </div>
            </section>
            <LabelReader />
        </>
    );
}
