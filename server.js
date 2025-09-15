const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors()); 
app.use(express.json());

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'students.json');

async function readStudents() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeStudents(students) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(students, null, 2), 'utf8');
}


app.get('/api/students', async (req, res) => {
  try {
    const students = await readStudents();
    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to read students data' });
  }
});


app.post('/api/students', async (req, res) => {
  try {
    const { name, age, course, year, status } = req.body;

    if (!name || !course || !year ||
        name.toString().trim() === '' ||
        course.toString().trim() === '' ||
        year.toString().trim() === '') {
      return res.status(400).json({ error: 'name, course and year are required and cannot be blank' });
    }

    const ageNum = Number(age);
    if (!age || Number.isNaN(ageNum) || ageNum <= 0) {
      return res.status(400).json({ error: 'age is required and must be a number greater than 0' });
    }

    const students = await readStudents();
    const id = Date.now().toString(); 
    const student = {
      id,
      name: name.toString(),
      age: ageNum,
      course: course.toString(),
      year: year.toString(),
      status: status ? status.toString() : 'active',
      createdAt: new Date().toISOString()
    };

    students.push(student);
    await writeStudents(students);

    res.status(201).json(student);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add student' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
