
# Patient Management System

A web app for managing patient records, built with FastAPI and plain HTML, CSS and JavaScript. Records are stored in a JSON file.

## Features

- Dashboard with patient counts by BMI range
- Patient list with search, filters, sorting and pagination
- Add, view, edit and delete patient records
- Automatic BMI calculation and verdict
- Form validation, with loading, empty and error states
- Layout for desktop and mobile

## Tech stack

- **Backend:** Python, FastAPI, Pydantic v2, Uvicorn
- **Frontend:** HTML, CSS, JavaScript (no framework)
- **Storage:** `patients.json`

## Project structure

```
your-project/
├── main.py
├── patients.json
├── README.md
└── static/
    ├── index.html
    ├── styles.css
    ├── api.js
    ├── app.js
    └── preview-data.js
```

## Getting started

You need Python 3.10 or newer.

1. Install the dependencies:
   ```
   pip install fastapi uvicorn
   ```
2. Check that `main.py` ends with these lines:
   ```python
   from fastapi.staticfiles import StaticFiles
   app.mount("/app", StaticFiles(directory="static", html=True), name="static")
   ```
3. From the project folder, start the server:
   ```
   uvicorn main:app --reload
   ```
4. Open the app at http://127.0.0.1:8000/app/

To try the interface with sample data, open http://127.0.0.1:8000/app/?preview. Changes made there are not saved.

Interactive API documentation is at http://127.0.0.1:8000/docs

## API endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | API welcome message |
| GET | `/about` | API description |
| GET | `/view` | All patients |
| GET | `/patient/{patient_id}` | One patient |
| GET | `/sort?sort_by=bmi&order=asc` | Sort by `height`, `weight` or `bmi` |
| POST | `/create` | Add a patient |
| PUT | `/edit/{patient_id}` | Update a patient |
| DELETE | `/delete/{patient_id}` | Delete a patient |

## Patient fields

| Field | Type | Rules |
|---|---|---|
| `id` | string | Required, for example `P001` |
| `name` | string | Required |
| `city` | string | Required |
| `age` | integer | 1 to 119 |
| `gender` | string | `male`, `female` or `others` |
| `height` | number | Metres, above 0 |
| `weight` | number | Kilograms, above 0 |
| `bmi` | number | Calculated |
| `verdict` | string | Calculated |

## Known limitations

- No login or access control, so do not use it with real patient data.
- A BMI of 25 to 29.9 is labelled `Normal` instead of `Overweight`.
- Editing a patient cannot change gender to `others`.
- The `/create` route is defined twice in `main.py`.
- A JSON file is not safe for many users writing at the same time.
