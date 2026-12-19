import { Fragment, useEffect, useRef, useState } from 'react';
import projectCsv from '../ProjectsHTML.csv?raw';
import thesisCoverTree from '../images/thesis-cover-tree.webp';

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
    cover: thesisCoverTree,
    coverAlt: 'Proof search tree from the thesis cover, with the successful path highlighted in red',
    thesisTitle: 'Co-evolutionary Synthetic Data Generation for Formal Mathematics',
    excerpt: 'Training a language model to prove theorems and generate new problems in Lean.',
    sections: [
        {
            title: "Summary",
            paragraphs: [
                "I built a system that trains a language model to prove mathematical theorems in Lean, a language that can check each proof for correctness. Because verified proofs are scarce, I tested whether the system could learn more efficiently by inventing new theorems to practise on. In the longest experiment, it proved slightly more distinct theorems from the dataset than a system that trained without inventing new problems.",
            ],
        },
        {
            title: "How it works",
            paragraphs: [
                "I implemented an AlphaProof-style search. The model suggests proof steps, and Lean checks each step and returns the goals that remain. The search tries alternative steps and must solve every subgoal created by a chosen step. This is what makes it an AND–OR tree: any valid route can work, but all subgoals on that route must be proved.",
                "I combined that search with the Self-play LLM Theorem Provers (STP) training loop. A model proposes conjectures (statements that might be true) suited to the prover’s current ability. Lean checks the proofs the solver finds, and the resulting examples are used for training. I built the pipeline to batch inference across GPUs and run independent Lean searches concurrently on CPU cores.",
            ],
        },
        {
            title: "What the experiments showed",
            paragraphs: [
                "I compared self-play with two baselines: parallel sampling, which keeps the model fixed and makes more attempts, and expert iteration, which trains on successful proofs without generating conjectures. I tracked how many distinct theorems from the dataset each method had proved for a given total number of attempts.",
                "The combined system outperformed parallel sampling on that measure and edged ahead of expert iteration in the longest tree-search run. In a separate experiment with a language-model solver, the share of generated conjectures that passed the training filters rose from 2% to over 3.5% across ten rounds. The results show that self-play can work with tree search; they do not establish that it generalizes better to unseen theorems.",
            ],
        },
    ],
    links: [
        { label: 'Self-play training code', url: 'https://github.com/magn3144/alpha-STP' },
        { label: 'Tree-search prover code', url: 'https://github.com/magn3144/delta-proof' },
    ],
};

const csvProjects = projectCsv.trimEnd().split(/\r?\n/).slice(1).filter(Boolean).map((row) => {
    const [name, category, date, description, file, icon, link] = row.split(';');
    const url = link?.trim();
    const links = url && url !== '#' ? [
        { label: icon === 'github' ? 'View on GitHub' : 'Play on Unity', url },
    ] : [];
    return { name, category, date, description, file, links };
});

const projects = [thesis, ...csvProjects];

function ProjectCard({ project, onOpen }) {
    const { name, date, description, file, cover, id } = project;
    const excerpt = project.excerpt ?? description.replaceAll('<br>', ' ');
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
            <div className={project.coverAlt ? "project-dialog-image thesis-dialog-image" : "project-dialog-image"}>
                <img src={project.cover ?? image(project.file)} alt={project.coverAlt ?? ""} className="popup-image" />
                {!project.coverAlt && <h2 className="centered-on-image" id="project-title">{project.name}</h2>}
            </div>
            <div id="popup-text">
                {project.coverAlt && <h2 className="thesis-dialog-title" id="project-title">{project.name}</h2>}
                <span className="date-text">{project.date}</span>
                <div className="project-description">
                    {project.sections && <p className="thesis-formal-title">{project.thesisTitle}</p>}
                    {project.sections ? project.sections.map(({ title, paragraphs }) => (
                        <section key={title} className="project-description-section">
                            <h3>{title}</h3>
                            {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                        </section>
                    )) : project.description.split('<br><br>').map((paragraph, i) => (
                        <p key={i}>
                            {paragraph.split('<br>').map((line, j) => (
                                <Fragment key={j}>{j > 0 && <br />}{line}</Fragment>
                            ))}
                        </p>
                    ))}
                </div>
                {project.links.length > 0 && (
                    <ul className="project-source-links" role="list" aria-label="Project links">
                        {project.links.map(({ label, url }) => (
                            <li key={url}>
                                <a href={url} target="_blank" rel="noopener noreferrer">
                                    <img src={image(url.startsWith('https://github.com/') ? 'github.png' : 'unity.png')} alt="" />
                                    {label}
                                </a>
                            </li>
                        ))}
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
