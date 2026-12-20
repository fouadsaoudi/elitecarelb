import { animate, createDrawable, createTimeline, onScroll, stagger } from 'animejs';
import { Mark } from './Logo';
import { SPARK } from '../lib/logo';
import { useMotion } from '../lib/motion';
import { stepScroll } from '../lib/stepScroll';

const STAGES = [
    ['Check', 'We read the label first.', 'Every piece is looked over and tagged with your order number, so we know the fabric and any marks before water goes near it.'],
    ['Wash', 'The right water for the fabric.', 'Colours, whites and delicates are kept apart. Each load gets the temperature and time its care label asks for.'],
    ['Press', 'Creases out. Shape back.', 'Collars, cuffs and seams are finished by hand, with the heat matched to the cloth.'],
    ['Hand over', 'Folded, banded, ready.', 'A last check, then your clothes are wrapped and returned ready to wear.'],
];

// Where each stage rests, as a fraction of the scroll: shirt in, mid-wash, freshly pressed, finished.
const STOPS = [0.18, 0.425, 0.69, 1];

const wave = (y) => `M-300 ${y}${'q75 -34 150 0t150 0'.repeat(5)}V900H-300Z`;

export default function Cycle() {
    const root = useMotion(() => {
        animate('.water-back', { x: [0, 300], duration: 5200, loop: true, ease: 'linear' });
        animate('.water-front', { x: [0, -300], duration: 3800, loop: true, ease: 'linear' });

        const at = (stage) => stage * 1000;
        const tl = createTimeline({
            defaults: { ease: 'inOut(2)' },
            autoplay: onScroll({ target: root.current, enter: 'top top', leave: 'bottom bottom', sync: 0.4 }),
        });

        // The ring fills a quarter per stage, arriving exactly as that stage comes to rest.
        const dial = createDrawable('.dial');
        STOPS.forEach((stop, i) => {
            const start = i ? STOPS[i - 1] * 4000 : 0;
            // The last quarter closes slightly early, so the ring is never left with a gap.
            const end = i === 3 ? 3900 : stop * 4000;
            tl.add(dial, { draw: [`0 ${i / 4}`, `0 ${(i + 1) / 4}`], duration: end - start, ease: 'linear' }, start);
        });

        // Stage copy hands over at each quarter.
        root.current.querySelectorAll('.stage').forEach((stage, i) => {
            if (i > 0) tl.add(stage, { opacity: [0, 1], y: [50, 0], duration: 220, ease: 'out(3)' }, at(i) - 20);
            if (i < 3) tl.add(stage, { opacity: [1, 0], y: [0, -50], duration: 180, ease: 'in(2)' }, at(i + 1) - 200);
        });
        root.current.querySelectorAll('.step').forEach((step, i) => {
            if (i > 0) tl.add(step, { opacity: [0.35, 1], duration: 100 }, at(i) - 50);
            if (i < 3) tl.add(step, { opacity: [1, 0.35], duration: 100 }, at(i + 1) - 50);
        });

        // Check: the shirt drops in.
        tl.add('.shirt', { y: [-430, 0], rotate: [-24, 8], duration: 650, ease: 'out(3)' }, 0);

        // Wash: water up, shirt tumbles, marks lift.
        tl.add('.water', { y: [430, 0], duration: 500 }, at(1) - 150)
            .add('.shirt', { rotate: 368, duration: 1100 }, at(1) - 50)
            .add('.shirt', { x: [0, 46, -40, 0], duration: 1100 }, at(1) - 50)
            .add('.mark', { opacity: [0.55, 0], scale: [1, 0.3], duration: 500, delay: stagger(90) }, at(1) + 250)
            .add('.bubble', { y: [0, -380], opacity: [0, 1, 0], duration: 620, delay: stagger(55) }, at(1) + 60);

        // Press: water drains, the plate runs down the shirt and the creases go with it.
        tl.add('.water', { y: 430, duration: 400 }, at(2) - 150)
            .add('.shirt', { rotate: 360, scale: [1, 1.22], duration: 350 }, at(2) - 50)
            .add('.plate', { opacity: [0, 1], duration: 60 }, at(2) + 200)
            .add('.plate', { y: [-60, 360], duration: 520, ease: 'linear' }, at(2) + 220)
            .add(createDrawable('.crease'), { draw: ['0 1', '1 1'], duration: 220, delay: stagger(55) }, at(2) + 260)
            .add('.plate', { opacity: 0, duration: 50 }, at(2) + 690);

        // Hand over: sleeves in, hem up, band on, sparkle.
        tl.add('.sleeve-left', { scaleX: [1, -0.95], duration: 200 }, at(3) - 60)
            .add('.sleeve-right', { scaleX: [1, -0.95], duration: 200 }, at(3) + 60)
            .add('.placket', { opacity: [1, 0], duration: 80 }, at(3) - 60)
            .add('.hem', { scaleY: [1, -1], duration: 220 }, at(3) + 240)
            .add('.shirt', { x: 26, y: 118, scale: 1.6, duration: 260 }, at(3) + 300)
            .add('.band', { scaleX: [0, 1], duration: 180 }, at(3) + 520)
            .add('.band-print', { opacity: [0, 1], duration: 100 }, at(3) + 660)
            .add('.big-spark', { scale: [0, 0.62], duration: 240, ease: 'outBack(2)' }, at(3) + 760); // Ends at 4000, the length STOPS is measured against.

        return stepScroll(root.current, STOPS);
    });

    return (
        <section ref={root} className="cycle bg-white" aria-labelledby="cycle-title">
            <div className="cycle-pin wrap">
                <svg viewBox="-60 -20 690 650" className="cycle-drum" aria-hidden="true">
                    <defs>
                        <clipPath id="porthole"><circle cx="300" cy="300" r="256" /></clipPath>
                    </defs>
                    <circle cx="300" cy="300" r="282" fill="none" stroke="#B9E5D4" strokeWidth="36" />
                    <circle className="dial" cx="300" cy="300" r="282" fill="none" stroke="#063E45" strokeWidth="36" transform="rotate(-90 300 300)" />
                    <circle cx="300" cy="300" r="256" fill="#063E45" />
                    <g clipPath="url(#porthole)">
                        <g className="water"><path className="water-back" d={wave(225)} fill="#2b6d71" /></g>
                        <g className="shirt" stroke="#063E45" strokeWidth="2.5" strokeLinejoin="round">
                            <path fill="#fff" d="M205 315V202L215 182L255 160Q300 186 345 160L385 182L395 202V315" />
                            <path className="sleeve-left" fill="#e3f2ec" d="M215 182L136 284L172 312L206 262Z" />
                            <path className="sleeve-right" fill="#e3f2ec" d="M385 182L464 284L428 312L394 262Z" />
                            <path className="hem" fill="#fff" d="M205 314V418Q215 426 230 426H370Q385 426 395 418V314" />
                            <path className="placket" d="M300 180V426" fill="none" />
                            {[212, 248].map((y) => <circle key={y} cx="300" cy={y} r="3" fill="#063E45" stroke="none" />)}
                            <g className="creases" fill="none" strokeWidth="2" opacity=".4">
                                {['M222 215q34 14 26 48t34 34', 'M380 206q-40 16-26 44t-36 30', 'M216 300q40-22 64 4t52-10', 'M384 330q-36-14-52 14t-58 6', 'M220 350q30 22 48 2t40 22', 'M378 398q-30-20-62 0t-70-8'].map((d) => <path key={d} className="crease" d={d} />)}
                            </g>
                            <g fill="#063E45" stroke="none">
                                <ellipse className="mark" cx="250" cy="285" rx="17" ry="12" />
                                <ellipse className="mark" cx="352" cy="345" rx="13" ry="16" />
                                <ellipse className="mark" cx="345" cy="232" rx="9" ry="7" />
                            </g>
                            <path fill="#fff" d="M255 160L246 188L284 206L300 180ZM345 160L354 188L316 206L300 180Z" />
                            <g className="band">
                                <path fill="#B9E5D4" stroke="none" d="M201 226H399V290H201Z" />
                                <g className="band-print" fill="#063E45" stroke="none">
                                    <svg x="214" y="238" width="42" height="40"><Mark /></svg>
                                    <text x="264" y="263" fontSize="14.5" fontWeight="700">Freshly cared for.</text>
                                </g>
                            </g>
                        </g>
                        <g className="plate">
                            <rect x="90" y="150" width="420" height="9" rx="4.5" fill="#B9E5D4" />
                            <rect x="90" y="110" width="420" height="40" fill="#B9E5D4" opacity=".16" />
                        </g>
                        <g className="water"><path className="water-front" d={wave(330)} fill="#B9E5D4" opacity=".82" /></g>
                        {[150, 205, 262, 318, 371, 428, 240, 345].map((x, i) => <circle key={x} className="bubble" cx={x} cy={500 - (i % 3) * 18} r={7 + ((i * 5) % 11)} fill="#fff" />)}
                    </g>
                    <g transform="translate(-380.9 -434.3) scale(2.671)">
                        <path className="big-spark" d={SPARK} fill="#063E45" stroke="#fff" strokeWidth="9" paintOrder="stroke" />
                    </g>
                </svg>

                <div className="cycle-copy">
                    <h2 id="cycle-title" className="sr-only">How we care for your clothes</h2>
                    <ol className="cycle-steps" aria-hidden="true">
                        {STAGES.map(([step]) => <li key={step} className="step">{step}</li>)}
                    </ol>
                    <ol className="cycle-stages">
                        {STAGES.map(([step, title, text]) => (
                            <li key={step} className="stage">
                                <h3 className="display-2">{title}</h3>
                                <p className="mt-6 max-w-[34rem] text-lg md:text-xl">{text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </section>
    );
}
