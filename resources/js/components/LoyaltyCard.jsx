import { createAnimatable, createTimeline, onScroll, stagger } from 'animejs';
import { SPARK } from '../lib/logo';
import { useMotion } from '../lib/motion';
import Logo from './Logo';

export default function LoyaltyCard({ reward }) {
    const root = useMotion(() => {
        createTimeline({ autoplay: onScroll({ target: '.loyalty-card', enter: '85% top', leave: '45% center', sync: 0.5 }) }).add('.stamp svg', {
            scale: [2.4, 1],
            rotate: [-40, 0],
            opacity: [0, 1],
            duration: 300,
            delay: stagger(220),
            ease: 'out(3)',
        });

        const tilt = createAnimatable('.loyalty-card', { rotateX: 500, rotateY: 500, ease: 'out(3)' });
        const section = root.current;
        const onMove = (event) => {
            const box = section.getBoundingClientRect();
            tilt.rotateY(((event.clientX - box.left) / box.width - 0.5) * 44);
            tilt.rotateX((0.5 - (event.clientY - box.top) / box.height) * 34);
        };
        section.addEventListener('pointermove', onMove);
        return () => section.removeEventListener('pointermove', onMove);
    });

    return (
        <section ref={root} className="overflow-hidden bg-teal text-white">
            <div className="wrap grid items-center gap-16 py-24 md:py-36 lg:grid-cols-2 lg:gap-24">
                <div>
                    <h2 className="display-2">Every visit earns a sparkle.</h2>
                    <p className="mt-6 max-w-md text-lg md:text-xl">
                        Bring your card each time and we will stamp it. {reward ? `Fill all six and ${reward}.` : 'Six stamps fill the card. We will announce the reward soon.'}
                    </p>
                </div>
                <div className="loyalty-stage">
                    <div className="loyalty-card bg-mint text-teal">
                        <div className="flex items-start justify-between gap-4">
                            <Logo className="w-[38%]" />
                            <strong className="text-right text-[clamp(.9rem,1.5vw,1.25rem)] leading-tight">Six visits,<br />six sparkles</strong>
                        </div>
                        <div className="stamps" role="img" aria-label="Card with six stamp spaces">
                            {Array.from({ length: 6 }, (_, i) => (
                                <span key={i} className="stamp"><svg viewBox="126 163 115 116"><path d={SPARK} fill="currentColor" /></svg></span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
