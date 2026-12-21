import { useEffect, useRef } from 'react';
import useReveal from '../hooks/useReveal';

// Pan speed in px/sec. Driving duration off the overflow keeps a 7000px
// screenshot as unhurried as a 1200px one instead of whipping past.
const PAN_SPEED = 170;

// The ride back up is eased off the same measured distance so it drifts home
// instead of snapping. 1 = identical speed down and up; raise it to rewind faster.
const RETURN_SPEED_RATIO = 1;

const hasAnyLink = (project) => Boolean(project.github_url || project.live_url);

function ProjectImage({ project }) {
    const imgRef = useRef(null);
    const scrollable = Boolean(project.image);

    useEffect(() => {
        const img = imgRef.current;
        if (!img || !scrollable) return;

        const measure = () => {
            const frame = img.parentElement;
            if (!frame) return;

            const overflow = img.offsetHeight - frame.clientHeight;
            if (overflow <= 0) {
                img.style.removeProperty('--project-pan-y');
                img.style.removeProperty('--project-pan-ms');
                img.style.removeProperty('--project-return-ms');
                return;
            }

            const panMs = Math.round((overflow / PAN_SPEED) * 1000);
            img.style.setProperty('--project-pan-y', `${-overflow}px`);
            img.style.setProperty('--project-pan-ms', `${panMs}ms`);
            img.style.setProperty('--project-return-ms', `${Math.round(panMs / RETURN_SPEED_RATIO)}ms`);
        };

        measure();
        img.addEventListener('load', measure);

        const observer = new ResizeObserver(measure);
        observer.observe(img);

        return () => {
            img.removeEventListener('load', measure);
            observer.disconnect();
        };
    }, [scrollable, project.image]);

    return (
        <img
            ref={imgRef}
            src={project.image || `https://placehold.co/800x600/1e293b/ffffff?text=${encodeURIComponent(project.title)}`}
            alt={project.title}
            className={`project-img ${scrollable ? 'project-img-scroll' : ''}`}
        />
    );
}

export default function Projects({ projects, settings }) {
    const [ref, visible] = useReveal();

    return (
        <section id="projects" ref={ref} className={`projects-section fade-in-up ${visible ? 'visible' : ''}`}>
            <div className="container">
                <div className="section-header text-center">
                    <span className="section-subtitle-badge">{settings.badge}</span>
                    <h2 className="section-title">{settings.title_prefix} <span className="gradient-text">{settings.title_highlight}</span></h2>
                    <p className="section-description">{settings.description}</p>
                </div>

                <div className="projects-showcase">
                    {projects.map((project, index) => (
                        <div className={`project-card-horizontal ${index % 2 === 1 ? 'reverse' : ''}`} key={project.id}>
                            <div className="project-image-wrapper">
                                <ProjectImage project={project} />
                                {hasAnyLink(project) && (
                                    <div className="project-overlay-gradient">
                                        <div className="project-links">
                                            {project.github_url && (
                                                <a href={project.github_url} className="project-link-btn" title="View Code" target="_blank" rel="noopener noreferrer">
                                                    <i className="fab fa-github"></i>
                                                </a>
                                            )}
                                            {project.live_url && (
                                                <a href={project.live_url} className="project-link-btn primary" title="Live Demo" target="_blank" rel="noopener noreferrer">
                                                    <i className="fas fa-external-link-alt"></i>
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="project-info">
                                <div className="project-meta">
                                    <span className="project-number">0{index + 1}.</span>
                                    <span className="project-category-badge">
                                        {project.category.charAt(0).toUpperCase() + project.category.slice(1)}
                                    </span>
                                </div>
                                <h3 className="project-title">{project.title}</h3>
                                <p className="project-desc">{project.description}</p>
                                <div className="project-tech-tags">
                                    {project.tags.map((tag) => (
                                        <span className="tech-tag" key={tag}>{tag}</span>
                                    ))}
                                </div>
                                {hasAnyLink(project) && (
                                    <div className="project-action-mobile">
                                        <a href={project.live_url || project.github_url} className="btn-link" target="_blank" rel="noopener noreferrer">
                                            View Project <i className="fas fa-arrow-right"></i>
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="projects-footer text-center">
                    <a href={settings.cta_href} className="btn btn-outline-glow">{settings.cta_label} <i className="fas fa-arrow-right"></i></a>
                </div>
            </div>
        </section>
    );
}
