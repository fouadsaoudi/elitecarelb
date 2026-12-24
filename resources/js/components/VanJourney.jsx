import { useEffect, useRef, useState } from 'react';
import Logo from './Logo';

// Title, text, and what the button does next.
const STOPS = [
    ['We come to your hotel', 'We collect your sheets, towels and uniforms. We come to homes too.', 'Drive to our shop'],
    ['We clean it at our shop', 'We check every piece, then wash, clean or iron it.', 'Drive back to the hotel'],
    ['Back to you, all clean', 'Clean, folded and ready to use.', 'Start again'],
];

function Hotel() {
    return (
        <svg viewBox="0 0 400 460" aria-hidden="true">
            <path d="M34 460V84H366V460Z" fill="#fff" />
            <path d="M18 66H382V92H18Z" fill="#063E45" />
            <path d="M104 8H296V66H104Z" fill="#063E45" />
            <text x="200" y="50" textAnchor="middle" fontSize="38" fontWeight="700" letterSpacing="5" fill="#fff">HOTEL</text>
            {[122, 214].map((y) => [62, 138, 214, 290].map((x) => (
                <path key={`${x}-${y}`} d={`M${x} ${y}h48v62h-48zM${x + 24} ${y}v62`} fill="#B9E5D4" stroke="#063E45" strokeWidth="5" />
            )))}
            {[62, 290].map((x) => <path key={x} d={`M${x} 334h48v62h-48zM${x + 24} 334v62`} fill="#B9E5D4" stroke="#063E45" strokeWidth="5" />)}
            <path d="M146 460V344H254V460Z" fill="#063E45" />
            <path d="M156 354H196V460H156ZM204 354H244V460H204Z" fill="#B9E5D4" />
            <path d="M128 306H272L286 344H114Z" fill="#063E45" />
        </svg>
    );
}

function Shop() {
    return (
        <svg viewBox="0 0 620 400" aria-hidden="true">
            <path d="M10 400V20H610V400Z" fill="#063E45" />
            <svg x="205" y="36" width="210" height="92" className="text-white"><Logo /></svg>
            <path d="M44 152H400V372H44Z" fill="#f3fbf7" />
            <path d="M434 152H574V400H434Z" fill="#B9E5D4" />
            <path d="M504 152V400" stroke="#063E45" strokeWidth="6" />
            <path d="M74 196H370" stroke="#063E45" strokeWidth="6" />
            {[104, 164, 224, 284, 334].map((x, i) => <path key={x} d={`M${x} 196v12l-22 14v${i % 2 ? 78 : 62}h44v-${i % 2 ? 78 : 62}l-22-14`} fill={i % 2 ? '#063E45' : '#B9E5D4'} stroke="#063E45" strokeWidth="4" strokeLinejoin="round" />)}
            <path d="M44 336H400V372H44Z" fill="#8fc4b1" />
        </svg>
    );
}

function Van() {
    const body = 'M16 196V62Q16 30 48 30H322Q352 30 372 54L414 106L474 120Q502 127 502 156V196Z';
    return (
        <svg viewBox="0 0 520 240" aria-hidden="true">
            <defs><clipPath id="van-body"><path d={body} /></clipPath></defs>
            <g className="van-body">
                <g clipPath="url(#van-body)">
                    <path d="M0 0H520V240H0Z" fill="#fff" />
                    <path d="M0 150C90 170 160 168 250 140S420 120 520 146V240H0Z" fill="#8ed3ba" />
                    <path d="M0 172C80 140 150 146 240 168S430 184 520 164V240H0Z" fill="#063E45" />
                </g>
                <path d={body} fill="none" stroke="#063E45" strokeWidth="5" />
                <path d="M334 52H352Q358 52 362 57L398 104H334Z" fill="#063E45" />
                <path d="M322 34V190M340 122H356" stroke="#063E45" strokeWidth="4" strokeLinecap="round" />
                <path d="M480 140H501V158H486Z" fill="#B9E5D4" />
                <svg x="78" y="46" width="200" height="86" className="text-teal"><Logo /></svg>
            </g>
            {[112, 412].map((x) => (
                <g key={x} className="wheel">
                    <circle cx={x} cy="196" r="36" fill="#052f35" stroke="#B9E5D4" strokeWidth="3" />
                    <circle cx={x} cy="196" r="18" fill="#fff" />
                    <path d={`M${x} 182V210M${x - 14} 196H${x + 14}`} stroke="#052f35" strokeWidth="5" />
                </g>
            ))}
        </svg>
    );
}

// The hotel's linen on a trolley: a heap of used sheets going out, a neat folded pile coming back.
function Linen({ clean }) {
    return (
        <svg viewBox="0 0 130 130" className={`linen ${clean ? 'linen-back' : 'linen-out'}`} aria-hidden="true">
            <g stroke="#063E45" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
                {clean ? (
                    [[22, '#fff'], [44, '#B9E5D4'], [66, '#fff'], [88, '#B9E5D4']].map(([y, fill]) => <path key={y} d={`M26 ${y}H96Q106 ${y} 106 ${y + 10}T96 ${y + 20}H26ZM26 ${y + 10}H92`} fill={fill} />)
                ) : (
                    <>
                        <path d="M22 66Q14 40 38 38Q44 14 68 24Q94 14 96 40Q116 46 106 66Z" fill="#fff" />
                        <path d="M38 38Q52 42 54 58M68 24Q64 38 76 46M96 40Q84 44 86 58" fill="none" />
                        <path d="M14 62H114L106 108H22Z" fill="#7fb8a5" />
                    </>
                )}
                <path d="M10 110H118V52" fill="none" />
            </g>
            <path d="M22 120a8 8 0 1 0 16 0a8 8 0 1 0-16 0M92 120a8 8 0 1 0 16 0a8 8 0 1 0-16 0" fill="#063E45" stroke="#fff" strokeWidth="2" />
        </svg>
    );
}

export default function VanJourney() {
    const [step, setStep] = useState(0);
    const last = step === STOPS.length - 1;
    const root = useRef(null);
    const drive = (by) => setStep((at) => Math.max(0, Math.min(STOPS.length - 1, at + by)));

    // The keyboard's arrow keys drive too, while this section fills the middle of the screen.
    useEffect(() => {
        const onKey = (event) => {
            const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
            if (!by || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.target.closest?.('input, textarea')) return;
            const box = root.current.getBoundingClientRect();
            if (box.top < innerHeight / 2 && box.bottom > innerHeight / 2) drive(by);
        };
        addEventListener('keydown', onKey);
        return () => removeEventListener('keydown', onKey);
    }, []);

    return (
        <section ref={root} className="journey bg-mint text-teal" data-step={step} style={{ '--step': step }} aria-label="How pickup works">
            <svg className="hills" viewBox="0 0 1600 300" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 120C200 20 380 40 560 120S900 220 1100 110S1420 40 1600 120V300H0Z" fill="#a3d8c4" />
                <path d="M0 200C240 120 420 160 640 200S1060 250 1240 180S1500 150 1600 190V300H0Z" fill="#8fcab4" />
            </svg>
            <div className="world" aria-hidden="true">
                <div className="stop"><div className="building"><Hotel /><Linen /></div></div>
                <div className="stop"><div className="building is-shop"><Shop /></div></div>
                <div className="stop"><div className="building"><Hotel /><Linen clean /></div></div>
                <div className="road" />
            </div>
            <div className="van"><Van /></div>
            <div className="wrap journey-copy">
                {/* All three texts share one spot, so the button never moves. */}
                <div className="grid" aria-live="polite">
                    {STOPS.map(([title, text], i) => (
                        <div key={title} className={`[grid-area:1/1] ${i === step ? '' : 'invisible'}`}>
                            <p className="font-bold">Step {i + 1} of {STOPS.length}</p>
                            <h2 className="display-2 mt-2">{title}</h2>
                            <p className="mt-4 max-w-md text-lg md:text-xl">{text}</p>
                        </div>
                    ))}
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                    <button type="button" onClick={() => setStep(last ? 0 : step + 1)} className={`btn ${last ? 'ring-2 ring-teal ring-inset' : 'btn-teal'}`}>
                        {STOPS[step][2]}{!last && <span className="drive-arrow" aria-hidden="true">→</span>}
                    </button>
                    {last && <a href="#contact" className="btn btn-teal">Ask about pickup</a>}
                </div>
            </div>
            <div className="drive-keys">
                {[['Drive back', -1, step === 0, 'M19 12H5M11 5L4 12L11 19'], ['Drive forward', 1, last, 'M5 12H19M13 5L20 12L13 19']].map(([label, by, end, path]) => (
                    <button key={label} type="button" aria-label={label} aria-disabled={end} onClick={() => drive(by)}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
                    </button>
                ))}
            </div>
        </section>
    );
}
