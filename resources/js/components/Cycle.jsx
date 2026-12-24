const STEPS = [
    ['We check it', 'We read the care label, look for stains and tag every piece with your name.'],
    ['We wash it', 'Colours, whites and delicates are kept apart, at the temperature your label asks for.'],
    ['We press it', 'Collars, cuffs and seams are finished by hand.'],
    ['You wear it', 'You get it back folded or on a hanger, ready to put on.'],
];

export default function Cycle() {
    return (
        <section className="bg-white py-20 text-teal md:py-28">
            <div className="wrap">
                <h2 className="display-2 max-w-4xl">You bring it in. We do the rest.</h2>
                <ol className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 md:mt-16 lg:grid-cols-4">
                    {STEPS.map(([title, text]) => (
                        <li key={title} className="border-t-2 border-teal pt-6">
                            <h3 className="display-3">{title}</h3>
                            <p className="mt-3 max-w-sm text-lg">{text}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
