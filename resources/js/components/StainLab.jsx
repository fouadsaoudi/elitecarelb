import { animate, spring, stagger } from 'animejs';
import { useEffect, useRef, useState } from 'react';
import { reducedMotion, useMotion } from '../lib/motion';
import { GARMENTS } from './BagPicker';
import Fabric from './Fabric';
import Spotless, { Glint } from './Spotless';

// Garments are drawn 100 units wide, in a box that starts 14 units up to leave room for the hanger.
const WIDTH = 100;
const HEIGHT = 108;
const TOP = -14;
const SCALE = 5;
const BRUSH = 14;
// `spots` are [x, y, radius] in garment units.
const LAUNDRY = [
    { name: 'Shirt', spots: [[40, 48, 12], [62, 74, 8]], seed: 3, colour: [104, 62, 28], fill: 0.4, rim: 0.6 }, // Coffee
    { name: 'Dress', spots: [[48, 74, 13], [52, 38, 7]], seed: 11, colour: [122, 18, 52], fill: 0.65, rim: 0.35 }, // Red wine
    { name: 'T-shirt', spots: [[45, 54, 13], [62, 77, 7]], seed: 37, colour: [176, 132, 26], fill: 0.5, rim: 0.4 }, // Cooking oil
    { name: 'Suit', spots: [[39, 72, 10], [64, 50, 9]], seed: 23, colour: [24, 34, 98], fill: 0.8, rim: 0.3 }, // Ink
].map((item) => ({ ...item, paths: GARMENTS.find(([garment]) => garment === item.name)[2] }));
// [left %, top %, width %] of the stars that burst from a garment as it comes clean.
const STARS = [[34, 38, 34], [4, 26, 20], [72, 58, 22], [8, 66, 24], [66, 14, 18], [42, 78, 18]];

function paint(ctx, { paths, spots, seed, colour, fill, rim }) {
    let state = seed * 9973;
    const random = () => (state = (state * 16807) % 2147483647) / 2147483647;
    const blob = (x, y, radius, wobble) => {
        const waves = [1, 2, 3, 4, 6, 7, 9, 13].map((turns) => [turns, random() * 6.28, ((0.4 + random() * 0.6) * wobble) / turns ** 0.8]);
        ctx.beginPath();
        for (let a = 0; a < 6.28; a += 0.05) {
            const r = radius * (1 + waves.reduce((sum, [turns, phase, size]) => sum + size * Math.sin(a * turns + phase), 0));
            ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
    };
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, -TOP * SCALE);
    ctx.clip(new Path2D(paths[0])); // Stains stay on the garment.
    ctx.fillStyle = `rgba(${colour}, ${fill})`;
    ctx.strokeStyle = `rgba(${colour}, ${rim})`;
    ctx.lineWidth = 1.2;
    for (const [x, y, radius] of spots) {
        blob(x, y, radius, 0.22);
        ctx.stroke();
        for (let i = 0; i < 5; i++) {
            const angle = random() * 6.28;
            const distance = radius * (1.35 + random() * 0.4);
            blob(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance, 0.7 + random() * 1.6, 0.2);
        }
    }
}

function Stain({ item, clean, onClean }) {
    const canvas = useRef(null);

    useEffect(() => {
        const el = canvas.current;
        const ctx = el.getContext('2d');
        paint(ctx, item);

        // Points inside the spots. Wiping over half of them counts as clean.
        const left = new Set();
        for (let x = 0; x < WIDTH; x += 3)
            for (let y = 0; y < WIDTH; y += 3) if (item.spots.some(([cx, cy, radius]) => Math.hypot(x - cx, y - cy) < radius)) left.add([x, y]);
        const goal = left.size * 0.4;
        let last = null;

        const rub = (x, y) => {
            const soft = ctx.createRadialGradient(x, y, BRUSH * 0.3, x, y, BRUSH);
            soft.addColorStop(0, 'rgba(0,0,0,.75)');
            soft.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = soft;
            ctx.fillRect(x - BRUSH, y - BRUSH, BRUSH * 2, BRUSH * 2);
            for (const point of left) if (Math.hypot(point[0] - x, point[1] - y) < BRUSH * 0.85) left.delete(point);
            if (left.size <= goal) onClean();
        };
        const onMove = (event) => {
            const box = el.getBoundingClientRect();
            const to = [((event.clientX - box.left) / box.width) * WIDTH, ((event.clientY - box.top) / box.height) * HEIGHT + TOP];
            const steps = last ? Math.min(20, Math.ceil(Math.hypot(to[0] - last[0], to[1] - last[1]) / 4)) : 1;
            for (let i = 1; i <= steps; i++) rub(...(last ? to.map((v, axis) => last[axis] + ((v - last[axis]) * i) / steps) : to));
            last = to;
        };
        const onLeave = () => (last = null);
        const cloth = el.closest('.stain-cloth');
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

    return <canvas ref={canvas} width={WIDTH * SCALE} height={HEIGHT * SCALE} className="stain" />;
}

// A burst of stars, then one that stays on the clean garment.
function Stars() {
    const root = useMotion(() => {
        animate('.burst', { scale: [0, 1.15, 0.85, 1, 0], rotate: [-60, 30], duration: 1700, delay: stagger(90), ease: 'out(2)' });
        animate('.shine', { scale: [0, 1], rotate: [-90, 0], duration: 500, delay: 1300, ease: 'out(3)' });
    });
    return (
        <div ref={root}>
            {!reducedMotion() && STARS.map(([left, top, width]) => <Glint key={left} className="burst" style={{ left: `${left}%`, top: `${top}%`, width: `${width}%` }} />)}
            <Glint className="shine" />
        </div>
    );
}

export function Hand() {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round">
            <path d="M6 14V4a2 2 0 0 1 4 0V8.5a2 2 0 0 1 4 0V9.5a2 2 0 0 1 4 0V11a2 2 0 0 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-6-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82Z" />
        </svg>
    );
}

// A hand wiping from side to side over the next dirty garment, to show what to do.
function WipeHint() {
    const root = useMotion(() => {
        animate('svg', { translateX: ['-55%', '55%'], rotate: [-10, 10], duration: 750, loop: true, alternate: true, ease: 'inOut(2)' });
    });
    return (
        <div ref={root} className="wipe-hint">
            <Hand />
            <b>Wipe here</b>
        </div>
    );
}

function Hung({ item, round, hint, clean, onClean }) {
    const swing = (event) => {
        if (!clean || reducedMotion()) return;
        const box = event.currentTarget.getBoundingClientRect();
        const push = event.clientX < box.left + box.width / 2 ? -16 : 16;
        animate(event.currentTarget, { rotate: [{ to: push, duration: 200, ease: 'out(2)' }, { to: 0, duration: 1600, ease: spring({ bounce: 0.65 }) }] });
    };
    // A tap or a key press cleans it too, for anyone who does not wipe.
    return (
        <button type="button" className="hung" aria-label={`Clean the ${item.name.toLowerCase()}`} aria-disabled={clean} onClick={onClean} onPointerEnter={swing}>
            <span>
                <svg viewBox={`0 ${TOP} ${WIDTH} ${HEIGHT}`} stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
                    <path d="M46 -8Q46 -13 50 -13T54 -8Q54 -4 50 -2V25" fill="none" />
                    {item.paths.map((d, i) => <path key={d} d={d} fill={i ? 'none' : '#fff'} />)}
                </svg>
                <Stain key={round} item={item} clean={clean} onClean={onClean} />
                {hint && <WipeHint />}
                {clean && <Stars />}
            </span>
        </button>
    );
}

export default function StainLab() {
    const [cleaned, setCleaned] = useState([]);
    const [round, setRound] = useState(0);
    const clean = (name) => setCleaned((names) => (names.includes(name) ? names : [...names, name]));
    const spotless = cleaned.length === LAUNDRY.length;

    const next = LAUNDRY.find(({ name }) => !cleaned.includes(name));

    const line = useMotion(() => {
        animate('.hung span', { rotate: [-2.2, 2.2], duration: 2300, delay: stagger(380), loop: true, alternate: true, ease: 'inOut(2)' });
    });

    const reset = () => {
        setCleaned([]);
        setRound(round + 1);
    };

    return (
        <section aria-labelledby="stain-title">
            <div className="stain-cloth text-teal">
                <Fabric tone="mint" service={spotless ? undefined : 'plain-white'} />
                <div className="wrap pointer-events-none relative" aria-live="polite">
                    <h2 id="stain-title" className="display-2">{spotless ? 'All clean!' : 'Wipe it clean.'}</h2>
                    <p className="mt-5 max-w-sm text-lg md:text-xl">
                        {spotless ? 'Do you have a stain at home? Bring it to us.' : 'Move your finger or mouse over the stains to clean the clothes.'}
                    </p>
                    {/* Always takes its space, so the clothes do not jump when it appears. */}
                    <div className={`mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 ${spotless ? 'pointer-events-auto' : 'invisible'}`}>
                        <a href="#contact" className="btn btn-teal">Contact us</a>
                        <button type="button" onClick={reset} className="link font-bold underline">Play again</button>
                    </div>
                </div>
                <div ref={line} className="washlines">
                    {[0, 2].map((first) => (
                        <div key={first} className="washline">
                            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                                <path d="M0 0Q50 32 100 0" fill="none" stroke="#063E45" strokeWidth="4" vectorEffect="non-scaling-stroke" />
                            </svg>
                            {LAUNDRY.slice(first, first + 2).map((item) => (
                                <Hung key={item.name} item={item} round={round} hint={item === next} clean={cleaned.includes(item.name)} onClean={() => clean(item.name)} />
                            ))}
                        </div>
                    ))}
                </div>
                {spotless && !reducedMotion() && <Spotless />}
            </div>
        </section>
    );
}
