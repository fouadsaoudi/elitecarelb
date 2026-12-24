import { animate, stagger } from 'animejs';
import { SPARK } from '../lib/logo';
import { useMotion } from '../lib/motion';

// [left %, top %, width rem], left to right so they light up behind the cloth as it sweeps across.
const GLINTS = [[6, 74, 3], [14, 52, 2], [21, 86, 4], [30, 62, 2.5], [39, 36, 2], [45, 78, 3.5], [54, 18, 3], [61, 54, 5], [70, 30, 2.5], [77, 70, 3], [85, 14, 4.5], [93, 44, 3]];

export function Glint({ className = '', ...props }) {
    return (
        <div className={`glint ${className}`} {...props}>
            <svg viewBox="126 163 115 116" aria-hidden="true"><path d={SPARK} fill="currentColor" /></svg>
        </div>
    );
}

// Plays once the last garment is clean: sparkles follow the fresh cloth across. Not rendered for reduced motion.
export default function Spotless() {
    const root = useMotion(() => {
        animate('.glint', { scale: [0, 1, 0], rotate: [-60, 0, 40], duration: 800, delay: stagger(75, { start: 150 }), ease: 'out(2)' });
    });
    return <div ref={root} className="contents">{GLINTS.map(([left, top, width]) => <Glint key={left} style={{ left: `${left}%`, top: `${top}%`, width: `${width}rem` }} />)}</div>;
}
