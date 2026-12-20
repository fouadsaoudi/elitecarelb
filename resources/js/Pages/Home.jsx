import { animate, createTimeline, onScroll } from 'animejs';
import BagPicker from '../components/BagPicker';
import Cycle from '../components/Cycle';
import Fabric from '../components/Fabric';
import Go from '../components/Go';
import HangTag from '../components/HangTag';
import { BrandStrip, Wave } from '../components/Joins';
import LoyaltyCard from '../components/LoyaltyCard';
import PressedHeading from '../components/PressedHeading';
import ServicePicker from '../components/ServicePicker';
import StainLab from '../components/StainLab';
import VanJourney from '../components/VanJourney';
import { useMotion } from '../lib/motion';

function Hero() {
    return (
        <section className="hero bg-teal text-white">
            <Fabric press />
            <div className="wrap relative flex min-h-[100svh] flex-col justify-end pt-32 pb-10 md:pb-14">
                <PressedHeading className="hero-title">Care in <span className="block">every detail.</span></PressedHeading>
                <div className="mt-8 flex flex-col gap-8 md:mt-12 md:flex-row md:items-end md:justify-between">
                    <p className="max-w-md text-lg md:text-xl">Laundry and garment care for the clothes you live in and the ones you save for best.</p>
                    <Go href="/book" className="btn btn-mint self-start md:self-auto">Book a clean</Go>
                </div>
            </div>
        </section>
    );
}

function Handover() {
    const root = useMotion(() => {
        animate('.handover-photo img', { y: ['-9%', '0%'], ease: 'linear', autoplay: onScroll({ target: '.handover-photo', enter: 'bottom top', leave: 'top bottom', sync: true }) });
    });
    return (
        <section ref={root} className="bg-white pt-16 pb-20 md:pt-24 md:pb-28">
            <div className="wrap grid items-center gap-14 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
                <div className="handover-photo">
                    <img src="/images/handover.webp" width="918" height="1024" alt="Folded shirt in a mint Elite Care band, beside branded bags, a garment cover and hangtags" loading="lazy" />
                </div>
                <div>
                    <h2 className="display-2">The care continues after cleaning.</h2>
                    <p className="mt-6 max-w-md text-lg">Shirts come back banded, suits come back covered, and every order carries a tag that says whose it is and who checked it.</p>
                    <HangTag className="mt-10" fields={[['Order no.', 'Yours, on every piece'], ['Item', 'White cotton shirt'], ['Checked by', 'The person who pressed it']]} />
                </div>
            </div>
        </section>
    );
}

function Counter() {
    const root = useMotion(() => {
        createTimeline({ autoplay: onScroll({ target: '.way-photo', enter: 'bottom top', leave: 'center center', sync: 0.5 }) })
            .add('.way-photo', { clipPath: ['circle(22% at 50% 50%)', 'circle(75% at 50% 50%)'], duration: 1000, ease: 'out(2)' }, 0)
            .add('.way-photo img', { scale: [1.35, 1], duration: 1000, ease: 'out(2)' }, 0);
    });
    return (
        <section ref={root} className="bg-teal pt-16 pb-24 text-white md:pt-24 md:pb-32">
            <div className="wrap grid items-center gap-12 md:grid-cols-[1.2fr_1fr] md:gap-20">
                <div className="way-photo"><img src="/images/storefront.webp" width="602" height="566" alt="Elite Care storefront with a teal sign and a mint counter inside" loading="lazy" className="aspect-[4/3] w-full object-cover" /></div>
                <div>
                    <h2 className="display-2">Bring it to the counter</h2>
                    <p className="mt-5 max-w-md text-lg md:text-xl">Hand it over in person and tell us about the stain. We will note it on the tag.</p>
                    <Go href="/book?method=dropoff" className="btn btn-mint mt-8">Book a drop-off</Go>
                </div>
            </div>
        </section>
    );
}

export default function Home({ services, brand }) {
    return (
        <>
            <Hero />
            <Cycle />
            <StainLab />
            <Wave from="bg-teal" middle="text-mint" to="text-white" />
            <section className="bg-white pt-16 pb-20 md:pt-20 md:pb-28">
                <div className="wrap">
                    <h2 className="display-2 max-w-4xl">Every fabric asks for something different.</h2>
                </div>
                <ServicePicker services={services} />
            </section>
            <BrandStrip />
            <Wave from="bg-white" to="text-mint" />
            <BagPicker services={services} />
            <Wave from="bg-mint" to="text-white" />
            <Handover />
            <Wave from="bg-white" middle="text-mint" to="text-teal" />
            <Counter />
            {brand.pickup && <Wave from="bg-teal" to="text-mint" />}
            {brand.pickup && <VanJourney />}
            <LoyaltyCard reward={brand.loyalty_reward} />
            <section className="relative overflow-hidden bg-mint text-teal">
                <Fabric tone="mint" />
                <div className="wrap relative py-32 md:py-52">
                    <h2 className="display-1">A little care.<br />A fresh start.</h2>
                    <Go href="/book" className="btn btn-teal mt-12">Book a clean</Go>
                </div>
            </section>
        </>
    );
}
