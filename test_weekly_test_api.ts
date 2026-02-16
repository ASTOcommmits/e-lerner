
import { insertWeeklyTestSchema } from "./shared/schema";

async function runTest() {
    const BASE_URL = "http://localhost:5000";
    const unique = Math.floor(Math.random() * 100000);
    const teacherUser = { username: `teacher_${unique}`, password: "password123", name: "Test Teacher", role: "teacher" };
    const studentUser = { username: `student_${unique}`, password: "password123", name: "Test Student", role: "student" };

    try {
        // 1. Register Teacher
        console.log("Registering Teacher...");
        let res = await fetch(`${BASE_URL}/api/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(teacherUser) });
        if (!res.ok) throw new Error(`Teacher register failed: ${res.status} ${await res.text()}`);

        // 2. Login Teacher
        console.log("Logging in Teacher...");
        res = await fetch(`${BASE_URL}/api/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: teacherUser.username, password: teacherUser.password }) });
        if (!res.ok) throw new Error(`Teacher login failed: ${res.status}`);
        const teacherCookie = res.headers.get("set-cookie")?.split(';')[0];
        if (!teacherCookie) throw new Error("No cookie received for teacher");

        // 3. Create Test
        console.log("Creating Weekly Test...");
        const testPayload = {
            title: `Weekly Test ${unique}`,
            subject: "Math",
            description: "Test description",
            dueDate: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
            resultsPublished: false,
            questions: [
                { question: "2+2?", options: ["3", "4", "5", "6"], correctAnswer: "4" },
                { question: "Capital of France?", options: ["London", "Berlin", "Paris", "Madrid"], correctAnswer: "Paris" }
            ]
        };

        res = await fetch(`${BASE_URL}/api/tests`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Cookie": teacherCookie },
            body: JSON.stringify(testPayload)
        });
        if (!res.ok) throw new Error(`Create test failed: ${res.status} ${await res.text()}`);
        const test = await res.json();
        console.log("Test created:", test.id);

        // 4. Register Student
        console.log("Registering Student...");
        res = await fetch(`${BASE_URL}/api/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(studentUser) });
        if (!res.ok) throw new Error(`Student register failed: ${res.status} ${await res.text()}`);

        // 5. Login Student
        console.log("Logging in Student...");
        res = await fetch(`${BASE_URL}/api/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: studentUser.username, password: studentUser.password }) });
        if (!res.ok) throw new Error(`Student login failed: ${res.status}`);
        const studentCookie = res.headers.get("set-cookie")?.split(';')[0];
        if (!studentCookie) throw new Error("No cookie received for student");

        // 6. Get Test (as Student)
        console.log("Fetching Test as Student...");
        res = await fetch(`${BASE_URL}/api/tests/${test.id}`, {
            headers: { "Cookie": studentCookie }
        });
        if (!res.ok) throw new Error(`Get test failed: ${res.status}`);
        const fetchedTest = await res.json();
        console.log("Test fetched successfully");

        // 7. Submit Test
        console.log("Submitting Test...");
        const answers = ["4", "Paris"];
        res = await fetch(`${BASE_URL}/api/tests/${test.id}/submit`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Cookie": studentCookie },
            body: JSON.stringify({ answers })
        });
        if (!res.ok) throw new Error(`Submit test failed: ${res.status} ${await res.text()}`);
        const submission = await res.json();
        console.log("Submission result:", submission);

        if (submission.score !== 2) throw new Error(`Expected score 2, got ${submission.score}`);

        console.log("✅ All tests passed!");

    } catch (error) {
        console.error("❌ Test failed:", error);
    }
}

runTest();
