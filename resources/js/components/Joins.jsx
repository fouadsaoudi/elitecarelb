import { animate, onScroll } from 'animejs';
import { useMotion } from '../lib/motion';
import { Mark } from './Logo';

// The wave from the brand's bags and van, joining two section colours. `from` is above, `to` is below.
export function Wave({ from, to, middle }) {
    return (
        <svg className={`wave-join ${from}`} viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
            {middle && <path className={middle} fill="currentColor" d="M0 62C160 100 320 92 520 50S940 -6 1200 40V121H0Z" />}
            <path className={to} fill="currentColor" d="M0 96C180 30 340 36 560 82S960 124 1200 70V121H0Z" />
        </svg>
    );
}

const LINES = ['Freshly cared for.', 'Ready to wear.', 'A fresh start.', 'Care in every detail.'];

// Moves only while the page scrolls, so it never competes with reading.
export function BrandStrip() {
    const root = useMotion(() => {
        animate('.strip-track', { x: ['0%', '-38%'], ease: 'linear', autoplay: onScroll({ target: root.current, enter: 'bottom top', leave: 'top bottom', sync: 0.6 }) });
    });
    return (
        <div ref={root} className="strip bg-white text-teal" aria-hidden="true">
            <div className="strip-track">
                {[...LINES, ...LINES].map((line, i) => <span key={i}>{line}<Mark className="w-[.8em]" /></span>)}
            </div>
        </div>
    );
}
