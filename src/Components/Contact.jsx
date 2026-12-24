import { useState } from 'react';

export default function Contact({ settings, socialLinks }) {
    const [copyStatus, setCopyStatus] = useState('');
    const email = settings.email_value;

    async function copyEmail() {
        try {
            await navigator.clipboard.writeText(email);
            setCopyStatus('Copied');
        } catch {
            setCopyStatus('Select the address to copy it manually.');
        }
    }

    function openDraft(event) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const name = data.get('name').trim();
        const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
        const body = encodeURIComponent(`${data.get('message').trim()}\n\n${name} <${data.get('email')}>`);
        window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    }

    return (
        <section id="contact" className="contact" aria-labelledby="contact-title">
            <div className="container contact-grid">
                <div className="contact-details">
                    <h2 id="contact-title">{settings.badge}</h2>
                    <p>{settings.subtitle}</p>
                    <div className="contact-address">
                        <a href={`mailto:${email}`}>{email}</a>
                        <button type="button" onClick={copyEmail} aria-label="Copy email address">
                            <i className="far fa-copy" aria-hidden="true" /> {copyStatus === 'Copied' ? 'Copied' : 'Copy'}
                        </button>
                        {copyStatus && copyStatus !== 'Copied' && <small role="status">{copyStatus}</small>}
                    </div>
                    <a href={`tel:${settings.phone.replaceAll(' ', '')}`}>{settings.phone}</a>
                    <p>{settings.location_value}</p>
                    <div className="contact-profiles">
                        {socialLinks.filter(link => link.show_in_contact && link.url).map(link => (
                            <a key={link.id} href={link.url} aria-label={link.platform} title={link.platform}>
                                {link.platform === "X" ? "𝕏" : <i className={link.icon} aria-hidden="true" />}
                            </a>
                        ))}
                    </div>
                </div>
                <form className="contact-form" onSubmit={openDraft}>
                    <label>Name<input name="name" autoComplete="name" placeholder="Your name" required /></label>
                    <label>Email<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label>
                    <label>Message<textarea name="message" rows="5" placeholder="What are you working on?" required /></label>
                    <div className="contact-submit">
                        <button type="submit" className="btn btn-primary">Open email app <span aria-hidden="true">↗</span></button>
                        <small>Review your draft and press Send in your email app.</small>
                    </div>
                </form>
            </div>
        </section>
    );
}
