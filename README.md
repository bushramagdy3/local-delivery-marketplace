# Local Delivery Marketplace

Local Delivery Marketplace connects customers with local restaurants and pharmacies. Customers can browse products and manage orders, partners can manage their businesses, riders can update deliveries, and admins can manage the marketplace.

The frontend uses React and Vite. The backend uses Node.js, Express, and SQL Server.

## Requirements

- Node.js 20.19+ or 22.12+, and npm
- SQL Server or SQL Server LocalDB
- Microsoft ODBC Driver 17 for SQL Server

## Database setup

Run these files in Visual Studio's SQL Server Object Explorer or SQL Server Management Studio:

1. Run `Database.sql` to create `LocalDeliveryMarketplace_Team_00`, its tables, and its database functions and procedures.
2. Run `seed_data.sql` once to add sample data. It requires empty tables.
3. Run `team_helpers.sql` once to add the function used by the admin zone comparison report.

For LocalDB, the instance is usually `(localdb)\MSSQLLocalDB`. If you use a different database name, update the database name in the SQL files and in `.env`.

The sample data includes a Super Admin account with username `mona.hassan` and password `Pass@001`.

## Configuration

Create a file named `.env` inside the `server` folder:

```dotenv
SQL_SERVER=(localdb)\MSSQLLocalDB
SQL_DATABASE=LocalDeliveryMarketplace_Team_00
SESSION_SECRET=your_session_secret
```

Replace `SQL_SERVER` and `SQL_DATABASE` with your SQL Server instance and database name. The current connection uses Windows Authentication, so it connects using the Windows account running the server. It does not use a SQL Server username and password.

The server loads `.env` from the current working directory, so start it from the `server` folder as shown below.

## Run the application

Install the dependencies from the project root:

```powershell
npm install
```

Start the backend:

```powershell
cd server
node app.js
```

In another terminal, start the frontend from the project root:

```powershell
npm run dev:client
```

Open <http://localhost:5173>. The frontend sends `/api` requests to the backend at `http://localhost:3000`.

## API documentation

With the backend running, open <http://localhost:3000/docs> to view the Swagger UI. The route descriptions and request formats are in `server/swagger.json`.

The API includes routes for authentication, customers, partners, riders, and admins. Log in to use protected routes; the server uses a session cookie to identify the user and check their role. Some admin actions require a Super Admin account.

Visit <http://localhost:3000/health> to check whether the server is running.

## Project layout

- `client/` — React frontend.
- `server/routes/` — API routes.
- `server/services/` — request checks and responses.
- `server/repositories/` — SQL queries.
- `server/middleware/` — authentication and role checks.
- `server/database/db.js` — SQL Server connection.
- `server/swagger.json` — Swagger API description.
- `Database.sql`, `seed_data.sql`, `team_helpers.sql` — database setup and sample data.
