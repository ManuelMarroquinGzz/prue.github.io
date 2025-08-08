const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bcrypt = require('bcrypt');
const session = require('express-session');

const app = express();
const db = new sqlite3.Database('./db/nombres.db');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(session({
  secret: 'clave-secreta',
  resave: false,
  saveUninitialized: true
}));

function verificarAdmin(req, res, next) {
  if (req.session && req.session.rol === 'admin') {
    next();
  } else {
    res.status(403).json({ error: 'Acceso denegado' });
  }
}

// Crear tabla si no existe
db.run(`CREATE TABLE IF NOT EXISTS Usuarios (
  ID INTEGER PRIMARY KEY AUTOINCREMENT,
  Nombre TEXT NOT NULL,
  Unidades INTEGER DEFAULT 0
)`);

// Setup inicial de admin
app.post('/api/setup-admin', async (req, res) => {
  const { username, password } = req.body;
  db.get('SELECT * FROM Roles WHERE rol = "admin"', async (err, existingAdmin) => {
    if (existingAdmin) return res.status(403).send('<h3>Ya existe un administrador</h3>');
    const hash = await bcrypt.hash(password, 10);
    db.run('INSERT INTO Roles (username, password_hash, rol) VALUES (?, ?, ?)', [username, hash, 'user']);
    res.send(`<h3>Administrador creado: ${username}</h3><a href="/login.html">Ir al login</a>`);
  });
});

// Login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  db.get('SELECT * FROM Roles WHERE username = ?', [username], async (err, role) => {
    if (!role) return res.status(401).send('Usuario no encontrado');
    const match = await bcrypt.compare(password, role.password_hash);
    if (match) {
      req.session.username = role.username;
      req.session.rol = role.rol;
      res.redirect('/bienvenido.html');
    } else {
      res.status(401).send('Contraseña incorrecta');
    }
  });
});

// CRUD de usuarios
app.get('/api/usuarios', (req, res) => {
  db.all('SELECT * FROM Usuarios', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/usuarios', (req, res) => {
  const { Nombre, Unidades } = req.body;
  db.run('INSERT INTO Usuarios (Nombre, Unidades) VALUES (?, ?)', [Nombre, Unidades ?? 0], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ ID: this.lastID, Nombre, Unidades });
  });
});

app.put('/api/usuarios/:id', (req, res) => {
  const { Nombre, Unidades } = req.body;
  const { id } = req.params;
  db.run('UPDATE Usuarios SET Nombre = ?, Unidades = ? WHERE ID = ?', [Nombre, Unidades ?? 0, id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ ID: id, Nombre, Unidades });
  });
});

app.delete('/api/usuarios/:id', verificarAdmin, (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM Usuarios WHERE ID = ?', [id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: 'Usuario borrado correctamente' });
  });
});

app.listen(3000, () => {
  console.log('Servidor corriendo en http://localhost:3000');
});
