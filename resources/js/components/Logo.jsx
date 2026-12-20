import { LETTERS, RING, SPARK, SPARK_SMALL, WAVE } from '../lib/logo';

export default function Logo({ className }) {
    return (
        <svg viewBox="126 131 695 277" className={className} fill="currentColor" role="img" aria-label="Elite Care Laundry">
            <path d={RING + WAVE + SPARK + SPARK_SMALL + LETTERS} />
        </svg>
    );
}

export function Mark({ className }) {
    return (
        <svg viewBox="126 160 244 230" className={className} fill="currentColor" aria-hidden="true">
            <path d={RING + WAVE + SPARK + SPARK_SMALL} />
        </svg>
    );
}
