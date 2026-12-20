import { animate } from 'animejs';

const KEYS = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 };

// One wheel flick, swipe or key press moves a pinned section exactly one stop.
// `stops` are ascending fractions of its scroll length. Above the first and below the last, the page scrolls freely.
export function stepScroll(section, stops) {
    const events = new AbortController();
    let moving = null;
    let locked = false;
    let lastWheel = { time: 0, size: 0 };
    let touch = null;
    let lastY = scrollY;
    let direction = 1;
    let rest = 0;

    const bounds = () => {
        const top = section.getBoundingClientRect().top + scrollY;
        const length = section.offsetHeight - innerHeight;
        return { top, points: stops.map((stop) => Math.round(top + stop * length)) };
    };

    // The stop this movement should land on, or undefined to leave the page alone.
    const target = (dir, reach = 0) => {
        const { top, points } = bounds();
        const last = points.at(-1);
        if (dir > 0) return scrollY + reach >= top ? points.find((point) => point > scrollY + 2) : undefined;
        if (scrollY > last + 2) return scrollY + reach <= last ? last : undefined;
        return points.findLast((point) => point < scrollY - 2);
    };

    const go = (to) => {
        clearTimeout(rest);
        const position = { y: scrollY };
        moving = animate(position, {
            y: to,
            duration: 1100,
            ease: 'inOut(2)',
            onUpdate: () => scrollTo(0, position.y),
            onComplete: () => (moving = null),
        });
    };

    const onWheel = (event) => {
        if (event.ctrlKey || !event.deltaY) return;
        const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
        const size = Math.abs(delta);
        const gap = event.timeStamp - lastWheel.time;
        // Trackpads keep sending fading events after a flick. Only a pause, a stronger push or a steady mouse wheel is a new one.
        const fresh = gap > 120 || size > lastWheel.size * 1.3 + 4 || (size >= 50 && size === lastWheel.size);
        lastWheel = { time: event.timeStamp, size };

        if (moving || (locked && !fresh)) return event.preventDefault();
        locked = false;
        const to = target(Math.sign(delta), delta);
        if (to === undefined) return;
        event.preventDefault();
        locked = true;
        go(to);
    };

    const onKey = (event) => {
        const dir = event.key === ' ' && event.shiftKey ? -1 : KEYS[event.key];
        if (!dir || event.ctrlKey || event.metaKey || event.altKey || event.target.closest('input, textarea, select, button')) return;
        if (moving) return event.preventDefault();
        const to = target(dir, event.key.startsWith('Arrow') ? dir * 40 : dir * innerHeight * 0.9);
        if (to === undefined) return;
        event.preventDefault();
        go(to);
    };

    const onTouchMove = (event) => {
        if (!touch || event.touches.length > 1 || !event.cancelable) return;
        if (moving || touch.stepped) return event.preventDefault();
        const travel = touch.y - event.touches[0].clientY;
        if (!travel) return;
        const to = target(Math.sign(travel), travel);
        if (to === undefined) return;
        event.preventDefault();
        if (Math.abs(travel) < 24) return;
        touch.stepped = true;
        go(to);
    };

    // Touch momentum and scrollbar drags arrive here instead: catch them on entry, or once they come to rest.
    const onScroll = () => {
        const from = lastY;
        lastY = scrollY;
        if (moving || from === scrollY) return;
        direction = Math.sign(scrollY - from);
        const { top, points } = bounds();
        if (scrollY <= top || scrollY >= points.at(-1)) return;
        if (from <= top) return go(points[0]);
        clearTimeout(rest);
        rest = setTimeout(() => {
            if (moving || touch || bounds().points.some((point) => Math.abs(point - scrollY) <= 2)) return;
            const to = target(direction);
            if (to !== undefined) go(to);
        }, 160);
    };

    const { signal } = events;
    addEventListener('wheel', onWheel, { passive: false, signal });
    addEventListener('keydown', onKey, { signal });
    addEventListener('touchstart', (event) => (touch = { y: event.touches[0].clientY, stepped: false }), { passive: true, signal });
    addEventListener('touchmove', onTouchMove, { passive: false, signal });
    for (const name of ['touchend', 'touchcancel']) addEventListener(name, () => (touch = null), { signal });
    addEventListener('scroll', onScroll, { passive: true, signal });

    return () => {
        events.abort();
        clearTimeout(rest);
        moving?.cancel();
    };
}
