import { useRef, useState } from 'react';
import Field, { FieldError } from '../components/Field';
import Go from '../components/Go';
import HangTag from '../components/HangTag';
import PressedHeading from '../components/PressedHeading';
import { post } from '../lib/api';

const WINDOWS = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' };
const METHODS = { dropoff: 'I will drop it off', pickup: 'Collect it from me' };

const tomorrow = () => {
    const day = new Date();
    day.setDate(day.getDate() + 1);
    return [day.getFullYear(), day.getMonth() + 1, day.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
};
const readable = (date) => date && new Date(`${date}T12:00`).toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' });

function Choices({ legend, type, name, options, selected, onChange, error }) {
    return (
        <fieldset>
            <legend className="mb-3 text-2xl font-bold tracking-tight">{legend}</legend>
            <div className="flex flex-wrap gap-3">
                {Object.entries(options).map(([value, label]) => (
                    <label key={value} className="choice">
                        <input type={type} name={name} value={value} checked={selected.includes(value)} onChange={() => onChange(value)} />
                        <span>{label}</span>
                    </label>
                ))}
            </div>
            <FieldError>{error}</FieldError>
        </fieldset>
    );
}

export default function Book({ services, brand }) {
    const [form, setForm] = useState(() => {
        const query = new URLSearchParams(location.search);
        const asked = (query.get('service') ?? '').split(',');
        return {
            services: services.map(({ slug }) => slug).filter((slug) => asked.includes(slug)),
            method: brand.pickup && query.get('method') === 'pickup' ? 'pickup' : 'dropoff',
            address: '', date: '', time_window: 'morning', name: '', phone: '', notes: '',
        };
    });
    const [errors, setErrors] = useState({});
    const [sending, setSending] = useState(false);
    const [booking, setBooking] = useState(null);
    const formEl = useRef(null);

    const set = (key, value) => {
        setForm((current) => ({ ...current, [key]: value }));
        setErrors(({ [key]: _, ...rest }) => rest);
    };
    const bind = (key) => ({ name: key, value: form[key], error: errors[key], onChange: (event) => set(key, event.target.value) });
    const toggleService = (slug) => set('services', form.services.includes(slug) ? form.services.filter((s) => s !== slug) : [...form.services, slug]);

    const submit = async (event) => {
        event.preventDefault();
        if (sending) return;
        setSending(true);
        const { data, errors: failed } = await post('bookings', form);
        setSending(false);
        if (data) {
            setBooking(data);
            return scrollTo({ top: 0, behavior: 'smooth' });
        }
        setErrors(failed);
        requestAnimationFrame(() => {
            [...formEl.current.elements].find(({ name }) => failed[name])?.focus();
        });
    };

    const chosen = services.filter(({ slug }) => form.services.includes(slug)).map(({ name }) => name);
    const tag = [
        ['Order no.', booking?.reference],
        ['Item', chosen.join(', ')],
        ['Name', form.name],
        ['When', form.date && `${readable(form.date)}, ${form.time_window}`],
    ];

    return (
        <section className="bg-mint pt-40 pb-28 text-teal md:pt-52">
            <div className="wrap grid gap-16 lg:grid-cols-[1.5fr_1fr] lg:gap-24">
                <div>
                    {booking ? (
                        <div role="status">
                            <PressedHeading key="done" className="display-1" delay={0}>You are booked in.</PressedHeading>
                            <p className="mt-8 max-w-lg text-xl">
                                Your order number is <strong className="whitespace-nowrap">{booking.reference}</strong>. {booking.method === 'pickup' ? 'We will contact you to confirm the collection' : 'We will contact you to confirm the drop-off'} on {readable(booking.date)}.
                            </p>
                            <Go href="/" className="btn btn-teal mt-10">Back to home</Go>
                        </div>
                    ) : (
                        <>
                            <PressedHeading key="form" className="display-1">Book a clean</PressedHeading>
                            <form ref={formEl} onSubmit={submit} noValidate className="mt-14 space-y-12">
                                <Choices legend="What needs care?" type="checkbox" name="services" options={Object.fromEntries(services.map(({ slug, name }) => [slug, name]))} selected={form.services} onChange={toggleService} error={errors.services} />
                                {brand.pickup && <Choices legend="How will it reach us?" type="radio" name="method" options={METHODS} selected={[form.method]} onChange={(value) => set('method', value)} error={errors.method} />}
                                {form.method === 'pickup' && <Field label="Collection address" autoComplete="street-address" maxLength={255} {...bind('address')} />}
                                <div className="grid gap-8 sm:grid-cols-[14rem_1fr]">
                                    <Field label="Day" type="date" min={tomorrow()} {...bind('date')} />
                                    <Choices legend="Part of the day" type="radio" name="time_window" options={WINDOWS} selected={[form.time_window]} onChange={(value) => set('time_window', value)} error={errors.time_window} />
                                </div>
                                <div className="grid gap-8 sm:grid-cols-2">
                                    <Field label="Your name" autoComplete="name" maxLength={120} {...bind('name')} />
                                    <Field label="Phone or WhatsApp" type="tel" autoComplete="tel" maxLength={30} {...bind('phone')} />
                                </div>
                                <Field label="Stains, repairs or requests (optional)" as="textarea" rows={4} maxLength={1000} {...bind('notes')} />
                                <div>
                                    <button className="btn btn-teal" disabled={sending}>{sending ? 'Booking…' : 'Book this clean'}</button>
                                    <FieldError>{errors.form}</FieldError>
                                </div>
                            </form>
                        </>
                    )}
                </div>
                <div className={booking ? '' : 'hidden lg:block'}>
                    <HangTag key={booking ? 'done' : 'draft'} flipped fields={tag} className="lg:sticky lg:top-24" />
                </div>
            </div>
        </section>
    );
}
