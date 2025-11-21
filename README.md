# Metro Management — Project Website

This is a minimal, professional frontend for the Metro Management DBMS project. It is a Node.js + Express app that connects to a MySQL database created from the provided SQL files.

What I implemented:
- A clean Express scaffold with EJS views.
- Passenger and Station CRUD pages (list, create, edit, delete).
- Database connection using mysql2/promise and parameterized queries.
- A cleaned SQL file `sql/metro_schema.sql` for creating schema and seed data.

Quick start (Windows PowerShell):

1. Copy `.env.example` to `.env` and set your DB credentials.

2. Install dependencies:

```powershell
npm install
```

3. Import the database using MySQL Workbench or the mysql CLI:

```powershell
mysql -u root -p < sql/metro_schema.sql
```

4. Start the app:

```powershell
npm run start
```

Then open http://localhost:3000

Notes and assumptions:
- I focused on building a professional, maintainable scaffold and implemented full CRUD for `Passenger` and `Station` as an example. The remaining entities (Route, Train, Ticket, Smartcard, Loco_Pilot, Consists_Of, Operates) are present in the SQL and can be wired similarly.
- I omitted triggers/procedures from the import file to make it easy to import with tools that don't handle DELIMITER blocks. If you want the triggers/functions back in, I can add them into `sql/metro_schema_full.sql` with proper DELIMITER syntax.
- The app uses environment variables — set them in `.env`.

Next steps I can do for you (pick any):
- Implement full CRUD pages for Route/Train/Ticket/Smartcard and the M:N assignment UIs.
- Re-add triggers/procedures into a full import SQL file.
- Add simple authentication and role-based access.
