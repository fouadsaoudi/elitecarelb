import { router } from '@inertiajs/react';
import { animate, createDrawable, createTimeline, stagger } from 'animejs';
import { reducedMotion } from './motion';

let busy = false;

export function reveal() {
    return animate('.tide-layer', {
        y: ['0%', '-125%'],
        duration: 1000,
        delay: stagger(110, { reversed: true }),
        ease: 'inOut(3)',
        onComplete: () => (document.querySelector('.tide').style.visibility = 'hidden'),
    });
}

// The mark assembles itself: ring, then water, then sparkles.
function drawMark() {
    return createTimeline({ defaults: { ease: 'out(3)' } })
        .set('.tide-mark', { opacity: 1 })
        .add(createDrawable('.tide-ring'), { draw: ['0 0', '0 1'], duration: 700, ease: 'inOut(2)' }, 0)
        .add('.tide-wave', { y: [130, 0], duration: 650 }, 250)
        .add('.tide-spark', { scale: [0, 1], duration: 600, delay: stagger(110), ease: 'outBack(2.4)' }, 620)
        .add('.tide-mark', { opacity: 0, duration: 200, ease: 'linear' }, '+=120');
}

export async function firstLoad() {
    if (reducedMotion()) return;
    busy = true;
    await drawMark();
    await reveal();
    busy = false;
}

export async function go(url) {
    if (busy) return;
    if (reducedMotion()) return router.visit(url);
    if (url === location.pathname + location.search) return scrollTo({ top: 0, behavior: 'smooth' });
    busy = true;
    document.querySelector('.tide').style.visibility = 'visible';
    await animate('.tide-layer', { y: ['125%', '0%'], duration: 750, delay: stagger(110), ease: 'inOut(3)' });
    router.visit(url, {
        onFinish: async () => {
            await reveal();
            busy = false;
        },
    });
}
