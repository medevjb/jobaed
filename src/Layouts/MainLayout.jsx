import { useEffect, useRef, useState } from 'react';

export default function MainLayout({ children, blog = false, navLinks, socialLinks, siteSettings, skills }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const footer = siteSettings?.footer ?? {};

    const [active, setActive] = useState(blog ? '/blog/' : '#home');
    const href = anchor => blog && anchor.startsWith('#') ? '/' + anchor : anchor;
    const toggle = useRef(null);
    const closeMenu = () => setMenuOpen(false);

    useEffect(() => {
        const sections = navLinks.filter(link => link.anchor.startsWith('#')).map(link => document.querySelector(link.anchor)).filter(Boolean);
        const update = () => {
            setScrolled(window.scrollY > 12);
            const current = sections.filter(section => section.getBoundingClientRect().top <= window.innerHeight * .32).pop();
            if (!blog) setActive(current ? '#' + current.id : '#home');
        };
        update();
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        return () => {
            window.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
        };
    }, [navLinks, blog]);

    useEffect(() => {
        if (!menuOpen) return;
        const dismiss = event => {
            if (event.key === 'Escape') {
                setMenuOpen(false);
                toggle.current?.focus();
            }
        };
        const desktop = window.matchMedia('(min-width: 821px)');
        document.addEventListener('keydown', dismiss);
        desktop.addEventListener('change', closeMenu);
        return () => {
            document.removeEventListener('keydown', dismiss);
            desktop.removeEventListener('change', closeMenu);
        };
    }, [menuOpen]);

    return (
        <>
            <header id="main-header" className={scrolled || menuOpen ? 'header-scrolled' : ''}
                onBlur={event => {
                    if (!event.currentTarget.contains(event.relatedTarget)) closeMenu();
                }}>
                <nav className="container primary-nav" aria-label="Main">
                    <a href={href('#home')} className="logo" aria-label="Jobaed Bhuiyan home" onClick={closeMenu}>
                        JB<span>.</span>
                    </a>
                    <button type="button" className="mobile-menu-toggle" ref={toggle}
                        aria-expanded={menuOpen} aria-controls="main-links"
                        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                        onClick={() => setMenuOpen(open => !open)}>
                        <span /><span />
                    </button>
                    <div id="main-links" className={menuOpen ? 'nav-links is-open' : 'nav-links'}>
                        {navLinks.filter(link => link.anchor !== '#contact').map(link => (
                            <a key={link.id} href={href(link.anchor)} onClick={closeMenu}
                                aria-current={active === link.anchor ? 'location' : undefined}>
                                {link.label}
                            </a>
                        ))}
                    </div>
                    <a href={href('#contact')} className="header-btn" onClick={closeMenu}
                        aria-current={active === '#contact' ? 'location' : undefined}>
                        Let’s talk
                        <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                            <path d="M4 16 16 4M5 4h11v11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </a>
                </nav>
            </header>

            <main>{children}</main>

            <footer className="site-footer" id="footer">
                <div className="container">
                    <div className="footer-content">
                        <div className="footer-brand">
                            <a href={href('#home')} className="footer-name" aria-label="Jobaed Bhuiyan home">JB<span>.</span></a>
                            <p>{footer.brand_blurb}</p>
                            <a href={blog ? '#top' : '#home'} className="footer-top" >Back to top <span aria-hidden="true">↑</span></a>
                        </div>
                        <div className="footer-navigation">
                            <div className="footer-links" role="navigation" aria-label="Footer">
                                <h3>Explore</h3>
                                {navLinks.filter(link => link.show_in_footer).map(link => (
                                    <a href={href(link.anchor)} key={link.id}>{link.label}</a>
                                ))}
                            </div>
                            <div className="footer-links">
                                <h3>Connect</h3>
                                {socialLinks.filter(link => link.show_in_footer).map(link => (
                                    <a href={link.url} key={link.id}>{link.platform} <span aria-hidden="true">↗</span></a>
                                ))}
                            </div>
                            <div className="footer-links footer-stack">
                                <h3>Tech Stack</h3>
                                {skills.slice(0, 4).map(skill => (
                                    <a href={href(`#skill-${skill.id}`)} key={skill.id}>{skill.name}</a>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="footer-bottom">
                        <p>© {new Date().getFullYear()} {siteSettings.meta.copyright_name}</p>
                        <p>Made with <span role="img" aria-label="love">♥</span> by <strong>Jobaed</strong></p>
                    </div>
                </div>
            </footer>
        </>
    );
}
