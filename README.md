# Laundry Timezone Clock

A simple HTML/CSS/JavaScript app that shows local time and EST, supports Firebase email/password authentication, saves a user's timezone preference, and allows customers to send laundry requests to admins.

## Setup

1. Create a Firebase project.
2. Enable **Authentication → Email/Password**.
3. Create a **Cloud Firestore** database.
4. Replace the Firebase config values in `app.js`:

```
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};
```

## Firestore Collections

- `users/{uid}`: stores `timezone`, `updatedAt`.
- `admin_requests`: stores `uid`, `email`, `clothCount`, `message`, `status`, `createdAt`.

## Run

Open `index.html` with a local server (for example, VS Code Live Server).
