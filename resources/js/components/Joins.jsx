// The wave from the brand's bags and van, joining two section colours. `from` is above, `to` is below.
export function Wave({ from, to, middle }) {
    return (
        <svg className={`wave-join ${from}`} viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
            {middle && <path className={middle} fill="currentColor" d="M0 62C160 100 320 92 520 50S940 -6 1200 40V121H0Z" />}
            <path className={to} fill="currentColor" d="M0 96C180 30 340 36 560 82S960 124 1200 70V121H0Z" />
        </svg>
    );
}
