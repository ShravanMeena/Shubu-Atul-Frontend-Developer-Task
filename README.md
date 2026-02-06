# Patient Management System

A full-stack application featuring a React-based frontend with a robust Data Table component and a Node.js/Express/MongoDB backend.

## 📂 Project Structure

- **`datatable-component/`**: Frontend application (React + Vite)
- **`patient-backend/`**: Backend API (Node.js + Express + MongoDB)

---

## 🚀 Quick Start Guide

Follow these instructions to set up and run the project locally.

### 1. Prerequisites

- **Node.js** (v18 or higher)
- **npm** (comes with Node.js)

### 2. Backend Setup (`patient-backend`)

1.  Navigate to the backend directory:
    ```bash
    cd patient-backend
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  **Configure Environment Variables**:
    Create a file named `.env` in the `patient-backend` directory and paste the following content:

    ```env
    PORT=5000
    MONGODB_URI=mongodb+srv://admin:admin@cluster0.qi1ikld.mongodb.net/patient-db?retryWrites=true&w=majority
    CORS_ORIGIN=http://localhost:5173
    ```

4.  Start the backend server:
    ```bash
    node server.js
    ```
    *You should see: "Server running on port 5000" and "Connected to MongoDB Atlas"*

### 3. Frontend Setup (`datatable-component`)

1.  Open a new terminal and navigate to the frontend directory:
    ```bash
    cd datatable-component
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  **Configure Environment Variables**:
    Create a file named `.env` in the `datatable-component` directory and paste the following content:

    ```env
    VITE_API_BASE_URL=http://localhost:5000/api
    ```

4.  Start the frontend development server:
    ```bash
    npm run dev
    ```

5.  Open your browser and navigate to: [http://localhost:5173](http://localhost:5173)

---

## ✨ Key Features

- **Server-Side Pagination, Sorting, & Filtering**: Efficiently handles large datasets.
- **Custom Hook Architecture**: Logic is separated into reusable hooks (`usePatients`, `useDataTable`).
- **Production-Safe Logging**: Custom `Logger` utility to prevent console clutter in production.
- **Dark Mode Support**: Seamless theme switching with system preference detection.
- **Responsive Design**: Optimized for various screen sizes.
