
import { insertWeeklyTestSchema } from "./shared/schema";

async function runTest() {
    const unique = Math.floor(Math.random() * 100000);
    const user = { username: `teacher_${unique}`, password: "password123", name: "Test Teacher", role: "teacher" };

    let res = await fetch("http://localhost:5000/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(user) });
    if (!res.ok) { console.error("Register failed"); return; }
    res = await fetch("http://localhost:5000/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: user.username, password: user.password }) });
    const setCookie = res.headers.get("set-cookie");
    if (!setCookie) { console.error("Login failed: No cookie"); return; }
    const cookie = setCookie.split(';')[0];

    const payloadInvalidDate = {
        title: "Test Invalid Date",
        subject: "API Test Subject",
        description: "A simple API test",
        dueDate: "Invalid Date String", // Garbage
        resultsPublished: false,
        questions: [
            {
                question: "Q1",
                options: ["A", "B", "C", "D"],
                correctAnswer: "A"
            }
        ]
    };

    console.log("\n--- Payload with Invalid Date ---");
    res = await fetch("http://localhost:5000/api/tests", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Cookie": cookie },
        body: JSON.stringify(payloadInvalidDate)
    });

    console.log(`Status: ${res.status}`);
    let text = await res.text();
    console.log(`Response: ${text}`);
}

runTest().catch(console.error);
