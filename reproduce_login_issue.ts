

export { };

async function runTest() {
    const unique = Math.floor(Math.random() * 100000);
    const user = {
        username: `user_${unique}`,
        password: "password123",
        name: "Test User",
        role: "student"
    };

    console.log(`1. Registering user: ${user.username}`);
    let res = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
    });
    console.log(`Register Status: ${res.status}`);

    if (!res.ok) {
        console.error("Register failed:", await res.text());
        return;
    }

    // Get session cookie from register
    let cookie = res.headers.get("set-cookie");
    console.log("Cookie from register:", cookie ? "Present" : "Missing");

    // Logout
    console.log("\n2. Logging out...");
    res = await fetch("http://localhost:5000/api/logout", {
        method: "POST",
        headers: { "Cookie": cookie || "" }
    });
    console.log(`Logout Status: ${res.status}`);

    // Login
    console.log("\n3. Logging in...");
    res = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: user.username, password: user.password }),
    });

    console.log(`Login Status: ${res.status}`);
    const text = await res.text();
    console.log(`Response: ${text}`);

    if (res.ok) {
        console.log("LOGIN SUCCESS!");
    } else {
        console.log("LOGIN FAILED!");
    }
}

runTest().catch(console.error);
