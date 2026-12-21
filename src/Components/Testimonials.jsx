import { useEffect, useRef, useState } from 'react';
import useReveal from '../hooks/useReveal';

const ITEMS_VISIBLE = 2;
const DOTS_COUNT = 2;

export default function Testimonials({ testimonials = [], settings }) {
    const [sectionRef, visible] = useReveal();
    const carouselRef = useRef(null);
    const [currentSlide, setCurrentSlide] = useState(0);

    const maxIndex = Math.max(0, testimonials.length - ITEMS_VISIBLE);

    const goTo = (index) => {
        if (index < 0) index = maxIndex;
        if (index > maxIndex) index = 0;
        setCurrentSlide(index);
    };

    useEffect(() => {
        const el = carouselRef.current;
        if (!el) return;

        let interval;
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        if (!interval) {
                            interval = setInterval(() => {
                                setCurrentSlide((prev) => {
                                    const next = prev + ITEMS_VISIBLE;
                                    return next > maxIndex ? 0 : next;
                                });
                            }, 5000);
                        }
                    } else if (interval) {
                        clearInterval(interval);
                        interval = null;
                    }
                });
            },
            { threshold: 0.3 }
        );

        observer.observe(el);

        return () => {
            observer.disconnect();
            if (interval) clearInterval(interval);
        };
    }, [maxIndex]);

    const activeDot = maxIndex > 0 ? Math.round(currentSlide / (maxIndex / (DOTS_COUNT - 1))) : 0;

    return (
        <section
            id="testimonials"
            ref={(node) => {
                sectionRef.current = node;
                carouselRef.current = node;
            }}
            className={`testimonials fade-in-up ${visible ? 'visible' : ''}`}
        >
            <div className="container">
                <div className="testimonials-grid">
                    <div className="testimonials-content">
                        <div className="section-header">
                            <span className="section-subtitle-badge">{settings.badge}</span>
                            <h2 className="section-title">
                                {settings.title_word1} <span className="slim-font">{settings.title_word2}</span><br />
                                <span>{settings.title_word3}</span> <span className="slim-font">{settings.title_word4} </span><span className="gradient-text">{settings.title_word5}</span>
                            </h2>
                            <p className="section-subtitle">{settings.subtitle}</p>
                        </div>

                        <div className="client-stats">
                            <div className="avatars">
                                <img src="https://i.pravatar.cc/100?img=32" alt="Client" />
                                <img src="https://i.pravatar.cc/100?img=12" alt="Client" />
                                <img src="https://i.pravatar.cc/100?img=5" alt="Client" />
                            </div>
                            <div className="stats-text">
                                <h3>{settings.stat_value}</h3>
                                <p>{settings.stat_label}</p>
                            </div>
                        </div>

                        <div className="rating-summary">
                            <div className="stars">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <i className="fas fa-star" key={i}></i>
                                ))}
                            </div>
                            <span>{settings.rating_text}</span>
                        </div>
                    </div>

                    <div className="testimonials-cards">
                        <div className="carousel-viewport">
                            <div
                                className="testimonial-track"
                                style={{ transform: `translateY(calc(-1 * ${currentSlide} * (280px + 1.5rem)))` }}
                            >
                                {testimonials.map((t) => (
                                    <div className="testimonial-card" key={t.id}>
                                        <div className="card-rating">
                                            <div className="stars">
                                                {Array.from({ length: 5 }).map((_, i) => (
                                                    <i className="fas fa-star" key={i}></i>
                                                ))}
                                            </div>
                                            <span>{t.rating}</span>
                                        </div>
                                        <p className="review-text">{t.quote}</p>
                                        <div className="reviewer-info">
                                            <img src={t.avatar} alt={t.name} />
                                            <div>
                                                <h4>{t.name}</h4>
                                                <p>{t.role}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="testimonial-nav">
                            <button className="nav-btn prev" onClick={() => goTo(currentSlide - ITEMS_VISIBLE)}>
                                <i className="fas fa-arrow-left"></i>
                            </button>
                            <div className="dots">
                                {Array.from({ length: DOTS_COUNT }).map((_, i) => (
                                    <span
                                        key={i}
                                        className={`dot ${activeDot === i ? 'active' : ''}`}
                                        onClick={() => goTo(i * ITEMS_VISIBLE)}
                                    ></span>
                                ))}
                            </div>
                            <button className="nav-btn next" onClick={() => goTo(currentSlide + ITEMS_VISIBLE)}>
                                <i className="fas fa-arrow-right"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
