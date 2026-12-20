import { useState } from 'react';
import Field, { FieldError } from '../components/Field';
import { ContactDetails } from '../components/Layout';
import PressedHeading from '../components/PressedHeading';
import { post } from '../lib/api';

const EMPTY = { name: '', phone: '', body: '' };

export default function Contact({ brand }) {
    const [form, setForm] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [status, setStatus] = useState('idle');
    const bind = (key) => ({ name: key, value: form[key], error: errors[key], onChange: (event) => setForm({ ...form, [key]: event.target.value }) });

    const submit = async (event) => {
        event.preventDefault();
        if (status === 'sending') return;
        setStatus('sending');
        const { data, errors: failed } = await post('messages', form);
        setErrors(failed ?? {});
        setStatus(data ? 'sent' : 'idle');
        if (data) setForm(EMPTY);
    };

    return (
        <section className="bg-white pt-40 pb-28 md:pt-56 md:pb-40">
            <div className="wrap">
                <PressedHeading className="display-1">Ask us anything</PressedHeading>
                <div className="mt-14 grid gap-16 lg:grid-cols-[1fr_1.4fr] lg:gap-24">
                    <div>
                        <p className="max-w-sm text-xl">A stubborn stain, a wedding dress, a weekly order for your business. Tell us what it is and we will tell you what we can do.</p>
                        <div className="mt-10"><ContactDetails brand={brand} /></div>
                    </div>
                    <form onSubmit={submit} noValidate className="space-y-8">
                        <div className="grid gap-8 sm:grid-cols-2">
                            <Field label="Your name" autoComplete="name" maxLength={120} {...bind('name')} />
                            <Field label="Phone or WhatsApp" type="tel" autoComplete="tel" maxLength={30} {...bind('phone')} />
                        </div>
                        <Field label="Your message" as="textarea" rows={6} maxLength={2000} {...bind('body')} />
                        <button className="btn btn-teal" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'}</button>
                        <FieldError>{errors.form}</FieldError>
                        <p role="status" className="text-lg font-bold">{status === 'sent' && 'Message sent. We will reply to the number you gave us.'}</p>
                    </form>
                </div>
            </div>
        </section>
    );
}
