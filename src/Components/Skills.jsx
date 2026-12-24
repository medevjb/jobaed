import useReveal from '../hooks/useReveal';

export default function Skills({ skills, settings }) {
    const [ref, visible] = useReveal();

    return (
        <section id="skills" ref={ref} className={`skills fade-in-up ${visible ? 'visible' : ''}`}>
            <div className="container">
                <div className="section-header text-center">
                    <span className="section-subtitle-badge">{settings.badge}</span>
                    <h2 className="section-title">{settings.title_prefix} <span className="gradient-text">{settings.title_highlight}</span></h2>
                    <p className="section-subtitle">{settings.subtitle}</p>
                </div>

                <div className="tech-grid">
                    {skills.map((skill, index) => (
                        <div className={`tech-card ${index === 0 ? 'featured' : ''}`} id={`skill-${skill.id}`} key={skill.id}>
                            <div className="tech-icon" style={{ color: index === 0 ? 'white' : skill.color }}>
                                <i className={skill.icon}></i>
                            </div>
                            <h3>{skill.name}</h3>
                            <p>{skill.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
