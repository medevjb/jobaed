import useReveal from '../hooks/useReveal';

function ItemIcon({ type }) {
    if (type === 'graduation') {
        return (
            <div className="ee-card-icon" title="Graduation">
                <i className="fas fa-graduation-cap"></i>
            </div>
        );
    }
    if (type === 'school') {
        return (
            <div className="ee-card-icon" title="School">
                <i className="fas fa-school"></i>
            </div>
        );
    }
    return (
        <div className="ee-card-icon" title="Work / Company">
            <i className="fas fa-building"></i>
        </div>
    );
}

function TechPill({ item }) {
    if (item.type === 'figma') {
        return (
            <div className="ee-tech-pill" title="Figma">
                <svg width="18" height="18" viewBox="0 0 38 57" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 28.5C19 23.2533 23.2533 19 28.5 19C33.7467 19 38 23.2533 38 28.5C38 33.7467 33.7467 38 28.5 38C23.2533 38 19 33.7467 19 28.5Z" fill="#1ABCFE"/>
                    <path d="M0 47.5C0 42.2533 4.25329 38 9.5 38H19V47.5C19 52.7467 14.7467 57 9.5 57C4.25329 57 0 52.7467 0 47.5Z" fill="#0ACF83"/>
                    <path d="M19 0V19H28.5C33.7467 19 38 14.7467 38 9.5C38 4.25329 33.7467 0 28.5 0H19Z" fill="#FF7262"/>
                    <path d="M0 9.5C0 14.7467 4.25329 19 9.5 19H19V0H9.5C4.25329 0 0 4.25329 0 9.5Z" fill="#F24E1E"/>
                    <path d="M0 28.5C0 33.7467 4.25329 38 9.5 38H19V19H9.5C4.25329 19 0 23.2533 0 28.5Z" fill="#A259FF"/>
                </svg>
            </div>
        );
    }
    if (item.type === 'sketch') {
        return (
            <div className="ee-tech-pill" title="Sketch">
                <i className="fab fa-sketch" style={{ color: '#F7B500', fontSize: '1.15rem' }}></i>
            </div>
        );
    }
    if (item.type === 'ps') {
        return (
            <div className="ee-tech-pill ee-adobe-ps" title="Adobe Photoshop">
                <span>Ps</span>
            </div>
        );
    }
    if (item.type === 'ai') {
        return (
            <div className="ee-tech-pill ee-adobe-ai" title="Adobe Illustrator">
                <span>Ai</span>
            </div>
        );
    }
    return null;
}

export default function EducationExperience({ items = [] }) {
    const [ref, visible] = useReveal();
    const work = items.filter(item => item.category === 'experience');
    const education = items.filter(item => item.category === 'education');

    return (
        <section
            id="experience"
            ref={ref}
            className={`education-experience-section fade-in-up ${visible ? 'visible' : ''}`}
        >
            <div className="container">
                {/* Standardized Section Header */}
                <div className="section-header text-center">
                    <span className="section-subtitle-badge">My Journey</span>
                    <h2 className="section-title">
                        Education &amp; <span className="gradient-text">Experience</span>
                    </h2>
                    <p className="section-subtitle">
                        Work, education and professional training in software development.
                    </p>
                </div>

                {/* Timeline Component */}
                <div className="ee-timeline-wrapper">
                    {/* Vertical Central Line */}
                    <div className="ee-center-line" aria-hidden="true"></div>

                    {/* Timeline Items */}
                    <div className="ee-timeline-items">
                        {[...work, ...education].map((item, index) => {
                            const isLeft = index % 2 === 0;
                            const isEducation = item.category === 'education';

                            return (
                                <div key={item.id} className="ee-timeline-row-wrapper">
                                    {(index === work.length - 1 || index === work.length) && (
                                        <div aria-hidden="true"
                                            className={`ee-watermark ee-watermark-${item.category} ${isLeft ? 'on-right' : 'on-left'}`}>
                                            {item.category}
                                        </div>
                                    )}
                                    {item.is_career_start_marker && (
                                        <div className="ee-diagonal-divider" aria-hidden="true">
                                            <div className="ee-transition-marker">
                                                <span className="ee-transition-ring"></span>
                                                <span className="ee-transition-label">career begins</span>
                                            </div>
                                        </div>
                                    )}

                                    <div
                                        className={`ee-timeline-item ${isLeft ? 'ee-left' : 'ee-right'} ee-cat-${item.category}`}
                                    >
                                        {/* Center Dot Node */}
                                        <div className="ee-dot-node" aria-hidden="true"></div>

                                        {/* Item Card */}
                                        <div className="ee-card">
                                            {/* Card Top Icon */}
                                            <div className="ee-card-top-icon">
                                                <ItemIcon type={item.icon_type} />
                                            </div>

                                            {/* Card Header (Year & Title) */}
                                            <div className="ee-card-header">
                                                {isLeft ? (
                                                    <>
                                                        <span
                                                            className={`ee-year ${
                                                                isEducation ? 'ee-year-amber' : 'ee-year-purple'
                                                            }`}
                                                        >
                                                            {item.year_label}
                                                        </span>
                                                        <h3 className="ee-item-title">{item.title}</h3>
                                                    </>
                                                ) : (
                                                    <>
                                                        <h3 className="ee-item-title">{item.title}</h3>
                                                        <span
                                                            className={`ee-year ${
                                                                isEducation ? 'ee-year-amber' : 'ee-year-purple'
                                                            }`}
                                                        >
                                                            {item.year_label}
                                                        </span>
                                                    </>
                                                )}
                                            </div>

                                            {/* Description */}
                                            <p className="ee-card-desc">{item.description}</p>

                                            {/* Institution / Location */}
                                            <div className="ee-card-institution">
                                                <i className="fas fa-map-marker-alt" aria-hidden="true"></i>
                                                <span>{item.institution}</span>
                                            </div>

                                            {/* Tech Stack Pills (if available) */}
                                            {item.tech_stack && item.tech_stack.length > 0 && (
                                                <div className="ee-tech-stack-row">
                                                    {item.tech_stack.map((tech) => (
                                                        <TechPill key={tech.name} item={tech} />
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
