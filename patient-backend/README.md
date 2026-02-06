# Patient Management Backend

This is a simple Node.js/Express server that manages patient data using MongoDB.

## Prerequisites

**You MUST have MongoDB installed and running locally.**

### How to Install & Run MongoDB (macOS)

1.  **Check if installed:**
    ```bash
    mongod --version
    ```
2.  **Install via Homebrew (if missing):**
    ```bash
    brew tap mongodb/brew
    brew install mongodb-community@7.0
    ```
3.  **Start MongoDB:**
    ```bash
    brew services start mongodb/brew/mongodb-community
    # OR manually:
    mongod --config /usr/local/etc/mongod.conf --fork
    ```

## Usage

1.  **Start the Server:**
    ```bash
    npm start
    ```
    The server will run on `http://localhost:5000`.

2.  **API Endpoints:**
    - `GET /api/patients`: Fetch all patients
    - `POST /api/patients`: Create a patient
    - `DELETE /api/patients/:id`: Delete a patient
