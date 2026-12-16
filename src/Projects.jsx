import { Fragment, useEffect, useRef, useState } from 'react';
import projectCsv from '../ProjectsHTML.csv?raw';
import thesisSearch from '../images/thesis-search.svg';

const imageUrls = import.meta.glob('../images/*.{jpg,png,PNG,ico}', {
    eager: true, import: 'default', query: '?url',
});
const image = (name) => imageUrls[`../images/${name}`];
const categories = [['ML / Data', 'ML / Data'], ['unity', 'Unity'], ['web-development', 'Web Development']];

const thesis = {
    id: 'master-thesis',
    name: 'Master’s Thesis: LLM Theorem Proving in Lean',
    category: 'ML / Data',
    date: 'DTU Compute · November 2026',
    cover: thesisSearch,
    description: 'Co-evolutionary Synthetic Data Generation for Formal Mathematics<br><br>' +
        'I built a GPU-based self-play system that trains a language model to prove theorems in Lean. ' +
        'The system generates synthetic conjectures for training and uses AlphaProof-style AND–OR tree search to find proofs.<br><br>' +
        'I compared self-play with expert iteration and parallel sampling on 384 held-out theorems. ' +
        'The experiments established that the combined system was feasible, but did not show a reliable advantage over expert iteration on held-out problems.',
    links: [
        { label: 'Self-play training code', url: 'https://github.com/magn3144/alpha-STP' },
        { label: 'Tree-search prover code', url: 'https://github.com/magn3144/delta-proof' },
    ],
};

const csvProjects = projectCsv.trimEnd().split(/\r?\n/).slice(1).filter(Boolean).map((row) => {
    const [name, category, date, description, file, icon, link] = row.split(';');
    return { name, category, date, description, file, icon, link: link?.trim() };
});

const projects = [thesis, ...csvProjects];

function ProjectCard({ project, onOpen }) {
    const { name, date, description, file, cover, id } = project;
    const excerpt = description.replaceAll('<br>', ' ');
    return (
        <button id={id} type="button" className="project-item" onClick={(event) => onOpen(project, event.currentTarget)} aria-label={name}>
            <span className="project-image-container">
                <span className="project-item-title">{name}</span>
                <img src={cover ?? image(file)} alt="" loading="lazy" />
            </span>
            <span className="project-text-container" aria-hidden="true">
                <strong>{name}</strong>
                <span className="date-text">{date}</span>
                <span>{excerpt.length > 100 ? excerpt.slice(0, 100) + '...' : excerpt}</span>
            </span>
        </button>
    );
}

function ProjectDialog({ project, onClose }) {
    const dialog = useRef(null);
    const closeButton = useRef(null);
    useEffect(() => {
        if (project) {
            dialog.current.showModal();
            dialog.current.scrollTop = 0;
            closeButton.current.focus();
            document.body.classList.add('project-dialog-open');
        }
        return () => document.body.classList.remove('project-dialog-open');
    }, [project]);

    if (!project) return null;
    function close() {
        dialog.current.close();
        onClose();
    }
    function closeOnBackdrop(event) {
        if (event.target !== event.currentTarget) return;
        const bounds = dialog.current.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) close();
    }
    return (
        <dialog ref={dialog} className="popup-content project-dialog" aria-labelledby="project-title"
            onCancel={(event) => { event.preventDefault(); close(); }}
            onClick={closeOnBackdrop}>
            <button ref={closeButton} type="button" className="dialog-close"
                aria-label="Close project" onClick={close}>×</button>
            <div className="project-dialog-image">
                <img src={project.cover ?? image(project.file)} alt="" className="popup-image" />
                <h2 className="centered-on-image" id="project-title">{project.name}</h2>
            </div>
            <div id="popup-text">
                <span className="date-text">{project.date}</span>
                {project.link && project.link !== '#' ? (
                    <a href={project.link} target="_blank" rel="noopener noreferrer" className="icon popup-icon">
                        <img src={image(project.icon + '.png')} alt="Open project link" />
                    </a>
                ) : project.icon && <span className="icon popup-icon"><img src={image(project.icon + '.png')} alt="" /></span>}
                {project.description.split('<br>').map((line, i) => <Fragment key={i}>{i > 0 && <br />}{line}</Fragment>)}
                {project.links && (
                    <ul className="project-source-links" aria-label="Thesis source code">
                        {project.links.map(({ label, url }) => <li key={url}><a href={url}>{label}</a></li>)}
                    </ul>
                )}
            </div>
        </dialog>
    );
}

export default function Projects() {
    const [project, setProject] = useState(null);
    const trigger = useRef(null);
    useEffect(() => {
        if (window.location.hash === '#master-thesis') {
            const thesisCard = document.getElementById('master-thesis');
            thesisCard?.focus({ preventScroll: true });
            thesisCard?.scrollIntoView({ block: 'start' });
        }
    }, []);

    function openProject(item, button) {
        trigger.current = button;
        setProject(item);
    }
    function closeProject() {
        setProject(null);
        trigger.current?.focus({ preventScroll: true });
    }
    return (
        <main>
            <section id="projects-introduction">
                <p><span className="bold">Welcome to the project catalogue</span><br />
                    Here you can get an insight into the relevant programming projects i have made in the last five years.
                </p>
            </section>
            <section>
                {categories.map(([category, label]) => (
                    <Fragment key={category}>
                        <hr /><h2 className="project-category-header">{label}</h2><hr />
                        <div className="projects-grid-container">
                            {projects.filter((item) => item.category === category).map((item) => (
                                <ProjectCard key={item.name} project={item} onOpen={openProject} />
                            ))}
                        </div>
                    </Fragment>
                ))}
            </section>
            {project && <ProjectDialog project={project} onClose={closeProject} />}
        </main>
    );
}
