import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { RING, SPARK, SPARK_SMALL, WAVE } from '../lib/logo';
import { firstLoad } from '../lib/transition';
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

function Header() {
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

    const light = state !== 'bar';
    return (
        <header className={`site-header is-${state} ${light ? 'text-white' : 'text-teal'}`}>
            <a href="#top" aria-label="Elite Care home">
                <Logo className="w-28 sm:w-40" />
            </a>
            <nav aria-label="Main" className="flex items-center gap-3 text-[.9rem] font-bold sm:gap-8 sm:text-base">
                <a href="#contact" className={`btn btn-small ${light ? 'btn-mint' : 'btn-teal'}`}>Contact</a>
            </nav>
        </header>
    );
}

function Footer() {
    return (
        <footer className="relative bg-teal text-white">
            <div className="wrap py-20">
                <Logo className="w-64 max-w-full" />
                <p className="mt-8 text-lg">Care in every detail.</p>
            </div>
        </footer>
    );
}

const whatsappUrl = (number) => `https://wa.me/${number.replace(/\D/g, '')}`;

function WhatsAppButton({ number }) {
    return (
        <a href={whatsappUrl(number)} target="_blank" rel="noopener" className="whatsapp-button" aria-label="Chat with us on WhatsApp">
            <svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            <span className="max-sm:hidden">Chat with us</span>
        </a>
    );
}

export function ContactDetails({ brand }) {
    return (
        <address className="flex flex-col items-start gap-3 text-lg not-italic">
            <strong>Call us</strong>
            {brand.phones.map((phone) => (
                <a key={phone} className="flex items-center gap-3 text-2xl font-bold" href={`tel:+961${phone.replace(/\D/g, '').replace(/^0/, '')}`}>
                    <svg viewBox="0 0 24 24" className="w-6" fill="currentColor" aria-hidden="true">
                        <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .57 3.6 1 1 0 0 1-.25 1Z" />
                    </svg>
                    {phone}
                </a>
            ))}
            {brand.whatsapp && <a className="link" href={whatsappUrl(brand.whatsapp)}>WhatsApp {brand.whatsapp}</a>}
            {brand.instagram && <a className="link" href={`https://instagram.com/${brand.instagram}`}>Instagram @{brand.instagram}</a>}
            {brand.address && <span>{brand.address}</span>}
            {brand.hours && <span>{brand.hours}</span>}
        </address>
    );
}

export default function Layout({ children }) {
    const { props } = usePage();

    useEffect(() => void firstLoad(), []);
    useEffect(() => {
        document.title = props.meta.title;
    }, [props.meta.title]);

    return (
        <>
            <a href="#main" className="skip-link">Skip to content</a>
            <Header />
            <main id="main">{children}</main>
            <Footer />
            {props.brand.whatsapp && <WhatsAppButton number={props.brand.whatsapp} />}
            <Tide />
        </>
    );
}
