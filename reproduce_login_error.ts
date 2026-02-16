
export { };

async function runTest() {
    console.log("Attempting login with WRONG password for default user 'teacher'...");
    const res = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "teacher", password: "wrong_password" }),
    });

    console.log(`Status: ${res.status}`);
    const text = await res.text();
    console.log(`Response: ${text}`);
}

runTest().catch(console.error);
