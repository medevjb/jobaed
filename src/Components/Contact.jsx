import { useState } from 'react';
import useReveal from '../hooks/useReveal';

export default function Contact({ settings, socialLinks }) {
    const [ref, visible] = useReveal();
    const [form, setForm] = useState({ name: '', email: '', message: '' });

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const subject = encodeURIComponent(`Portfolio inquiry from ${form.name}`);
        const body = encodeURIComponent(`${form.message}\n\n${form.name} <${form.email}>`);
        window.location.href = `mailto:${settings.email_value}?subject=${subject}&body=${body}`;
    };

    return (
        <section id="contact" ref={ref} className={`contact fade-in-up ${visible ? 'visible' : ''}`}>
            <div className="container">
                <div className="section-header text-center">
                    <span className="section-subtitle-badge">{settings.badge}</span>
                    <h2 className="section-title">{settings.title_prefix} <span className="gradient-text">{settings.title_highlight}</span></h2>
                    <p className="section-subtitle">{settings.subtitle}</p>
                </div>

                <div className="contact-grid">
                    <div className="contact-info">
                        <div className="info-card">
                            <div className="icon-box"><i className="fas fa-envelope"></i></div>
                            <div>
                                <h4>{settings.email_label}</h4>
                                <p><a href={`mailto:${settings.email_value}`}>{settings.email_value}</a></p>
                            </div>
                        </div>
                        <div className="info-card">
                            <div className="icon-box"><i className="fas fa-map-marker-alt"></i></div>
                            <div>
                                <h4>{settings.location_label}</h4>
                                <p>{settings.location_value}</p>
                            </div>
                        </div>

                        <div className="info-card">
                            <div className="icon-box"><i className="fas fa-phone"></i></div>
                            <div>
                                <h4>Phone</h4>
                                <p><a href={`tel:${settings.phone.replaceAll(' ', '')}`}>{settings.phone}</a></p>
                            </div>
                        </div>

                        <div className="social-links">
                            {socialLinks.filter((link) => link.show_in_contact).map((link) => (
                                <a aria-label={link.platform} href={link.url} className="social-btn" key={link.id}>
                                    <i className={link.icon}></i>
                                </a>
                            ))}
                        </div>
                    </div>

                    <form className="contact-form" onSubmit={handleSubmit}>
                        <div className="form-group">
                            <input
                                type="text"
                                name="name"
                                placeholder="Your Name"
                                value={form.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <input
                                type="email"
                                name="email"
                                placeholder="Your Email"
                                value={form.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <textarea
                                rows="5"
                                name="message"
                                placeholder="Tell me about your project"
                                value={form.message}
                                onChange={handleChange}
                                required
                            ></textarea>
                        </div>
                        <button type="submit" className="btn btn-primary btn-block">Open Email App <i className="fas fa-paper-plane"></i></button>
                    </form>
                </div>
            </div>
        </section>
    );
}
