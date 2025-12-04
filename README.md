## PayAssured – Invoice Recovery Case Tracker

Mini internal CRM to track clients, unpaid invoices, and recovery progress, built for the PayAssured full‑stack internship assignment.

### Tech Stack

- **Frontend**: React 18 + TypeScript + Vite (Node.js)
- **Backend**: Python FastAPI + SQLAlchemy
- **Database**: PostgreSQL

Project structure:

- `frontend` – React SPA (case list, case detail, case create)
- `backend` – FastAPI app with REST APIs
- `db` – SQL schema

### 1. Database Setup (PostgreSQL)

- **Create database & user** (example):

```sql
CREATE DATABASE payassured_db;
CREATE USER payassured WITH ENCRYPTED PASSWORD 'payassured';
GRANT ALL PRIVILEGES ON DATABASE payassured_db TO payassured;
```

- **Run schema**:

```bash
psql -U payassured -d payassured_db -f db/schema.sql
```

You can customise DB name/user/password, but then also update `DATABASE_URL`.

### 2. Backend Setup (FastAPI)

From the project root:

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # on Windows
pip install -r requirements.txt
```

Create a `.env` file in `backend` (or set environment variables) with:

```bash
DATABASE_URL=postgresql://payassured:payassured@localhost:5432/payassured_db
```

Run the API:

```bash
uvicorn main:app --reload --port 8000
```

The app will:

- Auto‑create tables if they don’t exist (mirrors `db/schema.sql`)
- Expose the required endpoints:
  - **Client APIs**
    - `POST /clients`
    - `GET /clients`
  - **Case APIs**
    - `POST /cases`
    - `GET /cases`
    - `GET /cases/{id}`
    - `PATCH /cases/{id}`

FastAPI docs will be available at `http://localhost:8000/docs`.

### 3. Creating Clients (required before creating cases)

The **Create Case** page needs at least one client in the database. Create a few clients first:

- **Using FastAPI docs UI**
  - Open `http://localhost:8000/docs` in your browser.
  - Expand **POST /clients**.
  - Click **Try it out** and use a body such as:

    ```json
    {
      "client_name": "ABC Traders",
      "company_name": "ABC Traders Pvt Ltd",
      "city": "Mumbai",
      "contact_person": "Rahul Mehta",
      "phone": "9876543210",
      "email": "rahul.mehta+abc@example.com"
    }
    ```

  - Click **Execute** and confirm you get a `201` response.
  - Repeat to add more clients with different emails.

- **Using curl (optional alternative)**

  ```bash
  curl -X POST "http://localhost:8000/clients" ^
    -H "Content-Type: application/json" ^
    -d "{\"client_name\":\"ABC Traders\",\"company_name\":\"ABC Traders Pvt Ltd\",\"city\":\"Mumbai\",\"contact_person\":\"Rahul Mehta\",\"phone\":\"9876543210\",\"email\":\"rahul.mehta+abc@example.com\"}"
  ```

After this, refresh the **Create Case** page (`/cases/new`) and the **Client** dropdown will be populated.

### 4. Frontend Setup (React + Vite)

From the project root:

```bash
cd frontend
npm install
npm run dev
```

This runs the frontend dev server at `http://localhost:5173`.

The frontend is configured to call the backend at `http://localhost:8000` (see `src/api.ts`). If you change backend port or host, update `API_BASE_URL` there.

### 5. Functional Overview

- **Client Management**
  - Backend supports:
    - `POST /clients` with fields:
      - `client_name`, `company_name`, `city`, `contact_person`, `phone`, `email`
    - `GET /clients` (used by the UI when creating a case)
  - Email is unique; duplicate email gives 400.

- **Invoice Recovery Case Management**
  - **Required fields** implemented:
    - `client_id` (FK to clients)
    - `invoice_number`
    - `invoice_amount`
    - `invoice_date`
    - `due_date`
    - `status` in {`New`, `In Follow-up`, `Partially Paid`, `Closed`}
    - `last_follow_up_notes`
  - **Endpoints**:
    - `POST /cases` – create case (validates `client_id` and `status`)
    - `GET /cases` – list all cases with:
      - joined `client_name`
      - optional `status` filter (`?status=New` etc.)
      - optional due‑date sort (`?sort_due_date=asc` or `desc`)
    - `GET /cases/{id}` – single case detail (includes `client_name`)
    - `PATCH /cases/{id}` – update `status` and/or `last_follow_up_notes`

### 6. Frontend Screens

- **Case List Page** (`/cases`)
  - Table with:
    - Client Name
    - Invoice Number
    - Invoice Amount
    - Due Date
    - Status (colour‑coded pill)
  - Filter by **Status** (dropdown)
  - Sort by **Due Date** (ascending/descending)
  - Link to **Case Detail**.

- **Case Create Page** (`/cases/new`)
  - Form:
    - Client (dropdown from `/clients`)
    - Invoice Number
    - Invoice Amount
    - Invoice Date
    - Due Date
    - Status
    - Last Follow‑up Notes
  - Basic validation and error banners
  - On success, redirects to the new **Case Detail** page.

- **Case Detail Page** (`/cases/:id`)
  - Shows all case fields in two columns:
    - Invoice details (client, invoice number, amount, invoice/due dates)
    - Recovery progress (editable form)
  - Allows updating:
    - `Status`
    - `Last Follow‑up Notes`

The UI is a single‑page app with a modern, card‑based layout and responsive styling.

### 7. Screenshots

Add 3–5 screenshots into a `screenshots` folder at the project root:

- **Case List Page**
- **Case Detail Page**
- **Case Create Page**

For example:

<img width="1920" height="1080" alt="Screenshot 2025-12-04 175133" src="https://github.com/user-attachments/assets/bb5c75c2-6b4e-4a43-9337-e729297857c5" />

<img width="1920" height="1080" alt="Screenshot 2025-12-04 175255" src="https://github.com/user-attachments/assets/9fbf2748-8cb0-4a1b-98de-e6913d6d9730" />


<img width="1920" height="1080" alt="Screenshot 2025-12-04 175409" src="https://github.com/user-attachments/assets/add79b9c-470b-4818-a23b-887e9ab124e1" />



These can then be referenced in your GitHub repository / submission.


