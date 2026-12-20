import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { RING, SPARK, SPARK_SMALL, WAVE } from '../lib/logo';
import { firstLoad } from '../lib/transition';
import Go from './Go';
import Logo from './Logo';

function Tide() {
    return (
        <div className="tide" aria-hidden="true">
            {['text-mint', 'text-teal'].map((tone) => (
                <div key={tone} className={`tide-layer ${tone}`}>
                    <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
                        <path fill="currentColor" d="M0 70C200 -10 380 0 600 60S1000 130 1200 40V121H0Z" />
                    </svg>
                    <div />
                    <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
                        <path fill="currentColor" d="M0 -1H1200V50C1000 130 820 110 600 60S200 0 0 80Z" />
                    </svg>
                </div>
            ))}
            <svg className="tide-mark" viewBox="126 160 244 230" fill="#fff">
                <defs>
                    <mask id="ring-mask" maskUnits="userSpaceOnUse" x="126" y="150" width="250" height="250">
                        <circle className="tide-ring" cx="254.9" cy="274.9" r="102" fill="none" stroke="#fff" strokeWidth="44" />
                    </mask>
                    <clipPath id="drum-clip">
                        <circle cx="254.9" cy="274.9" r="90" />
                    </clipPath>
                </defs>
                <path mask="url(#ring-mask)" d={RING} />
                <g clipPath="url(#drum-clip)">
                    <path className="tide-wave" d={WAVE} />
                </g>
                <path className="tide-spark" d={SPARK} />
                <path className="tide-spark" d={SPARK_SMALL} />
            </svg>
        </div>
    );
}

function Header({ onFabric }) {
    const [state, setState] = useState('top');

    useEffect(() => {
        let last = scrollY;
        const onScroll = () => {
            if (scrollY < 80) setState('top');
            else if (Math.abs(scrollY - last) > 6) setState(scrollY > last ? 'hidden' : 'bar');
            last = scrollY;
        };
        addEventListener('scroll', onScroll, { passive: true });
        return () => removeEventListener('scroll', onScroll);
    }, []);

    const light = onFabric && state !== 'bar';
    return (
        <header className={`site-header is-${state} ${light ? 'text-white' : 'text-teal'}`}>
            <Go href="/" aria-label="Elite Care home">
                <Logo className="w-28 sm:w-40" />
            </Go>
            <nav aria-label="Main" className="flex items-center gap-3 text-[.9rem] font-bold sm:gap-8 sm:text-base">
                <Go href="/services" className="link">Services</Go>
                <Go href="/contact" className="link max-[359px]:hidden">Contact</Go>
                <Go href="/book" className={`btn btn-small ${light ? 'btn-mint' : 'btn-teal'}`}>Book</Go>
            </nav>
        </header>
    );
}

function Footer({ brand }) {
    return (
        <footer className="relative bg-teal text-white">
            <div className="wrap grid gap-14 py-20 md:grid-cols-[1.4fr_1fr_1fr]">
                <div>
                    <Logo className="w-64 max-w-full" />
                    <p className="mt-8 text-lg">Care in every detail.</p>
                </div>
                <nav aria-label="Footer" className="flex flex-col items-start gap-3 text-lg">
                    <Go href="/services" className="link">Services</Go>
                    <Go href="/book" className="link">Book</Go>
                    <Go href="/contact" className="link">Contact</Go>
                </nav>
                <ContactDetails brand={brand} />
            </div>
        </footer>
    );
}

export function ContactDetails({ brand }) {
    return (
        <address className="flex flex-col items-start gap-3 text-lg not-italic">
            {brand.whatsapp && <a className="link" href={`https://wa.me/${brand.whatsapp.replace(/\D/g, '')}`}>WhatsApp {brand.whatsapp}</a>}
            {brand.instagram && <a className="link" href={`https://instagram.com/${brand.instagram}`}>Instagram @{brand.instagram}</a>}
            {brand.address && <span>{brand.address}</span>}
            {brand.hours && <span>{brand.hours}</span>}
        </address>
    );
}

export default function Layout({ children }) {
    const { props, url } = usePage();
    const path = url.split('?')[0];

    useEffect(() => void firstLoad(), []);
    useEffect(() => {
        document.title = props.meta.title;
    }, [props.meta.title]);

    return (
        <>
            <a href="#main" className="skip-link">Skip to content</a>
            <Header onFabric={path === '/'} />
            <main id="main" key={path}>{children}</main>
            <Footer brand={props.brand} />
            <Tide />
        </>
    );
}
