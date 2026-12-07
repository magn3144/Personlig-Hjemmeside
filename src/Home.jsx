import portrait from '../images/Self_Portrait.jpg';

const timeline = [
    { title: "High school (01/08/2016 - 29/06/2019):",
      body: "I went to H.C. Ørsted gymnasium in Lyngby" },
    { title: "Gap year (30/06/2019 - 30/08/2020):",
      body: "I went to a danish folk high school (højskole). Here I learned game design and made a full game over the period of a month with my group. After this I worked in “Fest og Farver” selling custumes." },
    { title: "C. ARTIFICIAL INTELLIGENCE AND DATA - DTU (31/08/2020 - 19/01/2024):",
      body: "During my bachelors degree I learned about statistics, machine learning, algorithms, databases and many other interesting topics. I went on exchange to korea on my 5th semester. There I took courses in NLP, Korean, Algorithms and Problem Solving. I spoke English during the entire stay." },
    { title: "MSC. HUMAN CENTERED ARTIFICIAL INTELLIGENCE (01/02/2024 - NOW):",
      body: "Im currently enrolled in a masters degree in Human Centered Artificial Intelligence. So far I have learned about computer vision, high-performance computing, bayesian machine learning and much more." },
];

export default function Home() {
    return (
        <main className="home-main">
            <section className="home-about" aria-labelledby="about-heading">
                <div className="home-frame home-about-inner">
                    <div className="home-about-copy">
                        <h2 className="home-label" id="about-heading">About Me</h2>
                        <p className="home-tagline">DTU student with a passion for programming</p>
                        <p className="home-bio">I'm a 25 year old DTU student on the 4th semester of my masters in Human-Centered Artificial Intelligence at DTU. I expect to graduate in October 2026.</p>
                    </div>
                    <figure className="home-portrait">
                        <img src={portrait} alt="Self Portrait" />
                    </figure>
                </div>
            </section>
            <section className="home-frame home-history" aria-labelledby="timeline-heading">
                <h2 id="timeline-heading">My timeline</h2>
                <ol className="home-timeline" role="list">
                    {timeline.map(({ title, body }) => (
                        <li key={title}>
                            <h3>{title}</h3>
                            <p>{body}</p>
                        </li>
                    ))}
                </ol>
            </section>
        </main>
    );
}
