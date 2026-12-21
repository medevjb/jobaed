import useReveal from '../hooks/useReveal';

export default function About({ settings }) {
    const [ref, visible] = useReveal();

    return (
        <section id="about" ref={ref} className={`about fade-in-up ${visible ? 'visible' : ''}`}>
            <div className="container">
                <div className="about-content">
                    <div className="about-text">
                        <div className="section-header">
                            <span className="section-subtitle-badge">{settings.badge}</span>
                            <h2 className="section-title">{settings.title_prefix} <span className="gradient-text">{settings.title_highlight}</span></h2>
                            <p className="section-subtitle">{settings.subtitle}</p>
                        </div>
                        <p>{settings.paragraph1}</p>
                        <p>{settings.paragraph2}</p>
                        <div className="about-highlights">
                            <div className="highlight-item">
                                <i className={settings.highlight1_icon}></i>
                                <span>{settings.highlight1_label}</span>
                            </div>
                            <div className="highlight-item">
                                <i className={settings.highlight2_icon}></i>
                                <span>{settings.highlight2_label}</span>
                            </div>
                            <div className="highlight-item">
                                <i className={settings.highlight3_icon}></i>
                                <span>{settings.highlight3_label}</span>
                            </div>
                        </div>
                    </div>


                    <div className="about-visual">
                        <div className="visual-glow"></div>
                        <div className="code-card">
                            <div className="code-header">
                                <div className="code-dots">
                                    <span className="dot red"></span>
                                    <span className="dot yellow"></span>
                                    <span className="dot green"></span>
                                </div>
                                <span className="code-filename">Developer.php</span>
                            </div>
                            <div className="code-body">
                                <pre
                                    className="code-pre"
                                    style={{
                                        fontFamily: "'Fira Code', 'JetBrains Mono', 'Consolas', monospace",
                                        margin: 0,
                                        whiteSpace: 'pre',
                                        lineHeight: 1.8,
                                        fontSize: '0.92rem',
                                    }}
                                >
                                    <code>
                                        <span className="keyword">class</span> <span className="class">Developer</span> &#123;{'\n'}
                                        {'    '}<span className="keyword">public</span> <span className="variable">$name</span> = <span className="string">'Jobaed Bhuiyan'</span>;{'\n'}
                                        {'    '}<span className="keyword">public</span> <span className="variable">$stack</span> = [<span className="string">'Laravel'</span>, <span className="string">'React'</span>, <span className="string">'MySQL'</span>];{'\n\n'}
                                        {'    '}<span className="keyword">public function</span> <span className="function">build</span>() &#123;{'\n'}
                                        {'        '}<span className="keyword">return</span> <span className="string">"Web apps and APIs"</span>;{'\n'}
                                        {'    '}&#125;{'\n'}
                                        &#125;
                                    </code>
                                </pre>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
