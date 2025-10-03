const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Banco SQLite
const db = new sqlite3.Database('tasks.db');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS tarefas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    tags TEXT,
    priority TEXT,
    date TEXT,
    done INTEGER
  )`);
});

// Rotas
app.get('/api/tarefas', (req, res) => {
  db.all('SELECT * FROM tarefas', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    rows.forEach(r => { r.tags = r.tags ? JSON.parse(r.tags) : []; r.done = !!r.done; });
    res.json(rows);
  });
});

app.post('/api/tarefas', (req, res) => {
  const { title, description, tags, priority, date, done } = req.body;
  db.run('INSERT INTO tarefas (title, description, tags, priority, date, done) VALUES (?,?,?,?,?,?)',
    [title, description, JSON.stringify(tags||[]), priority, date, done?1:0],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, title, description, tags, priority, date, done });
    });
});

app.put('/api/tarefas/:id', (req, res) => {
  const { id } = req.params;
  const { title, description, tags, priority, date, done } = req.body;
  db.run('UPDATE tarefas SET title=?, description=?, tags=?, priority=?, date=?, done=? WHERE id=?',
    [title, description, JSON.stringify(tags||[]), priority, date, done?1:0, id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id, title, description, tags, priority, date, done });
    });
});

app.delete('/api/tarefas/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM tarefas WHERE id=?', id, function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
