import { useState } from 'react';
import Fabric from './Fabric';
import Go from './Go';

export default function ServicePicker({ services }) {
    const [slug, setSlug] = useState(services[0]?.slug);

    return (
        <div className="picker wrap">
            <div className="picker-cloth bg-mint">
                <Fabric tone="mint" service={slug} />
            </div>
            <div className="picker-names">
                {services.map((service) => (
                    <button
                        key={service.slug}
                        type="button"
                        aria-pressed={service.slug === slug}
                        onClick={() => setSlug(service.slug)}
                        onFocus={() => setSlug(service.slug)}
                        onPointerEnter={(event) => event.pointerType === 'mouse' && setSlug(service.slug)}
                    >
                        {service.name}
                    </button>
                ))}
            </div>
            {/* Stacked in one cell, so switching never moves the names under the cursor. */}
            <div className="picker-details">
                {services.map((service) => (
                    <div key={service.slug} className={service.slug === slug ? 'is-shown' : ''} inert={service.slug !== slug}>
                        <p className="max-w-md text-lg md:text-xl">{service.description}</p>
                        <Go href={`/book?service=${service.slug}`} className="btn btn-teal mt-6">Book {service.name.toLowerCase()}</Go>
                    </div>
                ))}
            </div>
        </div>
    );
}
