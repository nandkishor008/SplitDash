# SplitDash — Shared expenses, minus the awkward bit

SplitDash helps friends, roommates and families track shared expenses, choose how to split each bill, and see who should settle up.

---

## Run locally

The frontend and API are developed locally. No AWS or Vercel deployment is needed to run the project.

1. Install Node.js and make sure MongoDB is available.
2. In `backend/.env`, set the values your local backend needs:

   ```env
   MONGO_URI=mongodb://127.0.0.1:27017
   MONGO_DB_NAME=splitdash_local
   JWT_SECRET=replace-with-a-local-secret
   PORT=5000
   GOOGLE_CLIENT_ID=your-google-oauth-client-id
   EMAIL_USER=your-mail-account
   EMAIL_PASS=your-mail-app-password
   ```

3. In `frontend/.env`, set the local API address and matching Google client ID:

   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_GOOGLE_CLIENT_ID=your-google-oauth-client-id
   ```

   For local Google sign-in, use the same OAuth web client ID in both files and add `http://localhost:3000` under **Authorized JavaScript origins** for that client in Google Cloud Console. New email sign-ups also need working `EMAIL_USER` and `EMAIL_PASS` settings so the backend can send verification codes.

4. Start the API in one terminal:

   ```sh
   cd backend
   npm install
   npm run dev
   ```

5. Start the web app in another terminal:

   ```sh
   cd frontend
   npm install
   npm start
   ```

The web app opens at `http://localhost:3000`. Keep secrets in local `.env` files; do not commit them. For the frontend production bundle, run `npm run build` from `frontend`.

The sign-in token is used to scope friends and groups to the logged-in owner. Anyone with a group link can view its expenses and balances. Links are view-only by default; the owner can explicitly enable adding expenses. Shared guests cannot delete records or change group settings. Treat invite links like keys: anyone they are forwarded to gets the same access.

## Try it without an account

Open `http://localhost:3000/demo` to explore a sample group before logging in. Add expenses by form or chat, try browser voice input, view the category spending chart, filter or export the ledger, and record a settlement; all changes stay in the current page and are discarded when you leave. The demo uses sample data only and doesn't connect to the app's backend or database.

## Features

### Core features

- **Interactive no-login demo** — explore expenses, splits, balances, and settlements before creating an account.
- **Trip snapshot and quick navigation** — the demo and signed-in dashboards keep active-group spending totals and jumps to chat, category chart, balances, and expense history in view.
- **Account-owned groups** — sign in to create friends and groups; each account can manage only its own data.
- **Groups management**
  - Create groups for trips, events, or shared households.
  - See member count per group and switch between groups from the sidebar.
  - Share links start view-only; the owner can explicitly allow guests to add expenses.
  - Guests cannot delete expenses, record settlements, or change group settings.
- **Friends management**
  - Add friends with a name and manage them in the left sidebar.
  - Quickly reuse the same friends in multiple groups.
- **Shared expenses**
  - Add expenses with description, total amount, payer, split type, and participants.
  - Use the dashboard trip assistant to describe an expense by text or browser voice input; review and confirm before it is saved.
  - See a visual spending breakdown by expense category.
  - Categorize expenses and search or filter the group ledger.
  - Export the visible expense list as CSV.
  - Supports multiple split types:
    - **Equal** – total is divided equally between all selected participants.
    - **Exact** – you manually enter the exact amount each participant should pay.
    - **Percent** – you specify a percentage share for each participant; all shares must sum to 100%.

### Balances and dues

- **Per-user balances**
  - For each group, show how much each member **owes** and **is owed**.
  - Display amounts per user in a table similar to Splitwise.
- **Simplified dues**
  - Show a list of pairwise debts where A owes B some amount.
  - This gives a minimal set of “who should pay whom” transactions so the group can settle up easily.
- **Settle functionality (optional/if implemented)**
  - Allow marking dues as settled and update balances accordingly.

### UI / UX

- Warm, editorial visual style with a responsive dashboard, motion, and mobile navigation.
- Conversational trip expense entry with optional browser speech recognition and a category spending chart.
- An illustrated How It Works guide instead of product screenshots.
- Shared group links can be view-only or editable.
- Group balances, expense categories, search, filters and CSV export.

---

## Tech Stack

### Frontend

- **React** (Create React App)
- **React Hooks** (`useState`, `useEffect`) for state and side effects
- **Axios** for HTTP requests to the backend
- **Icons**: `react-icons` (e.g., `FaWallet` for the logo icon)
- **CSS**:
  - Custom layout and design using a single main stylesheet.
  - CSS variables (`:root`) for theme tokens.
  - Custom scrollbars (`::-webkit-scrollbar`) for scrollable sections.

### Backend

- **Node.js** and **Express**
  - RESTful API for friends, groups, expenses, and balances.
- **Database** (likely MongoDB in a typical MERN stack)
  - Stores users/owner, friends, groups, and expense documents.
- **Business logic**
  - Endpoints to:
    - Create and fetch friends (`/friends`).
    - Create and fetch groups (`/groups`).
    - Create expenses with different split types.
    - Calculate resulting balances and simplified dues.

*(Adjust the database and exact endpoints section below to match your implementation.)*

---



## Key Frontend Components

### `Sidebar.jsx`

- Displays:
  - App logo and name (**SplitDash**).
  - Friends list with **Add friend** button and modal.
  - Groups list with **New group** button and group selection.
- Manages:
  - `friends` and `groups` state.
  - Fetching friends and groups from backend on mount.
  - Emitting `onGroupSelected` and `onFriendsLoaded` callbacks to the parent.
- Uses a `scroll-section` CSS class on the Friends and Groups list containers to show a thin dark scrollbar when the content overflows.

### `ExpenseModal.jsx` (or similar)

- Modal used to create a **New expense** inside a group.
- Inputs:
  - Description
  - Total amount
  - Payer (select from group members)
  - Split type: Equal / Exact / Percent
  - Participants (chips for each group member)
- Behavior:
  - **Equal split**: total / number of participants is computed on the backend (or frontend before sending).
  - **Exact split**:
    - User enters each participant’s amount.
    - Validation ensures that the sum of exact amounts equals the total.
  - **Percent split**:
    - User enters percentage for each participant.
    - Validation ensures that the total percentage is 100%.
- On submit:
  - Sends a POST request via `axiosClient` to the backend with the expense payload.
  - On success, closes the modal and triggers a reload of balances.

### `BalancesCard.jsx` (or similar)

- Shows **Balances & dues**.
- Contains:
  - “Per user” table – `User`, `Owes`, `Owed`.
  - “Simplified dues” table – `From`, `To`, `Amount`.
- Uses `.scroll-section` for vertical scrolling inside tables.

---

## Key Backend Endpoints (example)

Adjust these to match your actual routes.

### Friends

- `GET /friends?ownerId=:ownerId`
  - Returns all friends for the owner.
- `POST /friends`
  - Body: `{ ownerId, name }`
  - Creates a new friend.

### Groups

- `GET /groups?ownerId=:ownerId`
  - Returns all groups for the owner.
- `POST /groups`
  - Body: `{ ownerId, name, memberIds }`
  - Creates a group with selected members.

### Expenses

- `POST /groups/:groupId/expenses`
  - Body example for **Equal**:
    ```
    {
      "description": "Dinner",
      "totalAmount": 1200,
      "paidBy": "userIdOfPayer",
      "splitType": "EQUAL",
      "participants": ["u1", "u2", "u3"]
    }
    ```
  - Body example for **Exact**:
    ```
    {
      "description": "Dinner",
      "totalAmount": 1200,
      "paidBy": "userIdOfPayer",
      "splitType": "EXACT",
      "shares": [
        { "userId": "u1", "amount": 500 },
        { "userId": "u2", "amount": 400 },
        { "userId": "u3", "amount": 300 }
      ]
    }
    ```
  - Body example for **Percent**:
    ```
    {
      "description": "Dinner",
      "totalAmount": 1200,
      "paidBy": "userIdOfPayer",
      "splitType": "PERCENT",
      "shares": [
        { "userId": "u1", "percent": 50 },
        { "userId": "u2", "percent": 30 },
        { "userId": "u3", "percent": 20 }
      ]
    }
    ```

- The backend:
  - Validates that for `EXACT`, sum of amounts equals `totalAmount`.
  - Validates that for `PERCENT`, sum of percents is 100.
  - Computes who owes how much to whom and updates balances collection or returns the computed balances.

---


## Deployment

The current Vercel URLs are:

- Frontend: <https://split-dash-gqnf.vercel.app/>
- Backend API: <https://split-dash.vercel.app/api>

The frontend production build uses the API URL in `frontend/.env.production`. The backend allows requests from the frontend origin in `backend/src/server.js`.

Configure these environment variables in the Vercel project settings; do not commit their values:

- **Backend:** `MONGO_URI` (a MongoDB deployment reachable from Vercel, such as MongoDB Atlas), `MONGO_DB_NAME` (`splitwise_clone` to use the existing application database), `JWT_SECRET`, and `GOOGLE_CLIENT_ID`.
- **Frontend:** `REACT_APP_GOOGLE_CLIENT_ID`, set to the same web client ID as the backend.
- **Backend, for email signup:** `EMAIL_USER` and `EMAIL_PASS`.

The current backend deployment returns a MongoDB connection timeout until `MONGO_URI` is set to a reachable database in Vercel. A local MongoDB address such as `127.0.0.1` cannot be used by the hosted backend. Add `https://split-dash-gqnf.vercel.app` to the Google OAuth client's **Authorized JavaScript origins** as well as any local development origins. After changing Vercel environment variables, redeploy the relevant project.



