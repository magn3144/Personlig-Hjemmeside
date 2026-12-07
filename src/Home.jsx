import portrait from "../images/Self_Portrait.jpg";

export default function Home() {
    return (
        <main>
            <section id="description-box">
                <div id="left-box">
                    <h3 id="about-me-header">About Me</h3>
                    <p id="about-me-description">DTU student with a passion for programming</p>
                </div>
                <div className="vertical-line"></div>
                <div id="right-box">
                    <p id="personal-description">
                        I'm a 25 year old DTU student on the 4th semester of my masters in Human-Centered Artificial Intelligence at DTU. I expect to graduate in October 2026.
                    </p>
                </div>
            </section>
            <section id="timeline-section">
                <img id="self-portrait" src={portrait} alt="Self Portrait" />
                <div id="timeline-container">
                    <h2>My timeline</h2>
                    <div className="timeline-grid">
                        <div>
                            <div className="circle"></div>
                        </div>
                        <p><span className="regular">High school (01/08/2016 - 29/06/2019):</span></p>
                        <div>
                            <div className="timeline-line"></div>
                        </div>
                        <p>I went to H.C. Ørsted gymnasium in Lyngby</p>

                        <div className="circle"></div>
                        <p><span className="regular">Gap year (30/06/2019 - 30/08/2020):</span></p>
                        <div>
                            <div className="timeline-line"></div>
                        </div>
                        <p>I went to a danish folk high school (højskole). Here I learned game design and made a full game over the period of a month with my group. After this I worked in “Fest og Farver” selling custumes.</p>

                        <div className="circle"></div>
                        <p><span className="regular">C. ARTIFICIAL INTELLIGENCE AND DATA - DTU (31/08/2020 - 19/01/2024):</span></p>
                        <div>
                            <div className="timeline-line"></div>
                        </div>
                        <p>During my bachelors degree I learned about statistics, machine learning, algorithms, databases and many other interesting topics. I went on exchange to korea on my 5th semester. There I took courses in NLP, Korean, Algorithms and Problem Solving. I spoke English during the entire stay.</p>

                        <div>
                            <div className="circle"></div>
                        </div>
                        <p><span className="regular">MSC. HUMAN CENTERED ARTIFICIAL INTELLIGENCE (01/02/2024 - NOW):</span></p>
                        <span aria-hidden="true" />
                        <p>Im currently enrolled in a masters degree in Human Centered Artificial Intelligence. So far I have learned about computer vision, high-performance computing, bayesian machine learning and much more.</p>
                    </div>
                </div>
            </section>
        </main>
    );
}
