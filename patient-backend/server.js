require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// MongoDB Connection
const startServer = async () => {
  try {
    // Remote MongoDB (Atlas)
    const uri = process.env.MONGODB_URI;
    
    if (!uri) {
      throw new Error('MONGODB_URI is not defined in .env file');
    }
    
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB Atlas');

    // Seeding Logic (Optional: Run only if empty)
    await seedDatabase();
    
  } catch (err) {
    console.error('MongoDB Connection Error:', err);
  }
};

mongoose.connection.on('error', err => {
  console.error('MongoDB Runtime Error:', err);
});

// Schema
const patientSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  dateOfBirth: { type: Date, required: true },
  status: { 
    type: String, 
    enum: ['active', 'inactive', 'pending', 'discharged'],
    default: 'active'
  },
  department: { type: String, required: true },
  lastVisit: { type: Date, required: true }
});

const Patient = mongoose.model('Patient', patientSchema);

// Routes
app.get('/', (req, res) => {
  res.send('Patient Backend is Running! Access API at /api/patients');
});

// Get all patients (Paginated)
app.get('/api/patients', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    // Search Query Object
    const query = search ? {
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
        { status: { $regex: search, $options: 'i' } },
        { id: { $regex: search, $options: 'i' } }
      ]
    } : {};

    const total = await Patient.countDocuments(query);
    const patients = await Patient.find(query)
      .skip(skip)
      .limit(limit);

    res.json({
      data: patients,
      total,
      page,
      limit
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create new patient
app.post('/api/patients', async (req, res) => {
  try {
    const newPatient = new Patient(req.body);
    const savedPatient = await newPatient.save();
    res.status(201).json(savedPatient);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete patient
app.delete('/api/patients/:id', async (req, res) => {
  try {
    const result = await Patient.deleteOne({ id: req.params.id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    res.json({ message: 'Patient deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Seeding Logic
const seedDatabase = async () => {
  try {
    await Patient.deleteMany({});
    console.log('Cleared existing data.');

    console.log('Seeding database with 1000 realistic records...');
    
    const STATUSES = ['active', 'inactive', 'pending', 'discharged'];
    const DEPARTMENTS = ['Cardiology', 'Neurology', 'Pediatrics', 'Oncology', 'Orthopedics', 'Dermatology', 'General Surgery'];
    
    // Realistic Indian Names + Requested Key Names
    const FIRST_NAMES = [
      'Seema', 'Shravan', 'Shivam', 'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 
      'Ayan', 'Krishna', 'Ishaan', 'Shaurya', 'Atharva', 'Diya', 'Saanvi', 'Ananya', 'Aadhya', 'Pari',
      'Kiara', 'Myra', 'Riya', 'Anika', 'Angel', 'Rohan', 'Vikram', 'Neha', 'Priya', 'Rahul',
      'Amit', 'Sneha', 'Deepak', 'Anjali', 'Suresh', 'Pooja', 'Raj', 'Simran', 'Karan', 'Nishant',
      'Divya', 'Manish', 'Kavita', 'Sanjay', 'Meera', 'Varun', 'Swati', 'Tarun', 'Nidhi', 'Alok' 
    ];
    
    const LAST_NAMES = [
      'Sharma', 'Verma', 'Gupta', 'Singh', 'Patel', 'Kumar', 'Mehta', 'Jain', 'Reddy', 'Agarwal',
      'Mishra', 'Yadav', 'Das', 'Nair', 'Rao', 'Iyer', 'Chopra', 'Malhotra', 'Saxena', 'Bhatia'
    ];

    const generateRandomDate = (startStr, endStr) => {
      const start = new Date(startStr);
      const end = new Date(endStr);
      return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
    };

    const mockData = Array.from({ length: 1000 }, (_, i) => {
        // Ensure the requested names appear at least once at the start
        let firstName;
        if (i === 0) firstName = 'Seema';
        else if (i === 1) firstName = 'Shravan';
        else if (i === 2) firstName = 'Shivam';
        else firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];

        const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];

        return {
            id: `P-${1000 + i}`,
            name: `${firstName} ${lastName}`,
            dateOfBirth: generateRandomDate('1960-01-01', '2005-12-31'), // Realistic ages
            status: STATUSES[Math.floor(Math.random() * STATUSES.length)],
            department: DEPARTMENTS[Math.floor(Math.random() * DEPARTMENTS.length)],
            lastVisit: generateRandomDate('2023-01-01', '2024-02-01'), // Recent visits
        };
    });

    await Patient.insertMany(mockData);
    console.log('✅ Database seeded with 1000 Realistic Indian Patients!');
      
  } catch (err) {
    console.error('Seeding error:', err);
  }
};

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  startServer();
});
