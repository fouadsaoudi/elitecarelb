import { useState } from 'react';
import { post } from '../lib/api';
import Fabric from './Fabric';
import Field, { FieldError } from './Field';
import { ContactDetails } from './Layout';

const EMPTY = { name: '', phone: '', body: '' };

export default function ContactForm({ brand }) {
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
        <section id="contact" className="relative overflow-hidden bg-mint text-teal">
            <Fabric tone="mint" />
            <div className="wrap relative py-20 md:py-28">
                <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
                    <div>
                        <h2 className="display-2">Contact us</h2>
                        <p className="mt-5 max-w-sm text-xl">Tell us what you need cleaned. We will reply to your phone number.</p>
                        <div className="mt-10"><ContactDetails brand={brand} /></div>
                    </div>
                    <form onSubmit={submit} noValidate className="space-y-8 rounded-[1.1rem] bg-white p-5 md:p-10">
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
                <div className="mt-14 grid overflow-hidden rounded-[1.1rem] bg-teal text-white md:mt-20 lg:grid-cols-[1fr_2fr]">
                    <div className="flex flex-col items-start justify-between gap-8 p-6 md:p-10">
                        <div>
                            <h3 className="display-3">Find our shop</h3>
                            <p className="mt-3 text-xl">Hamra, Beirut</p>
                        </div>
                        <a className="btn btn-mint" href={`https://www.google.com/maps/dir/?api=1&destination=${brand.map}`} target="_blank" rel="noopener">Get directions</a>
                    </div>
                    <div className="brand-map h-80 md:h-96">
                        <iframe
                            title="Map showing our shop in Hamra, Beirut"
                            src={`https://maps.google.com/maps?q=${brand.map}&z=17&hl=en&output=embed`}
                            loading="lazy"
                            className="h-full w-full border-0"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
