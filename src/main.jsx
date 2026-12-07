import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Home from './Home.jsx';
import Projects from './Projects.jsx';
import Courses from './Courses.jsx';
import homeCover from '../images/Background_Image_HOME_edited.jpg';
import projectsCover from '../images/Hive Mind With Skybox.png';
import coursesCover from '../images/DTUBygning101.jpg';
import githubIcon from '../images/github.png';
import unityIcon from '../images/unity.png';
import linkedinIcon from '../images/linkedin.png';
import '../global.css';
import '../style_projects.css';
import '../style_courses_grades.css';
import './responsive.css';
import './homepage.css';

const pages = {
    home: {
        label: 'Home', url: './index.html', image: homeCover, Component: Home,
        title: 'Welcome to my portfolio.',
        welcome: 'I do machine learning, data-science, programming and game development',
    },
    projects: {
        label: 'Projects', url: './projects.html', image: projectsCover, Component: Projects,
        welcome: 'I have made machine learning, game development and various other programming projects',
    },
    courses: {
        label: 'Courses', url: './courses_grades.html', image: coursesCover, Component: Courses,
        welcome: 'A complete list of the courses i have taken at dtu',
    },
};

function Header({ page }) {
    const [expanded, setExpanded] = useState(false);
    const menuButton = useRef(null);
    const navigation = useRef(null);

    useEffect(() => {
        if (!expanded) return;
        navigation.current.querySelector('a').focus();
        function handleEscape(event) {
            if (event.key === 'Escape') {
                event.preventDefault();
                setExpanded(false);
                menuButton.current.focus();
            } else if (event.key === 'Tab') {
                const controls = [...navigation.current.querySelectorAll('a'), menuButton.current];
                const index = controls.indexOf(document.activeElement);
                event.preventDefault();
                controls[(index + (event.shiftKey ? -1 : 1) + controls.length) % controls.length].focus();
            }
        }
        const mobile = window.matchMedia('(max-width: 640px)');
        function handleResize(event) {
            if (!event.matches) setExpanded(false);
        }
        window.addEventListener('keydown', handleEscape);
        mobile.addEventListener('change', handleResize);
        return () => {
            window.removeEventListener('keydown', handleEscape);
            mobile.removeEventListener('change', handleResize);
        };
    }, [expanded]);

    return (
        <header className={`portfolio-header page-${page}${expanded ? ' menu-open' : ''}`}>
            <h1 className="name-displayer">Magnus E. Bennett</h1>
            <nav id="site-navigation" ref={navigation} aria-label="Main" className={expanded ? 'navigation-bar active' : 'navigation-bar'} onClick={(event) => {
                if (event.target === event.currentTarget) {
                    setExpanded(false);
                    menuButton.current.focus();
                }
            }}>
                <ul className="link-container">
                    {Object.entries(pages).map(([id, { url, label }]) => (
                        <li key={id}><a href={url} aria-current={page === id ? 'page' : undefined}>
                            {page === id ? <u>{label}</u> : label}
                        </a></li>
                    ))}
                </ul>
            </nav>
            <button type="button" ref={menuButton} className="burger-menu"
                aria-label={expanded ? 'Close menu' : 'Open menu'} aria-expanded={expanded}
                aria-controls="site-navigation" onClick={() => setExpanded(!expanded)}>
                <span className="burger-menu-line" />
                <span className="burger-menu-line" />
                <span className="burger-menu-line" />
            </button>
            <figure className="background-container">
                {pages[page].title ? (
                    <div className="welcome-displayer">
                        <h2>{pages[page].title}</h2>
                        <p>{pages[page].welcome}</p>
                    </div>
                ) : <p className="welcome-displayer">{pages[page].welcome}</p>}
                <img className="cover-displayer" src={pages[page].image} alt="" fetchPriority="high" />
            </figure>
        </header>
    );
}

const socialLinks = [
    ['GitHub', 'https://github.com/magn3144', githubIcon],
    ['Unity', 'https://play.unity.com/u/Magn3144', unityIcon],
    ['LinkedIn', 'https://www.linkedin.com/in/magn3144/', linkedinIcon],
];

function Footer() {
    return <footer><ul>{socialLinks.map(([label, url, image]) => (
        <li key={label}><a href={url} target="_blank" rel="noopener noreferrer" className="icon">
            <img src={image} alt={label} />
        </a></li>
    ))}</ul></footer>;
}

const root = document.getElementById('root');
const page = root.dataset.page;
const { Component } = pages[page];
createRoot(root).render(<><Header page={page} /><Component /><Footer /></>);
