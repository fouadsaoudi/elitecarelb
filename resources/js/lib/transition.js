import { animate, createDrawable, createTimeline, stagger } from 'animejs';
import { reducedMotion } from './motion';

function reveal() {
    return animate('.tide-layer', {
        y: ['0%', '-125%'],
        duration: 1000,
        delay: stagger(110, { reversed: true }),
        ease: 'inOut(3)',
        playbackRate: 1.7,
        onComplete: () => (document.querySelector('.tide').style.visibility = 'hidden'),
    });
}

// The mark assembles itself: ring, then water, then sparkles.
function drawMark() {
    return createTimeline({ playbackRate: 2.5, defaults: { ease: 'out(3)' } })
        .set('.tide-mark', { opacity: 1 })
        .add(createDrawable('.tide-ring'), { draw: ['0 0', '0 1'], duration: 700, ease: 'inOut(2)' }, 0)
        .add('.tide-wave', { y: [130, 0], duration: 650 }, 250)
        .add('.tide-spark', { scale: [0, 1], duration: 600, delay: stagger(110), ease: 'outBack(2.4)' }, 620)
        .add('.tide-mark', { opacity: 0, duration: 200, ease: 'linear' }, '+=120');
}

export async function firstLoad() {
    if (reducedMotion()) return;
    await drawMark();
    await reveal();
}
