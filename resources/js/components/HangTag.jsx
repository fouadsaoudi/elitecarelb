import { animate, createDraggable, spring } from 'animejs';
import { useState } from 'react';
import { useMotion } from '../lib/motion';
import Logo from './Logo';

// The brand's garment hangtag, front and back. Drag it to swing it, press it to turn it over.
export default function HangTag({ fields, flipped, className = '' }) {
    const [turned, setTurned] = useState(false);
    const back = flipped ?? turned;

    const root = useMotion(() => {
        const tag = root.current.querySelector('.tag-swing');
        const settle = (from) => animate(tag, { rotate: [from, 0], ease: spring({ mass: 1.4, stiffness: 46, damping: 3.2 }) });
        const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && (settle(16), observer.disconnect()), { threshold: 0.4 });
        observer.observe(tag);

        const proxy = document.createElement('div');
        createDraggable(proxy, {
            trigger: tag,
            y: false,
            onDrag: (self) => animate(tag, { rotate: Math.max(-32, Math.min(32, -self.x / 5)), duration: 120 }),
            onRelease: (self) => {
                settle(Math.max(-32, Math.min(32, -self.x / 5)));
                self.setX(0, true);
            },
        });
        return () => observer.disconnect();
    });

    return (
        <div ref={root} className={`tag ${className}`}>
            <div className="tag-swing">
                <svg className="tag-cord" viewBox="0 0 60 120" aria-hidden="true">
                    <path d="M30 118C8 70 14 30 30 2M30 118C52 70 46 30 30 2" fill="none" stroke="currentColor" strokeWidth="3" />
                </svg>
                <div className={`tag-card ${back ? 'is-back' : ''}`}>
                    <div className="tag-face bg-teal text-white" aria-hidden={back}>
                        <Logo className="w-4/5" />
                        <p className="mt-auto text-center leading-snug">
                            <strong className="block text-lg">Freshly cared for.</strong>
                            Ready to wear.
                        </p>
                    </div>
                    <div className="tag-face tag-back bg-white text-teal" aria-hidden={!back}>
                        <strong className="self-start text-lg">Your garment</strong>
                        <dl className="mt-4 w-full">
                            {fields.map(([label, value]) => (
                                <div key={label} className="border-b border-teal/60 pt-2 pb-1.5">
                                    <dt className="text-xs">{label}</dt>
                                    <dd className="min-h-5 text-[.95rem] leading-tight font-bold break-words">{value}</dd>
                                </div>
                            ))}
                        </dl>
                        <p className="mt-auto self-start text-xs">Please keep your order receipt.</p>
                    </div>
                </div>
            </div>
            {flipped === undefined && (
                <button type="button" onClick={() => setTurned(!turned)} className="btn btn-small btn-teal mt-6" aria-pressed={turned}>
                    Turn the tag over
                </button>
            )}
        </div>
    );
}
