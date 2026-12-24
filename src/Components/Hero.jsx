import useReveal from '../hooks/useReveal';
import Counter from './Counter';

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
                        {settings.role_secondary}
                    </h1>
                    <p>{settings.intro}</p>

                    <div className="hero-actions">
                        <a href={settings.cta_primary_href} className="btn btn-primary">
                            <i className={settings.cta_primary_icon}></i> {settings.cta_primary_label}
                        </a>
                        <a href={settings.cta_secondary_href} download className="btn btn-outline">
                            <i className={settings.cta_secondary_icon}></i> {settings.cta_secondary_label}
                        </a>
                    </div>

                    <div className="hero-stats">
                        <div className="stat-item">
                            <h3><Counter target={Number(settings.stat1_target)} />{settings.stat1_suffix}</h3>
                            <p>{settings.stat1_label}</p>
                        </div>
                        <div className="stat-item">
                            <h3><Counter target={Number(settings.stat2_target)} />{settings.stat2_suffix}</h3>
                            <p>{settings.stat2_label}</p>
                        </div>
                    </div>
                </div>

                <div className="hero-image">
                    <div className="hero-image-wrapper">
                        <div className="portrait-halo" aria-hidden="true" />
                        <img
                            className="hero-portrait"
                            src={settings.portrait_image}
                            alt={settings.name}
                            style={{ width: '100%', height: 'auto', display: 'block' }}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
