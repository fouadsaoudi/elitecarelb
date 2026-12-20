import { animate, random, splitText, stagger } from 'animejs';
import { useMotion } from '../lib/motion';

// Letters arrive creased and settle flat, left to right, like a seam under an iron.
export default function PressedHeading({ className = '', delay = 350, children }) {
    const root = useMotion(() => {
        const { chars } = splitText('h1', { words: true, chars: true });
        animate(chars, {
            opacity: { from: 0, duration: 250, ease: 'linear' },
            rotate: { from: () => random(-38, 38) },
            skewX: { from: () => random(-30, 30) },
            scaleY: { from: () => random(0.3, 0.7, 2) },
            y: { from: () => `${random(-35, 35)}%` },
            duration: 1100,
            delay: stagger(38, { start: delay }),
            ease: 'out(4)',
        });
    });
    return (
        <div ref={root}>
            <h1 className={className}>{children}</h1>
        </div>
    );
}
