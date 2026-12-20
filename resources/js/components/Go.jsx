import { go } from '../lib/transition';

export default function Go({ href, className, children, ...rest }) {
    const onClick = (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        go(href);
    };
    return (
        <a href={href} onClick={onClick} className={className} {...rest}>
            {children}
        </a>
    );
}
