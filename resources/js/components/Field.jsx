import { useId } from 'react';

export default function Field({ label, error, as: Input = 'input', ...props }) {
    const id = useId();
    return (
        <div>
            <label htmlFor={id} className="mb-2 block font-bold">{label}</label>
            <Input id={id} className="field" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...props} />
            <FieldError id={`${id}-error`}>{error}</FieldError>
        </div>
    );
}

export function FieldError({ id, children }) {
    return children ? <p id={id} role="alert" className="mt-2 font-bold text-error">{children}</p> : null;
}
