const express = require('express');
const router = express.Router();
const db = require('./database');

// Obter todos os livros
router.get('/', (req, res) => {
    db.query('SELECT * FROM livros', (err, results) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(results);
    });
});

// Buscar livros
router.get('/buscar/:termo', (req, res) => {
    const termo = `%${req.params.termo}%`;
    
    db.query(
        'SELECT * FROM livros WHERE titulo LIKE ? OR autor LIKE ?',
        [termo, termo],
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