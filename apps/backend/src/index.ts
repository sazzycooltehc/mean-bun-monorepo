import express from 'express';
import mongoose from 'mongoose';
import type { Employee } from 'shared';
import cors from 'cors';

const app = express();
const port = process.env.PORT || 3000;
const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/meanbun';
// CORS Configuration for development
const corsOptions = {
  origin: ['http://localhost:4200', 'http://127.0.0.1:4200'], // Allow both localhost and IP access
  optionsSuccessStatus: 200, // Some legacy browsers (IE11, various SmartTVs) choke on 204
  credentials: true // Allow credentials (cookies, authorization headers, etc)
};

app.use(cors(corsOptions));
app.use(express.json());

// Connect to MongoDB
mongoose.connect(mongoUri)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

app.get('/', (req, res) => {
  res.send('MEAN stack backend running with Bun!');
});

const employeeSchema = new mongoose.Schema<Employee>({
  name: String,
  completed: { type: Boolean, default: false },
});

const employeeModel = mongoose.model<Employee>('Employee', employeeSchema);

app.get('/api/employees', async (req, res, next) => {
  try {
    const employees = await employeeModel.find();
    res.json(employees);
  }
  catch (err) {
    // Log the actual error that occurred during the find operation
    console.error("GET /api/employee Error:", err);
    next(err); // Pass it to the general error handler
  }
});

app.post('/api/employees', async (req, res) => {
  const newTodo = new employeeModel(req.body);
  await newTodo.save();
  res.status(201).json(newTodo);
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});

app.use((err:any, res:any) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal Server Error' });
});
