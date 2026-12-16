import portrait from '../images/Self_Portrait.jpg';

const timeline = [
    { title: "High school (01/08/2016 - 29/06/2019):",
      body: "I went to H.C. Ørsted gymnasium in Lyngby" },
    { title: "Gap year (30/06/2019 - 30/08/2020):",
      body: "I went to a danish folk high school (højskole). Here I learned game design and made a full game over the period of a month with my group. After this I worked in “Fest og Farver” selling custumes." },
    { title: "C. ARTIFICIAL INTELLIGENCE AND DATA - DTU (31/08/2020 - 19/01/2024):",
      body: "During my bachelors degree I learned about statistics, machine learning, algorithms, databases and many other interesting topics. I went on exchange to korea on my 5th semester. There I took courses in NLP, Korean, Algorithms and Problem Solving. I spoke English during the entire stay." },
    { title: "MSc in Human-Centered Artificial Intelligence, DTU",
      body: "I submitted my master’s thesis in November 2026. I built a self-play system for training language models to prove mathematical theorems in Lean.",
      link: "./projects.html#master-thesis" },
];

export default function Home() {
    return (
        <main className="home-main">
            <section className="home-about" aria-labelledby="about-heading">
                <div className="home-frame home-about-inner">
                    <div className="home-about-copy">
                        <h2 className="home-label" id="about-heading">About Me</h2>
                        <p className="home-tagline">Software developer based in Copenhagen</p>
                        <p className="home-bio">At ZRM, I work directly with clients and build AI applications. I’m particularly interested in language models and reinforcement learning.</p>
                    </div>
                    <figure className="home-portrait">
                        <img src={portrait} alt="Self Portrait" />
                    </figure>
                </div>
            </section>
            <section className="home-frame home-history" aria-labelledby="timeline-heading">
                <h2 id="timeline-heading">My timeline</h2>
                <ol className="home-timeline" role="list">
                    {timeline.map(({ title, body, link }) => (
                        <li key={title}>
                            <h3>{title}</h3>
                            <p>{body}</p>
                            {link && <a className="home-thesis-link" href={link}>View my master’s thesis project</a>}
                        </li>
                    ))}
                </ol>
            </section>
        </main>
    );
}
