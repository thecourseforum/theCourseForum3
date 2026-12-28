/** Extra fixtures for the recency integration tests. Run after scripts/seed.ts. */
import postgres from "postgres";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl || new URL(databaseUrl).pathname !== "/tcf_test") {
    throw new Error(
        "Recency fixtures may only be loaded into the tcf_test database.",
    );
}

const client = postgres(databaseUrl);

try {
    await client.begin(async (tx) => {
        const [department] = await tx`
            SELECT id FROM department WHERE name = 'Computer Science'
        `;
        const [cs2100] = await tx`
            SELECT id FROM course WHERE combined_mnemonic_number = 'CS 2100'
        `;
        const [spring2023] = await tx`
            SELECT id FROM semester WHERE number = 1231
        `;
        const [fall2025] = await tx`
            SELECT id FROM semester WHERE number = 1258
        `;
        if (!department || !cs2100 || !spring2023 || !fall2025) {
            throw new Error(
                "Run the base seed before loading recency fixtures.",
            );
        }

        const [fall2019] = await tx`
            INSERT INTO semester (year, season, number)
            VALUES (2019, 'Fall', 1198)
            RETURNING id
        `;
        const [pag] = await tx`
            INSERT INTO subdepartment (name, description, mnemonic, department_id)
            VALUES ('Pagination Fixture', 'Recency and pagination test courses', 'PAG', ${department.id})
            RETURNING id
        `;
        const [historical] = await tx`
            INSERT INTO instructor (first_name, last_name, full_name, email, hidden)
            VALUES ('Historical', 'Instructor', 'Historical Instructor', 'historical.fixture@example.edu', false)
            RETURNING id
        `;
        const [pagination] = await tx`
            INSERT INTO instructor (first_name, last_name, full_name, email, hidden)
            VALUES ('Pagination', 'Instructor', 'Pagination Instructor', 'pagination.fixture@example.edu', false)
            RETURNING id
        `;

        async function addSection(
            courseId: number,
            instructorId: number,
            semesterId: number,
            sisNumber: number,
        ) {
            const [section] = await tx`
                INSERT INTO section (
                    sis_section_number, topic, units, section_type, course_id,
                    semester_id, section_times, cost, units_min, units_max
                ) VALUES (
                    ${sisNumber}, '', '3', 'Lecture', ${courseId},
                    ${semesterId}, '', '', 3, 3
                ) RETURNING id
            `;
            await tx`
                INSERT INTO section_instructor (section_id, instructor_id)
                VALUES (${section.id}, ${instructorId})
            `;
        }

        async function addPagCourse(
            title: string,
            number: number,
            semesterId: number,
            instructorId: number,
            sisNumber: number,
        ) {
            const [course] = await tx`
                INSERT INTO course (
                    title, description, number, semester_last_taught_id,
                    subdepartment_id, combined_mnemonic_number
                ) VALUES (
                    ${title}, ${`PAG ${number}: ${title}`}, ${number},
                    ${semesterId}, ${pag.id}, ${`PAG ${number}`}
                ) RETURNING id
            `;
            await addSection(course.id, instructorId, semesterId, sisNumber);
        }

        // This instructor taught CS 2100 only in 2019, outside the five-year window.
        await addSection(cs2100.id, historical.id, fall2019.id, 10005);

        // Twenty 2023 courses fill page 1; the current course sorts onto page 2.
        for (let index = 0; index < 20; index++) {
            await addPagCourse(
                `Pagination Course ${index + 1}`,
                1100 + index,
                spring2023.id,
                pagination.id,
                90000 + index,
            );
        }
        await addPagCourse(
            "Current Pagination Course",
            9999,
            fall2025.id,
            pagination.id,
            99999,
        );
        await addPagCourse(
            "Historical Pagination Course",
            9000,
            fall2019.id,
            historical.id,
            90099,
        );
    });
    console.log("[test-db] Recency fixtures loaded.");
} finally {
    await client.end();
}
