import MainLayout from '../Layouts/MainLayout';
import Hero from '../Components/Hero';
import LogoMarquee from '../Components/LogoMarquee';
import About from '../Components/About';
import Skills from '../Components/Skills';
import Projects from '../Components/Projects';
import EducationExperience from '../Components/EducationExperience';
import Testimonials from '../Components/Testimonials';
import Contact from '../Components/Contact';

const marqueeSetOne = {
    top: [
        { icon: 'fab fa-laravel', label: 'Laravel' },
        { icon: 'fab fa-php', label: 'PHP' },
        { icon: 'fas fa-database', label: 'MySQL' },
        { icon: 'fab fa-aws', label: 'AWS' },
        { icon: 'fab fa-docker', label: 'Docker' },
    ],
    bottom: [
        { icon: 'fab fa-vuejs', label: 'Vue.js' },
        { icon: 'fab fa-js', label: 'JavaScript' },
        { icon: 'fab fa-git-alt', label: 'Git' },
        { icon: 'fas fa-server', label: 'Nginx' },
        { icon: 'fab fa-linux', label: 'Linux' },
    ],
};

const marqueeSetTwo = {
    top: [
        { icon: 'fab fa-laravel', label: 'Laravel' },
        { icon: 'fab fa-php', label: 'PHP' },
        { icon: 'fas fa-database', label: 'MySQL' },
        { icon: 'fab fa-aws', label: 'AWS' },
        { icon: 'fab fa-docker', label: 'Docker' },
        { icon: 'fab fa-vuejs', label: 'Vue.js' },
    ],
    bottom: [
        { icon: 'fab fa-js', label: 'JavaScript' },
        { icon: 'fab fa-git-alt', label: 'Git' },
        { icon: 'fas fa-server', label: 'Nginx' },
        { icon: 'fab fa-linux', label: 'Linux' },
        { icon: 'fab fa-html5', label: 'HTML5' },
        { icon: 'fab fa-css3-alt', label: 'CSS3' },
    ],
};

export default function Home({
    navLinks, socialLinks, siteSettings,
    skills,
    projects,
    timelineItems,
    testimonials,
    heroSettings,
    aboutSettings,
    skillsHeaderSettings,
    projectsHeaderSettings,
    contactSettings,
    testimonialsHeaderSettings,
}) {

    return (
        <MainLayout {...{navLinks, socialLinks, siteSettings, skills}}>

            <Hero settings={heroSettings} />

            <LogoMarquee
                className="logo-running-section"
                topIcons={marqueeSetOne.top}
                bottomIcons={marqueeSetOne.bottom}
                repeat={10}
            />

            <About settings={aboutSettings} />
            <Skills skills={skills} settings={skillsHeaderSettings} />
            <EducationExperience items={timelineItems} />
            <Projects projects={projects} settings={projectsHeaderSettings} />
            <Testimonials testimonials={testimonials} settings={testimonialsHeaderSettings} />

            <LogoMarquee
                className="logo-running-section-2"
                topIcons={marqueeSetTwo.top}
                bottomIcons={marqueeSetTwo.bottom}
                repeat={4}
                duplicate
            />

            <Contact socialLinks={socialLinks} settings={contactSettings} />
        </MainLayout>
    );
}
