const express = require('express');
const router = express.Router();
const db = require('./database');

// Reservar livro
router.post('/', (req, res) => {
    const { usuario_id, livro_id } = req.body;
    
    db.query(
        'INSERT INTO reservas (usuario_id, livro_id) VALUES (?, ?)',
        [usuario_id, livro_id],
        (err, result) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ success: true, message: 'Livro reservado!' });
        }
    );
});

// Obter reservas do usuário
router.get('/usuario/:usuario_id', (req, res) => {
    db.query(
        `SELECT l.* FROM reservas r 
         JOIN livros l ON r.livro_id = l.id 
         WHERE r.usuario_id = ?`,
        [req.params.usuario_id],
        (err, results) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json(results);
        }
    );
});

module.exports = router;