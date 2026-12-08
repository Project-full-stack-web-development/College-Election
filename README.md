# CampusVote – College Election App (React + Node.js + MongoDB)

https://www.figma.com/design/7wg0wKvUw2EtuNnDuAlvyv/Untitled?node-id=0-1&t=EnNKsUEFMJZlNccZ-0

Student voting app with face verification.

    College-Election/
      backend/            Node.js + Express + MongoDB (the API and the database logic)
      campusvote-react/   React front end (Vite)

## 1. Set up MongoDB (pick one)

**A. MongoDB Atlas (cloud, no install)**
1. Create a free cluster at https://www.mongodb.com/atlas (M0).
2. Database Access: create a user (letters and numbers only in the password).
3. Network Access: add 0.0.0.0/0.
4. Connect > Drivers > copy the connection string.

**B. MongoDB on your computer**
Install MongoDB Community Server (keep "Install as a Service" ticked). Nothing else to configure.

## 2. Start the backend
    cd backend
    npm install
Create a file named `.env` (copy `.env.example`) and set at least:

    MONGO_URI=your connection string        (skip this line for local MongoDB)
    JWT_SECRET=any-long-random-text
    FACE_DEMO_MODE=false

Then:

    npm run dev

You should see "Connected to MongoDB" and "CampusVote API running at http://localhost:3000".
The first start fills the database with demo users and elections.

## 3. Start the front end (second terminal)
    cd campusvote-react
    npm install
    npm run dev
Open http://localhost:5173

## Logins (password for all: `password`)
- Student: S1001, S1002, S1003, S1004
- Admin: admin01 (Admin tab)

## What is stored in MongoDB
- users         students and admin (passwords hashed with bcrypt, face data)
- elections     title, position, dates, open/closed, candidates with vote counts
- ballots       WHO voted in WHICH election, never their choice (keeps votes anonymous)
- faceattempts  every face check (feeds the admin dashboard numbers)

## Rules the server enforces
A vote needs: a signed-in student, an open election, a passed face check in the last 5 minutes,
and no earlier vote in that election (a database index blocks double voting).
Admin routes reject students.

## Face recognition
- The browser (face-api.js) turns the camera picture into 128 numbers. Only those numbers are sent.
- First scan: the server saves them as the student's registered face.
- Later scans: the server measures the distance to the saved face. Close enough = match.
- Needs internet the first time (the browser downloads the face models, a few MB) and camera permission.
- `FACE_DEMO_MODE=true` in backend/.env accepts every scan. Use it if the camera or models give you trouble.
- Limit to know about: the first scan registers whoever is in front of the camera. A real system
  would register faces when the student's identity is checked (for example by an admin).

## One server for everything (optional)
    cd campusvote-react
    npm run build
    cd ../backend
    npm start
Open http://localhost:3000. The backend now serves the React app too.

## Push to GitHub
Commit and push the whole College-Election folder. `.gitignore` keeps node_modules and .env out.
Never commit your .env file (it contains your database password).
