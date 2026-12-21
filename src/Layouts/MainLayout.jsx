import { useEffect, useState } from 'react';

export default function MainLayout({ children, navLinks, socialLinks, siteSettings, skills }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const footer = siteSettings?.footer ?? {};

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        handleScroll();
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        document.body.classList.toggle('no-scroll', menuOpen);
    }, [menuOpen]);

    return (
        <>
            <header id="main-header" className={scrolled ? 'header-scrolled' : ''}>
                <div className="container">
                    <nav>
                        <a href="/" className="logo">JB.</a>

                        <button
                            type="button"
                            className={`mobile-menu-toggle ${menuOpen ? 'active' : ''}`}
                            aria-label="Toggle Menu"
                            onClick={() => setMenuOpen((open) => !open)}
                        >
                            <span></span>
                            <span></span>
                            <span></span>
                        </button>

                        <div className={`nav-menu ${menuOpen ? 'active' : ''}`}>
                            <div className="nav-links">
                                {navLinks.map((link, index) => (
                                    <a
                                        key={link.id}
                                        href={link.anchor}
                                        className={`nav-link ${index === 0 ? 'active' : ''}`}
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        {link.label}
                                    </a>
                                ))}
                            </div>
                            <a href="#contact" className="btn header-btn" onClick={() => setMenuOpen(false)}>
                                Let's Talk
                            </a>
                        </div>
                    </nav>
                </div>
            </header>

            <main>{children}</main>

            <footer className="site-footer">
                <div className="container">
                    <div className="footer-cta">
                        <div className="footer-cta-content">
                            <span className="footer-cta-badge">{footer.cta_badge}</span>
                            <h3>{footer.cta_heading}</h3>
                            <p>{footer.cta_subtext}</p>
                        </div>
                        <a href={`mailto:${footer.cta_email}`} className="footer-cta-btn">
                            {footer.cta_email} <i className="fas fa-arrow-right"></i>
                        </a>
                    </div>

                    <div className="footer-content">
                        <div className="footer-brand">
                            <a href="/" className="footer-logo">JB.</a>
                            <p>{footer.brand_blurb}</p>
                            <div className="footer-social">
                                {socialLinks.filter((link) => link.show_in_footer).map((link) => (
                                    <a aria-label={link.platform} href={link.url} key={link.id}><i className={link.icon}></i></a>
                                ))}
                            </div>
                        </div>

                        <div className="footer-links">
                            <h4>Quick Links</h4>
                            <ul>
                                {navLinks.filter((link) => link.show_in_footer).map((link) => (
                                    <li key={link.id}><a href={link.anchor}>{link.label}</a></li>
                                ))}
                            </ul>
                        </div>

                        <div className="footer-links">
                            <h4>Tech Stack</h4>
                            <ul>
                                {skills.slice(0, 4).map((skill) => (
                                    <li key={skill.id}><a href="#skills">{skill.name}</a></li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="footer-bottom">
                        <p>&copy; {new Date().getFullYear()} {siteSettings?.meta?.copyright_name}. All rights reserved.</p>
                        <p className="built-with">Built with <i className="fab fa-react"></i> React & <i className="fas fa-heart text-red"></i></p>
                    </div>
                </div>
            </footer>
        </>
    );
}
