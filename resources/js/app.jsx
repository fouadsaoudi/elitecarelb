import '@fontsource-variable/arimo';
import '../css/app.css';
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import Layout from './components/Layout';

const pages = import.meta.glob('./Pages/*.jsx', { eager: true });

createInertiaApp({
    resolve: (name) => {
        const page = pages[`./Pages/${name}.jsx`].default;
        page.layout = (children) => <Layout>{children}</Layout>;
        return page;
    },
    setup: ({ el, App, props }) => createRoot(el).render(<App {...props} />),
    progress: false,
});
