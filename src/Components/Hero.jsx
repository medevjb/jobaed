import useReveal from '../hooks/useReveal';
import Counter from './Counter';

function MultiLine({ text }) {
    const lines = text.split('\n');
    return lines.map((line, i) => (
        <span key={i}>
            {i > 0 && <br />}
            {line}
        </span>
    ));
}

export default function Hero({ settings }) {
    const [ref, visible] = useReveal();

    return (
        <section id="home" ref={ref} className={`hero fade-in-up ${visible ? 'visible' : ''}`}>
            <div className="hero-bg-shapes">
                <div className="shape shape-1"></div>
                <div className="shape shape-2"></div>
                <div className="shape shape-3"></div>
                <div className="code-pattern"></div>
            </div>
            <div className="container">
                <div className="hero-content">
                    <h1>
                        {settings.greeting} <span className="slim-font">{settings.im}</span> {settings.name}<br />
                        <span className="paint-font">{settings.role_highlight}</span><br />
                        <span className="slim-font">{settings.amp}</span> {settings.role_secondary}
                    </h1>
                    <p>{settings.intro}</p>

                    <div className="hero-actions">
                        <a href={settings.cta_primary_href} className="btn btn-primary">
                            <i className={settings.cta_primary_icon}></i> {settings.cta_primary_label}
                        </a>
                        <a href={settings.cta_secondary_href} className="btn btn-outline">
                            <i className={settings.cta_secondary_icon}></i> {settings.cta_secondary_label}
                        </a>
                    </div>

                    <div className="hero-stats">
                        <div className="stat-item">
                            <h3><Counter target={Number(settings.stat1_target)} />{settings.stat1_suffix}</h3>
                            <p><MultiLine text={settings.stat1_label} /></p>
                        </div>
                        <div className="stat-item">
                            <h3><Counter target={Number(settings.stat2_target)} />{settings.stat2_suffix}</h3>
                            <p><MultiLine text={settings.stat2_label} /></p>
                        </div>
                    </div>
                </div>

                <div className="hero-image">
                    <div className="hero-image-wrapper">
                        <div className="image-bg-glow"></div>
                        <img
                            className="hero-portrait"
                            src={settings.portrait_image}
                            alt={settings.name}
                            style={{ width: '100%', height: 'auto', display: 'block' }}
                        />

                        {/* Top-Right: Project Shipped Badge */}
                        <div className="hero-float-card float-top-right">
                            <div className="float-icon-box icon-orange">
                                <i className={settings.badge1_icon}></i>
                            </div>
                            <div className="float-content">
                                <div className="float-title-row">
                                    <span className="float-title">{settings.badge1_title}</span>
                                    <i className="fas fa-check-circle check-icon"></i>
                                </div>
                                <span className="float-subtitle">{settings.badge1_subtitle}</span>
                            </div>
                        </div>

                        {/* Bottom-Left: Role & Availability Badge */}
                        <div className="hero-float-card float-bottom-left">
                            <div className="float-icon-box icon-laravel">
                                <i className={settings.badge2_icon}></i>
                            </div>
                            <div className="float-content">
                                <div className="float-title">{settings.badge2_title}</div>
                                <span className="float-subtitle">{settings.badge2_subtitle}</span>
                            </div>
                            <span className="float-badge-status">
                                <span className="status-dot"></span> {settings.badge2_status}
                            </span>
                        </div>

                        {/* Bottom-Right: Client Satisfaction & Avatars */}
                        <div className="hero-float-card float-bottom-right">
                            <div className="float-metric">{settings.badge3_metric}</div>
                            <span className="float-subtitle">{settings.badge3_subtitle}</span>
                            <div className="float-avatars-row">
                                <img
                                    className="avatar-circle"
                                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80"
                                    alt="Client"
                                />
                                <img
                                    className="avatar-circle"
                                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&auto=format&fit=crop&q=80"
                                    alt="Client"
                                />
                                <img
                                    className="avatar-circle"
                                    src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=80&auto=format&fit=crop&q=80"
                                    alt="Client"
                                />
                                <span className="avatar-circle avatar-more" title="More Clients">+</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
