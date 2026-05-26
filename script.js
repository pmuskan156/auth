// ---------- PASSWORD HASH FUNCTION ----------
async function hashPassword(password) {
  const encoder = new TextEncoder();

  const data = encoder.encode(password);

  const hashBuffer = await crypto.subtle.digest(
    "SHA-256",
    data
  );

  const hashArray = Array.from(
    new Uint8Array(hashBuffer)
  );

  return hashArray
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

// ---------- GET USERS ----------
function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

// ---------- SAVE USERS ----------
function saveUsers(users) {
  localStorage.setItem(
    "users",
    JSON.stringify(users)
  );
}

// ---------- SIGNUP ----------
const signupForm =
  document.getElementById("signupForm");

if (signupForm) {
  signupForm.addEventListener(
    "submit",
    async function (e) {
      e.preventDefault();

      const name =
        document.getElementById("name").value;

      const email =
        document.getElementById("email").value;

      const password =
        document.getElementById("password").value;

      // INPUT VALIDATION
      if (password.length < 6) {
        alert(
          "Password must be at least 6 characters"
        );
        return;
      }

      const users = getUsers();

      // CHECK EXISTING USER
      const existingUser = users.find(
        user => user.email === email
      );

      if (existingUser) {
        alert("User already exists");
        return;
      }

      // HASH PASSWORD
      const hashedPassword =
        await hashPassword(password);

      // CREATE USER
      const newUser = {
        id: crypto.randomUUID(),
        name,
        email,
        password: hashedPassword,
      };

      users.push(newUser);

      saveUsers(users);

      alert("Signup Successful");

      window.location.href = "login.html";
    }
  );
}

// ---------- LOGIN ----------
const loginForm =
  document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener(
    "submit",
    async function (e) {
      e.preventDefault();

      const email =
        document.getElementById("loginEmail").value;

      const password =
        document.getElementById("loginPassword").value;

      const users = getUsers();

      const user = users.find(
        user => user.email === email
      );

      if (!user) {
        alert("User not found");
        return;
      }

      // HASH ENTERED PASSWORD
      const hashedPassword =
        await hashPassword(password);

      // PASSWORD CHECK
      if (user.password !== hashedPassword) {
        alert("Invalid Password");
        return;
      }

      // SESSION TOKEN
      const sessionToken =
        crypto.randomUUID();

      // SESSION EXPIRY (1 HOUR)
      const expiry =
        Date.now() + 60 * 60 * 1000;

      sessionStorage.setItem(
        "sessionToken",
        sessionToken
      );

      sessionStorage.setItem(
        "expiry",
        expiry
      );

      sessionStorage.setItem(
        "loggedInUser",
        JSON.stringify(user)
      );

      window.location.href =
        "index.html";
    }
  );
}

// ---------- DASHBOARD ----------
const welcomeText =
  document.getElementById("welcomeText");

if (welcomeText) {
  const token =
    sessionStorage.getItem(
      "sessionToken"
    );

  const expiry =
    sessionStorage.getItem("expiry");

  // CHECK SESSION
  if (!token || Date.now() > expiry) {
    logout();
    return;
  }

  const user = JSON.parse(
    sessionStorage.getItem(
      "loggedInUser"
    )
  );

  if (!user) {
    logout();
    return;
  }

  welcomeText.innerText =
    `Welcome ${user.name}`;
}

// ---------- LOGOUT ----------
function logout() {
  sessionStorage.clear();

  window.location.href =
    "login.html";
}