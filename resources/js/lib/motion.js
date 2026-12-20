import { createScope } from 'animejs';
import { useLayoutEffect, useRef } from 'react';

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Runs an Anime.js sequence scoped to the returned ref. Skipped entirely for reduced motion,
// so markup must always be complete and readable without it.
export function useMotion(sequence) {
    const root = useRef(null);
    useLayoutEffect(() => {
        if (reducedMotion()) return;
        const scope = createScope({ root }).add(sequence);
        return () => scope.revert();
    }, []);
    return root;
}
