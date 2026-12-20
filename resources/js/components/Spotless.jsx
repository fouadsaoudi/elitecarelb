import { animate, createTimeline, spring, stagger } from 'animejs';
import { SPARK } from '../lib/logo';
import { reducedMotion, useMotion } from '../lib/motion';
import { GARMENTS } from './BagPicker';

const SAG = 16;
const HUNG = ['Shirt', 'Dress', 'T-shirt', 'Suit'].map((name, i) => {
    const t = 0.125 + i * 0.25;
    return { name, left: `${t * 100}%`, top: `${4 * SAG * t * (1 - t)}%`, paths: GARMENTS.find(([garment]) => garment === name)[2] };
});
// [left %, top %, width rem], left to right so they light up behind the cloth as it sweeps across.
const GLINTS = [[6, 74, 3], [14, 52, 2], [21, 86, 4], [30, 62, 2.5], [39, 36, 2], [45, 78, 3.5], [54, 18, 3], [61, 54, 5], [70, 30, 2.5], [77, 70, 3], [85, 14, 4.5], [93, 44, 3]];

function Glint() {
    return <svg viewBox="126 163 115 116" aria-hidden="true"><path d={SPARK} fill="currentColor" /></svg>;
}

// Plays once the last stain is gone: sparkles follow the fresh cloth, then the clean clothes are hung out.
export default function Spotless() {
    const root = useMotion(() => {
        createTimeline()
            .add('.burst', { scale: [0, 1, 0], rotate: [-60, 0, 40], duration: 800, delay: stagger(75), ease: 'out(2)' }, 150)
            .add('.rope', { opacity: [0, 1], duration: 250, ease: 'out(2)' }, 650)
            .add('.hung', { translateY: ['-95svh', '0svh'], duration: 800, delay: stagger(120), ease: 'out(4)' }, 650)
            .add('.hung', { rotate: [(_, i) => (i % 2 ? -26 : 26), 0], duration: 2200, delay: stagger(120), ease: spring({ bounce: 0.65 }) }, 900)
            .add('.hung .glint', { scale: [0, 1], rotate: [-90, 0], duration: 500, delay: stagger(120), ease: 'out(3)' }, 1500)
            .init();
        animate('.hung span', { rotate: [-2.2, 2.2], duration: 2300, delay: stagger(380), loop: true, alternate: true, ease: 'inOut(2)' });
    });

    const swing = (event) => {
        if (reducedMotion()) return;
        const box = event.currentTarget.getBoundingClientRect();
        const push = event.clientX < box.left + box.width / 2 ? -16 : 16;
        animate(event.currentTarget, { rotate: [{ to: push, duration: 200, ease: 'out(2)' }, { to: 0, duration: 1600, ease: spring({ bounce: 0.65 }) }] });
    };

    return (
        <div ref={root} className="contents" aria-hidden="true">
            {GLINTS.map(([left, top, width]) => <div key={left} className="glint burst" style={{ left: `${left}%`, top: `${top}%`, width: `${width}rem`, scale: reducedMotion() ? 0 : undefined }}><Glint /></div>)}
            <div className="washline">
                <svg className="rope" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <path d={`M0 0Q50 ${SAG * 2} 100 0`} fill="none" stroke="#063E45" strokeWidth="4" vectorEffect="non-scaling-stroke" />
                </svg>
                {HUNG.map(({ name, left, top, paths }) => (
                    <div key={name} className="hung text-teal" style={{ left, top }} onPointerEnter={swing}>
                        <span>
                            <svg viewBox="0 -14 100 108" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
                                <path d="M46 -8Q46 -13 50 -13T54 -8Q54 -4 50 -2V25" fill="none" />
                                {paths.map((d, i) => <path key={d} d={d} fill={i ? 'none' : '#fff'} />)}
                            </svg>
                            <div className="glint"><Glint /></div>
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
