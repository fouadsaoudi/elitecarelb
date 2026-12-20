import { animate } from 'animejs';
import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from '../lib/motion';
import Fabric from './Fabric';
import Go from './Go';
import Spotless from './Spotless';

const SIZE = 420;
const CELLS = 12;
const STAINS = [
    { id: 'coffee', name: 'Coffee', tip: 'Blot it, do not rub. Then rinse from the back of the fabric with cold water.', seed: 3, colour: [104, 62, 28], fill: 0.3, rim: 0.6, drops: 5 },
    { id: 'wine', name: 'Red wine', tip: 'Blot it and keep it damp. Once wine dries, it is much harder to lift.', seed: 11, colour: [122, 18, 52], fill: 0.62, rim: 0.35, drops: 13 },
    { id: 'ink', name: 'Ink', tip: 'Keep water away, it can spread the ink. Put paper towel underneath and bring it to us.', seed: 23, colour: [24, 34, 98], fill: 0.85, rim: 0.3, drops: 9 },
    { id: 'oil', name: 'Cooking oil', tip: 'No water yet. Cover it with cornflour, let that soak up the oil, then brush it off.', seed: 37, colour: [176, 132, 26], fill: 0.4, rim: 0.28, drops: 4 },
];

function paint(canvas, { seed, colour, fill, rim, drops }) {
    const ctx = canvas.getContext('2d');
    let state = seed * 9973;
    const random = () => (state = (state * 16807) % 2147483647) / 2147483647;
    const ink = (alpha) => `rgba(${colour}, ${alpha})`;
    const blob = (x, y, radius, wobble) => {
        const waves = [1, 2, 3, 4, 6, 7, 9, 13].map((turns) => [turns, random() * 6.28, ((0.4 + random() * 0.6) * wobble) / turns ** 0.8]);
        ctx.beginPath();
        for (let a = 0; a < 6.28; a += 0.05) {
            const r = radius * (1 + waves.reduce((sum, [turns, phase, size]) => sum + size * Math.sin(a * turns + phase), 0));
            ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        ctx.closePath();
    };
    ctx.clearRect(0, 0, SIZE, SIZE);
    blob(SIZE / 2, SIZE / 2, SIZE * 0.29, 0.22);
    ctx.fillStyle = ink(fill);
    ctx.fill();
    ctx.strokeStyle = ink(rim);
    ctx.lineWidth = 7;
    ctx.stroke();
    for (let i = 0; i < drops; i++) {
        const angle = random() * 6.28;
        const distance = SIZE * (0.36 + random() * 0.09);
        blob(SIZE / 2 + Math.cos(angle) * distance, SIZE / 2 + Math.sin(angle) * distance, 3 + random() * 11, 0.2);
        ctx.fill();
    }
}

function Stain({ stain, clean, onClean }) {
    const canvas = useRef(null);

    useEffect(() => {
        const el = canvas.current;
        const ctx = el.getContext('2d');
        paint(el, stain);

        // Cells inside the main blob. Rubbing out most of them counts as clean.
        const left = new Set();
        for (let i = 0; i < CELLS * CELLS; i++) {
            const [x, y] = [(i % CELLS) + 0.5, Math.floor(i / CELLS) + 0.5];
            if (Math.hypot(x - CELLS / 2, y - CELLS / 2) < CELLS * 0.29) left.add(i);
        }
        const goal = left.size * 0.3;
        let last = null;

        const rub = (x, y) => {
            const radius = SIZE * 0.12;
            const soft = ctx.createRadialGradient(x, y, radius * 0.3, x, y, radius);
            soft.addColorStop(0, 'rgba(0,0,0,.75)');
            soft.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = soft;
            ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
            ctx.globalCompositeOperation = 'source-over';
            for (const i of left) {
                const cell = SIZE / CELLS;
                if (Math.hypot(((i % CELLS) + 0.5) * cell - x, (Math.floor(i / CELLS) + 0.5) * cell - y) < radius * 0.85) left.delete(i);
            }
            if (left.size <= goal) onClean(stain.id);
        };
        const onMove = (event) => {
            const box = el.getBoundingClientRect();
            const to = [((event.clientX - box.left) / box.width) * SIZE, ((event.clientY - box.top) / box.height) * SIZE];
            const steps = last ? Math.min(20, Math.ceil(Math.hypot(to[0] - last[0], to[1] - last[1]) / 18)) : 1;
            for (let i = 1; i <= steps; i++) rub(...(last ? to.map((v, axis) => last[axis] + ((v - last[axis]) * i) / steps) : to));
            last = to;
        };
        const onLeave = () => (last = null);
        const cloth = el.parentElement;
        cloth.addEventListener('pointermove', onMove);
        cloth.addEventListener('pointerleave', onLeave);
        return () => {
            cloth.removeEventListener('pointermove', onMove);
            cloth.removeEventListener('pointerleave', onLeave);
        };
    }, []);

    useEffect(() => {
        if (!clean) return;
        const fade = animate(canvas.current, { opacity: 0, duration: reducedMotion() ? 0 : 700, ease: 'out(2)' });
        return () => fade.cancel();
    }, [clean]);

    return <canvas ref={canvas} width={SIZE} height={SIZE} className={`stain stain-${stain.id}`} aria-hidden="true" />;
}

export default function StainLab() {
    const [cleaned, setCleaned] = useState([]);
    const [round, setRound] = useState(0);
    const clean = (id) => setCleaned((ids) => (ids.includes(id) ? ids : [...ids, id]));
    const spotless = cleaned.length === STAINS.length;

    const reset = () => {
        setCleaned([]);
        setRound(round + 1);
    };

    return (
        <section aria-labelledby="stain-title">
            <div className="stain-cloth text-teal">
                <Fabric tone="mint" service={spotless ? undefined : 'plain-white'} />
                {STAINS.map((stain) => <Stain key={`${stain.id}${round}`} stain={stain} clean={cleaned.includes(stain.id)} onClean={clean} />)}
                <div className="wrap pointer-events-none relative" aria-live="polite">
                    <h2 id="stain-title" className="display-1">{spotless ? 'Spotless.' : 'Rub it out.'}</h2>
                    <p className="mt-5 max-w-sm text-lg md:text-xl">
                        {spotless ? 'If only they were all that easy. Bring us the stubborn ones.' : 'Four stains we see every week. Rub each one away to learn what to do before it reaches us.'}
                    </p>
                    {spotless && (
                        <div className="pointer-events-auto mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                            <Go href="/book" className="btn btn-teal">Book a clean</Go>
                            <button type="button" onClick={reset} className="link font-bold underline">Spill it all again</button>
                        </div>
                    )}
                </div>
                {spotless && <Spotless />}
            </div>
            <div className="bg-teal text-white">
                <ul className="wrap grid gap-x-10 gap-y-8 pt-12 pb-10 sm:grid-cols-2 lg:grid-cols-4">
                    {STAINS.map(({ id, name, tip }) => {
                        const done = cleaned.includes(id);
                        return (
                            <li key={id} className="lg:min-h-44">
                                <h3 className="display-3">{name}</h3>
                                <div aria-live="polite" className="mt-3 text-lg">{done && <p className="max-w-xs">{tip}</p>}</div>
                                {!done && <button type="button" onClick={() => clean(id)} className="link underline decoration-mint">Show me the tip</button>}
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
