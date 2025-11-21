// ==========================
// User Authentication
// ==========================

// CREATE ACCOUNT
function createAccount() {
    let name = document.getElementById("newName").value;
    let pass = document.getElementById("newPassword").value;

    if (name === "" || pass === "") {
        document.getElementById("create-msg").innerText = "Please fill all fields";
        return;
    }

    let userID = "USER-" + Math.floor(Math.random() * 999999);

    localStorage.setItem("userName", name);
    localStorage.setItem("userPassword", pass);
    localStorage.setItem("userID", userID);

    document.getElementById("create-msg").innerText =
        "Account created! Your ID: " + userID;

    setTimeout(() => {
        window.location.href = "home.html";
    }, 1500);
}

// LOGIN
function login() {
    let name = document.getElementById("loginName").value;
    let pass = document.getElementById("loginPassword").value;

    if (name === localStorage.getItem("userName") &&
        pass === localStorage.getItem("userPassword")) {

        window.location.href = "home.html";
    } else {
        document.getElementById("login-msg").innerText = "Incorrect details";
    }
}

// LOGOUT
function logout() {
    localStorage.clear();
    window.location.href = "login.html";
}

// ==========================
// Navigation
// ==========================

// Show login/create boxes
function showCreate() {
    document.getElementById("create-box").style.display = "block";
    document.getElementById("login-box").style.display = "none";
}
function showLogin() {
    document.getElementById("create-box").style.display = "none";
    document.getElementById("login-box").style.display = "block";
}

// Universal back button
function goBack() {
    if (window.history.length > 1) {
        window.history.back();
    } else {
        window.location.href = 'index.html';
    }
}

// ==========================
// Bus Loading & Booking
// ==========================

// Load buses into page
function loadBuses() {
    const list = document.getElementById("bus-list");
    list.innerHTML = "";

    let localBuses = JSON.parse(localStorage.getItem("buses")) || [];

    fetch("buses.json")
        .then(res => res.json())
        .then(jsonData => {
            let buses = [...jsonData, ...localBuses]; // merge JSON + localStorage
            buses.forEach(bus => {
                list.innerHTML += `
                    <div class="bus-card">
                        <h2>${bus.name}</h2>
                        <p><strong>Route:</strong> ${bus.route}</p>
                        <p><strong>Price:</strong> ${bus.price}</p>
                        <p><strong>Owner:</strong> ${bus.owner}</p>

                        <button class="book-btn" onclick="book('${bus.name}')">
                            Book Now
                        </button>
                    </div>
                `;
            });
        })
        .catch(err => console.error("Failed to load buses.json", err));
}

// Book a bus
function book(busName) {
    const defaultContact = "0537574757"; // fallback number
    let userName = localStorage.getItem("userName");

    if (!userName) {
        alert("Please log in to book a bus.");
        window.location.href = "login.html";
        return;
    }

    let localBuses = JSON.parse(localStorage.getItem("buses")) || [];

    fetch("buses.json")
        .then(res => res.json())
        .then(jsonData => {
            let buses = [...jsonData, ...localBuses];
            let bus = buses.find(b => b.name === busName);
            if (!bus) {
                alert("Bus not found!");
                return;
            }

            // Ask user to Call or SMS
            let choice = confirm(`Do you want to CALL the owner of ${busName}? OK = Call, Cancel = SMS`);
            if (choice) {
                window.location.href = `tel:${bus.contact || defaultContact}`;
            } else {
                let msg = `Hello, I want to book the bus: ${busName}`;
                window.location.href = `sms:${bus.contact || defaultContact}?body=${encodeURIComponent(msg)}`;
            }

            // Save booking with user info
            let bookings = JSON.parse(localStorage.getItem("bookings")) || [];
            bookings.push({
                busName,
                owner: bus.owner,
                user: userName,
                date: new Date().toLocaleString()
            });
            localStorage.setItem("bookings", JSON.stringify(bookings));

            alert(`Booking recorded. Notification sent to owner: ${bus.owner}`);
        })
        .catch(err => console.error("Failed to fetch buses.json", err));
}

// ==========================
// Owner Notifications
// ==========================

function showOwnerNotifications() {
    let notifDiv = document.getElementById("owner-notifications");
    if (!notifDiv) return;

    let ownerName = localStorage.getItem("userName") || "";
    let bookings = JSON.parse(localStorage.getItem("bookings")) || [];
    let ownerBookings = bookings.filter(b => b.owner === ownerName);

    ownerBookings.forEach(b => {
        let p = document.createElement("p");
        p.innerText = `New booking for ${b.busName} by ${b.user} on ${b.date}`;
        notifDiv.appendChild(p);
    });

    // Remove shown notifications
    localStorage.setItem("bookings", JSON.stringify(bookings.filter(b => b.owner !== ownerName)));
}

// ==========================
// PWA Service Worker
// ==========================
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("service-worker.js")
        .then(() => console.log("Service Worker Registered"))
        .catch(err => console.log("SW registration failed:", err));
}

// Call functions on page load
document.addEventListener('DOMContentLoaded', () => {
    loadBuses();
    showOwnerNotifications();
});
const btn = document.createElement("button");
btn.innerText = "Book Now";
btn.classList.add("book-btn");
btn.addEventListener("click", () => book(bus.name));
card.appendChild(btn);


// LOAD BUSES
function loadBuses() {
    const list = document.getElementById("bus-list");
    list.innerHTML = "";

    // Load buses from localStorage
    let localBuses = JSON.parse(localStorage.getItem("buses")) || [];

    // Fetch buses from JSON file
    fetch("buses.json")
        .then(res => res.json())
        .then(jsonData => {
            let buses = [...jsonData, ...localBuses]; // merge JSON + localStorage

            buses.forEach(bus => {
                const card = document.createElement("div");
                card.classList.add("bus-card");

                // Bus details
                card.innerHTML = `
                    <h2>${bus.name}</h2>
                    <p><strong>Route:</strong> ${bus.route}</p>
                    <p><strong>Price:</strong> ${bus.price || ''} ${bus.currency || ''}</p>
                    <p><strong>Owner:</strong> ${bus.owner}</p>
                `;

                // Create Book button dynamically
                const btn = document.createElement("button");
                btn.innerText = "Book Now";
                btn.classList.add("book-btn");
                btn.addEventListener("click", () => book(bus.name));
                card.appendChild(btn);

                list.appendChild(card);
            });
        })
        .catch(err => console.error("Failed to load buses.json", err));
}

// BOOKING FUNCTION
function book(busName) {
    const defaultContact = "0537574757";

    // Merge localStorage + JSON buses
    let buses = JSON.parse(localStorage.getItem("buses")) || [];
    fetch("buses.json")
        .then(res => res.json())
        .then(jsonData => {
            buses = [...jsonData, ...buses];
            let bus = buses.find(b => b.name === busName);
            if (!bus) {
                alert("Bus not found!");
                return;
            }

            // Ask user to CALL or SMS
            let choice = confirm(`Do you want to CALL the owner of ${busName}? OK = Call, Cancel = SMS`);
            if (choice) {
                window.location.href = `tel:${bus.contact || defaultContact}`;
            } else {
                let msg = `Hello, I want to book the bus: ${busName}`;
                window.location.href = `sms:${bus.contact || defaultContact}?body=${encodeURIComponent(msg)}`;
            }

            // Save booking for notifications
            let bookings = JSON.parse(localStorage.getItem("bookings")) || [];
            bookings.push({
                busName,
                owner: bus.owner,
                user: localStorage.getItem("userName") || "Guest",
                date: new Date().toLocaleString(),
                route: bus.route,
                price: bus.price,
                currency: bus.currency
            });
            localStorage.setItem("bookings", JSON.stringify(bookings));

            alert(`Booking recorded. Notification sent to owner: ${bus.owner}`);
        })
        .catch(err => console.error("Failed to fetch buses.json", err));
}

