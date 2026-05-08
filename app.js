import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  addDoc,
  collection,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const authCard = document.getElementById("auth-card");
const appCard = document.getElementById("app-card");
const authStatus = document.getElementById("auth-status");
const requestStatus = document.getElementById("request-status");
const timezoneStatus = document.getElementById("timezone-status");
const userEmail = document.getElementById("user-email");
const timezoneSelect = document.getElementById("timezone-select");

const localTimeEl = document.getElementById("local-time");
const localDateEl = document.getElementById("local-date");
const estTimeEl = document.getElementById("est-time");
const estDateEl = document.getElementById("est-date");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

function formatTime(date, timeZone) {
  const options = {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone,
  };
  const formatter = new Intl.DateTimeFormat("en-US", options);
  return formatter.format(date);
}

function formatDate(date, timeZone) {
  const options = {
    weekday: "long",
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone,
  };
  return new Intl.DateTimeFormat("en-US", options).format(date);
}

function updateClocks() {
  const now = new Date();

  localTimeEl.textContent = formatTime(now);
  localDateEl.textContent = formatDate(now);

  estTimeEl.textContent = formatTime(now, "America/New_York");
  estDateEl.textContent = formatDate(now, "America/New_York");
}

setInterval(updateClocks, 1000);
updateClocks();

async function saveUserPreference(uid, timezone) {
  await setDoc(
    doc(db, "users", uid),
    {
      timezone,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

async function loadUserPreference(uid) {
  const snapshot = await getDoc(doc(db, "users", uid));
  if (snapshot.exists()) {
    const data = snapshot.data();
    if (data.timezone) {
      timezoneSelect.value = data.timezone;
    }
  }
}

document.getElementById("sign-in").addEventListener("click", async () => {
  authStatus.textContent = "Signing in...";
  try {
    await signInWithEmailAndPassword(auth, emailInput.value, passwordInput.value);
    authStatus.textContent = "Signed in.";
  } catch (error) {
    authStatus.textContent = error.message;
  }
});

document.getElementById("sign-up").addEventListener("click", async () => {
  authStatus.textContent = "Creating account...";
  try {
    await createUserWithEmailAndPassword(
      auth,
      emailInput.value,
      passwordInput.value
    );
    authStatus.textContent = "Account created.";
  } catch (error) {
    authStatus.textContent = error.message;
  }
});

document.getElementById("sign-out").addEventListener("click", async () => {
  await signOut(auth);
});

timezoneSelect.addEventListener("change", async (event) => {
  timezoneStatus.textContent = "Saving preference...";
  const user = auth.currentUser;
  if (!user) {
    timezoneStatus.textContent = "Please sign in first.";
    return;
  }
  try {
    await saveUserPreference(user.uid, event.target.value);
    timezoneStatus.textContent = "Preference saved.";
  } catch (error) {
    timezoneStatus.textContent = error.message;
  }
});

document.getElementById("request-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  requestStatus.textContent = "Sending request...";
  const user = auth.currentUser;
  if (!user) {
    requestStatus.textContent = "Please sign in first.";
    return;
  }

  const clothCount = Number(document.getElementById("cloth-count").value);
  const message = document.getElementById("admin-message").value.trim();

  if (!clothCount || !message) {
    requestStatus.textContent = "Add cloth count and message.";
    return;
  }

  try {
    await addDoc(collection(db, "admin_requests"), {
      uid: user.uid,
      email: user.email,
      clothCount,
      message,
      status: "submitted",
      createdAt: serverTimestamp(),
    });

    requestStatus.textContent = "Request sent to admin.";
    event.target.reset();
  } catch (error) {
    requestStatus.textContent = error.message;
  }
});

onAuthStateChanged(auth, async (user) => {
  if (user) {
    authCard.classList.add("hidden");
    appCard.classList.remove("hidden");
    userEmail.textContent = user.email;
    await loadUserPreference(user.uid);
  } else {
    authCard.classList.remove("hidden");
    appCard.classList.add("hidden");
    userEmail.textContent = "";
  }
});
