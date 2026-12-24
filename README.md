# Sarthi

Import daily stock prices from a CSV file, pick the stocks you want to follow, and get a short brief on each one.

| Page | What it does |
| --- | --- |
| `/` | Upload a CSV and see what happened to every row |
| `/watchlist` | Search for stocks, add them and remove them |
| `/brief` | One card per watched stock: facts, coloured flags and one sentence |

**Built with:** Next.js and Tailwind (frontend), NestJS and TypeORM (backend), PostgreSQL (database).

## How to start the project

### With Docker (recommended)

You only need Docker. No `.env` file is required.

```bash
docker compose up --build
```

Then open http://localhost:3000. Ports 3000 and 4000 must be free.

The database starts empty, so:

1. Upload the CSV on the **Import** page.
2. Add stocks on the **Watchlist** page.
3. Open the **Brief** page.

To stop it, run `docker compose down`. Your data is kept. Add `-v` to delete the data too.

### Without Docker

You need Node.js 22.18 or newer and a PostgreSQL database.

**1. Backend**

Create `backend/.env`:

```bash
PORT=4000
POSTGRES_URL=postgres://USER:PASSWORD@localhost:5432/DATABASE
```

```bash
cd backend
npm install
npm run start:dev
```

The tables are created automatically.

**2. Frontend** (in a second terminal)

Create `frontend/.env`:

```bash
NEXT_PUBLIC_BACKEND_URL=http://localhost:4000/api
```

```bash
cd frontend
npm install
npm run dev
```

### Tests

```bash
cd backend
npm test
```

## CSV format

The file must be a `.csv` of up to 10 MB with these columns, in any order:

```csv
date,symbol,name,sector,open,high,low,close,volume
2026-10-09,ABC,Abc Ltd,IT,100.00,104.50,99.20,103.10,184200
```

## How bad rows are handled

One bad row does not stop the import. Good rows are saved, and every row is listed on the page with its line number, status and reason.

| Status | When |
| --- | --- |
| **Saved** | The row is valid and new |
| **Skipped** | The row is not valid |
| **Duplicate** | The same symbol and date appears again later in the file, or is already in the database |

A row is skipped when:

- a field is missing
- a price is not a number, or is zero or less
- the high is not the highest price, or the low is not the lowest price
- the volume is not a whole number
- the date is not in `YYYY-MM-DD` format, or does not exist (such as `2026-02-30`)
- the symbol, name or sector is too long

I skip bad rows instead of guessing the correct value, because a wrong price would lead to a wrong brief.

If a file repeats a symbol and date, the **last** row is used. If that symbol and date is already in the database, the **existing** row is kept.

## Key design decisions

- **Every row is reported.** Saved + duplicate + skipped always equals the total, so nothing disappears silently.
- **An import is all or nothing at the database level.** Valid rows are saved in one transaction. If saving fails partway, nothing is kept.
- **The database prevents duplicates.** A unique rule on symbol and date makes it safe to upload the same file twice.
- **Rows are inserted 1,000 at a time.** PostgreSQL limits the number of values in one query, so one very large insert would fail.
- **The brief is calculated when requested.** Facts and flags are not stored, so they always match the current prices.
- **The brief uses the latest date in the data, not today's date.** The page shows it as "Data as of ...". The API also accepts a date: `/api/brief?date=2026-12-17`.
- **"Previous 20 days" means trading days.** It counts the 20 rows before the brief date for that stock, so weekends and holidays do not matter.
- **The sentence comes from a template in code.** It only uses the calculated facts, so it cannot say anything the data does not support.
- **Flag levels use colour and text**, so they do not depend on colour alone.

## What I would improve with more time

- **Rows with too many columns.** An unquoted volume such as `1,200` is split at the comma and saved as `1`. These rows should be skipped.
- **Corrections.** Prices already in the database are never updated, so a corrected CSV cannot fix them. I would add an option to replace them.
- **Database migrations.** TypeORM currently updates the tables by itself (`synchronize: true`), which is not safe for production.
- **Login.** There is one shared watchlist. Each user should have their own.
- **Large files.** The whole file is read into memory. I would process it as a stream in the background and show progress.
- **More tests.** The backend has unit tests, but the full import-to-brief flow and the frontend have no automated tests.
- **A date picker on the brief page.** The API already supports it.

## Time spent

Roughly **16 hours**.
