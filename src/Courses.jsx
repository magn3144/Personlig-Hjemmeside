import courseCsv from '../DTU_Grades.csv?raw';

// Match the existing site's visible course list; the source CSV is unchanged.
const courses = courseCsv.trim().split(/\r?\n/).slice(1).filter(Boolean).map((row) => {
    const [name, , ects, semester, id] = row.split(';');
    return { name, ects, semester, id: id?.trim() };
});

export default function Courses() {
    return (
        <main>
            <section id="course-list" aria-label="Courses">
                <div id="course-grid">
                    <div className="course-row">
                        <p className="course-item name">Course Name</p>
                        <p className="course-item ects">ECTS</p>
                        <p className="course-item semester">Semester</p>
                    </div>
                    {courses.map(({ name, ects, semester, id }, index) => {
                        const details = <>
                            <span className="course-item name">{name}</span>
                            <span className="course-item ects">{ects}</span>
                            <span className="course-item semester">{semester}</span>
                        </>;
                        return /^\d+$/.test(id ?? '') ? (
                            <a className="course-row" key={index} target="_blank" rel="noopener noreferrer"
                                href={`https://kurser.dtu.dk/course/${id}`}>{details}</a>
                        ) : <div className="course-row" key={index}>{details}</div>;
                    })}
                </div>
            </section>
        </main>
    );
}
