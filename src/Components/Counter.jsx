import { useEffect, useRef, useState } from 'react';

export default function Counter({ target }) {
    const ref = useRef(null);
    const [value, setValue] = useState(target);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;

                    const duration = 2000;
                    const increment = target / (duration / 16);
                    let current = 0;

                    const tick = () => {
                        current += increment;
                        if (current < target) {
                            setValue(Math.ceil(current));
                            requestAnimationFrame(tick);
                        } else {
                            setValue(target);
                        }
                    };

                    tick();
                    obs.unobserve(entry.target);
                });
            },
            { threshold: 0.5 }
        );

        observer.observe(el);

        return () => observer.disconnect();
    }, [target]);

    return (
        <span ref={ref} className="counter">
            {value}
        </span>
    );
}
