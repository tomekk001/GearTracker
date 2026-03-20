import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';

const app = express();
app.use(cors());
app.use(express.json());

// Inicjalizacja bazy
const db = new Database('database.sqlite');

// Tworzenie tabel
db.exec(`
  CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT, email TEXT UNIQUE, phone TEXT, password TEXT, role TEXT);
  CREATE TABLE IF NOT EXISTS equipment (id INTEGER PRIMARY KEY, name TEXT, description TEXT, status TEXT);
  CREATE TABLE IF NOT EXISTS reservations (id INTEGER PRIMARY KEY, equipmentId INTEGER, studentName TEXT, studentPhone TEXT, startDate TEXT, endDate TEXT, status TEXT, reason TEXT);
`);

//SEEDING
const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;

if (userCount === 0) {
  console.log('🌱 Baza jest pusta. Rozpoczynam dodawanie przykładowych danych (Seeding)...');

  // Dodawanie użytkowników
  const insertUser = db.prepare('INSERT INTO users (id, name, email, phone, password, role) VALUES (?, ?, ?, ?, ?, ?)');
  insertUser.run(1, 'Jan Szef', 'admin@kolo.pl', '000-000-000', 'admin', 'ADMIN');
  insertUser.run(2, 'Anna Nowak', 'anna@kolo.pl', '888-999-000', 'student', 'STUDENT');

  // Dodawanie sprzętu
  const insertEq = db.prepare('INSERT INTO equipment (id, name, description, status) VALUES (?, ?, ?, ?)');
  insertEq.run(1, 'Dron DJI Mavic 3', 'Dron z kamerą 4K, 3 baterie w zestawie.', 'SPRAWNY');
  insertEq.run(2, 'Gogle Meta Quest 3', 'Zestaw VR 128GB. Uszkodzony lewy kontroler.', 'W_NAPRAWIE');
  insertEq.run(3, 'Kamera Sony A7III', 'Pełna klatka + uniwersalny obiektyw 24-70mm.', 'SPRAWNY');
  insertEq.run(4, 'Gimbal DJI RS 3', 'Profesjonalny stabilizator do ciężkich kamer.', 'SPRAWNY');

  // Dodawanie rezerwacji
  const insertRes = db.prepare('INSERT INTO reservations (id, equipmentId, studentName, studentPhone, startDate, endDate, status, reason) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  insertRes.run(101, 3, 'Jan Kowalski', '500-600-700', '2026-03-10', '2026-03-15', 'ZATWIERDZONA', '');
  insertRes.run(102, 1, 'Anna Nowak', '888-999-000', '2026-05-01', '2026-05-05', 'OCZEKUJACA', '');

  console.log('✅ Przykładowe dane zostały pomyślnie dodane!');
}

//ENDPOINTY API

app.get('/api/data', (req, res) => {
  const users = db.prepare('SELECT * FROM users').all();
  const equipments = db.prepare('SELECT * FROM equipment').all();
  const reservations = db.prepare('SELECT * FROM reservations').all();
  res.json({ users, equipments, reservations });
});

app.post('/api/users', (req, res) => {
  const { id, name, email, phone, password, role } = req.body;
  db.prepare('INSERT INTO users (id, name, email, phone, password, role) VALUES (?, ?, ?, ?, ?, ?)').run(id, name, email, phone, password, role);
  res.json({ success: true });
});

app.post('/api/equipment', (req, res) => {
  const { id, name, description, status } = req.body;
  db.prepare('INSERT INTO equipment (id, name, description, status) VALUES (?, ?, ?, ?)').run(id, name, description, status);
  res.json({ success: true });
});

app.put('/api/equipment/:id', (req, res) => {
  db.prepare('UPDATE equipment SET status = ? WHERE id = ?').run(req.body.status, req.params.id);
  res.json({ success: true });
});

app.post('/api/reservations', (req, res) => {
  const { id, equipmentId, studentName, studentPhone, startDate, endDate, status, reason } = req.body;
  db.prepare('INSERT INTO reservations (id, equipmentId, studentName, studentPhone, startDate, endDate, status, reason) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(id, equipmentId, studentName, studentPhone, startDate, endDate, status, reason);
  res.json({ success: true });
});

app.put('/api/reservations/:id', (req, res) => {
  const { status, reason, endDate } = req.body;
  
  // Jeśli w żądaniu przyszła nowa data, nadpisujemy ją. Jeśli nie, zostawiamy starą
  if (endDate) {
    db.prepare('UPDATE reservations SET status = ?, reason = ?, endDate = ? WHERE id = ?')
      .run(status, reason, endDate, req.params.id);
  } else {
    db.prepare('UPDATE reservations SET status = ?, reason = ? WHERE id = ?')
      .run(status, reason, req.params.id);
  }
  res.json({ success: true });
});

app.delete('/api/reservations/:id', (req, res) => {
  db.prepare('DELETE FROM reservations WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

app.listen(3001, () => {
  console.log('✅ Serwer Backendowy działa na porcie 3001');
});