// auth.js - Authentication, Database, and Betting Logic
document.addEventListener("DOMContentLoaded", function() {
    
    // 1. INITIALIZE DATABASE
    if (!localStorage.getItem("maddenUsers")) {
        localStorage.setItem("maddenUsers", JSON.stringify({}));
    }

    // 2. INJECT CSS
    const style = document.createElement('style');
    style.innerHTML = `
        #auth-container {
            position: absolute; top: 15px; right: 20px; z-index: 1000;
            display: flex; gap: 10px; align-items: center;
            font-family: 'Verdana', sans-serif; font-size: 11px;
        }
        .glass-pill {
            border-radius: 20px; padding: 5px 15px; cursor: pointer;
            box-shadow: 0 2px 5px rgba(0,0,0,0.1); display: flex;
            align-items: center; gap: 8px; font-weight: bold;
            transition: all 0.2s; position: relative; user-select: none;
        }
        .glass-pill:hover { transform: translateY(-1px); box-shadow: 0 4px 8px rgba(0,0,0,0.15); }
        .token-pill {
            background: linear-gradient(to bottom, #fff 0%, #fffdf0 50%, #fff8db 100%);
            border: 1px solid #d4af37; color: #8a6d3b;
        }
        .user-pill {
            background: linear-gradient(to bottom, #fff 0%, #e6e6e6 100%);
            border: 1px solid #aaa; color: #333;
        }
        #user-dropdown {
            display: none; position: absolute; top: 35px; right: 0; width: 160px;
            background: rgba(255, 255, 255, 0.98); border: 1px solid #999;
            border-radius: 5px; box-shadow: 0 5px 20px rgba(0,0,0,0.3);
            backdrop-filter: blur(5px); text-align: left; overflow: hidden; z-index: 2000;
        }
        .dd-item {
            display: block; padding: 8px 12px; color: #333; text-decoration: none;
            border-bottom: 1px solid #eee;
        }
        .dd-item:hover { background: #e6f7ff; color: #0055aa; }
    `;
    document.head.appendChild(style);

    renderAuthWidget();
});

// --- CORE FUNCTIONS ---

function renderAuthWidget() {
    const currentUser = localStorage.getItem("currentUser");
    const usersDB = JSON.parse(localStorage.getItem("maddenUsers"));
    
    const container = document.createElement("div");
    container.id = "auth-container";
    
    const old = document.getElementById("auth-container");
    if(old) old.remove();

    const coinIcon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="gold" stroke="#b8860b" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M12 8v8"></path><path d="M8 12h8"></path></svg>`;

    if (currentUser && usersDB[currentUser]) {
        const balance = usersDB[currentUser].tokens;
        
        // Bankruptcy Check
        let balanceDisplay = `${balance.toLocaleString()} MC`;
        if (balance < 50) {
            balanceDisplay = `
                <span style="color:red; animation: blink 1s infinite;">${balance} MC</span>
                <button onclick="claimBailout()" style="background:#28a745; color:white; border:none; border-radius:3px; font-size:9px; cursor:pointer; margin-left:5px;">
                    +500 (BAILOUT)
                </button>
            `;
        }

        // Admin Check
        let adminLink = "";
        if (currentUser === "Admin") {
            adminLink = `<a href="admin.html" class="dd-item" style="color:#d00; background:#fff0f0; font-weight:bold;">🛠️ Admin Panel</a>`;
        }

        container.innerHTML = `
            <style>@keyframes blink { 50% { opacity: 0.5; } }</style>
            <div class="glass-pill token-pill" title="Current Balance">
                ${coinIcon} <span id="display-tokens">${balanceDisplay}</span>
            </div>
            <div style="position:relative;">
                <div class="glass-pill user-pill" onclick="toggleMenu()">
                    <div style="width:8px; height:8px; background:#0f0; border-radius:50%;"></div>
                    <span>${currentUser}</span>
                    <span style="font-size:8px;">&#9660;</span>
                </div>
                <div id="user-dropdown">
                    ${adminLink}
                    <a href="leaderboard.html" class="dd-item">🏆 Leaderboard</a>
                    <a href="locator.html" class="dd-item">🌍 Locator App</a>
                    <a href="settings.html" class="dd-item">⚙️ Settings</a>
                    <a href="#" onclick="logout()" class="dd-item" style="color:red;">✖ Log Out</a>
                </div>
            </div>
        `;
    } else {
        container.innerHTML = `
            <a href="register.html" class="glass-pill user-pill" style="text-decoration:none;">
                👤 Log In / Sign Up
            </a>
        `;
    }

    const header = document.querySelector("header");
    if (header) header.appendChild(container);
}

function toggleMenu() {
    const dd = document.getElementById("user-dropdown");
    if (dd) dd.style.display = dd.style.display === "block" ? "none" : "block";
}

// --- LOGIN HANDLER (NEW) ---
function attemptLogin(username, password) {
    const db = JSON.parse(localStorage.getItem("maddenUsers")) || {};
    
    // Check if user exists
    if (db[username]) {
        // Success: Set User
        localStorage.setItem("currentUser", username);
        return true;
    } else {
        // Failure
        return false;
    }
}

// --- REGISTER HANDLER ---
function loginUser(username) {
    // This creates a new user
    let usersDB = JSON.parse(localStorage.getItem("maddenUsers")) || {};

    if (!usersDB[username]) {
        usersDB[username] = { 
            tokens: 500, 
            joined: new Date().toLocaleDateString(),
            history: [] 
        };
        localStorage.setItem("maddenUsers", JSON.stringify(usersDB));
    }

    localStorage.setItem("currentUser", username);
    window.location.href = "index.html";
}

function logout() {
    if(confirm("End Session?")) {
        localStorage.removeItem("currentUser");
        window.location.href = "index.html";
    }
}

function getUserBalance() {
    const user = localStorage.getItem("currentUser");
    const db = JSON.parse(localStorage.getItem("maddenUsers"));
    if (!user || !db[user]) return 0;
    return db[user].tokens;
}

function updateUserBalance(amount) {
    const user = localStorage.getItem("currentUser");
    let db = JSON.parse(localStorage.getItem("maddenUsers"));
    
    if (user && db[user]) {
        db[user].tokens += amount;
        localStorage.setItem("maddenUsers", JSON.stringify(db));
        
        const display = document.getElementById("display-tokens");
        if (display) {
            // Handle the bailout display logic if needed, or just text
            if(db[user].tokens < 50) {
                renderAuthWidget(); // Re-render to show button
            } else {
                display.innerText = db[user].tokens.toLocaleString() + " MC";
            }
        }
        return db[user].tokens;
    }
    return false;
}

function claimBailout() {
    if(confirm("Bank of Madden: \nYour funds are critically low. We are granting you a one-time stimulus check of 500 MC.\n\nAccept?")) {
        updateUserBalance(500);
        location.reload();
    }
}

// Helper for History
function logBetHistory(betName, odds, wager, profit, result) {
    const user = localStorage.getItem("currentUser");
    let db = JSON.parse(localStorage.getItem("maddenUsers"));
    if (user && db[user]) {
        if(!db[user].history) db[user].history = [];
        const entry = { date: new Date().toLocaleTimeString(), bet: betName, odds: odds, wager: wager, profit: profit, result: result };
        db[user].history.unshift(entry);
        if(db[user].history.length > 50) db[user].history.pop();
        localStorage.setItem("maddenUsers", JSON.stringify(db));
    }
}
function getBetHistory() {
    const user = localStorage.getItem("currentUser");
    const db = JSON.parse(localStorage.getItem("maddenUsers"));
    if (!user || !db[user] || !db[user].history) return [];
    return db[user].history;
}
