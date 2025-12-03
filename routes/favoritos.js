const express = require('express');
const router = express.Router();
const db = require('./database');

// Adicionar/remover favorito
router.post('/', (req, res) => {
    const { usuario_id, livro_id } = req.body;
    
    // Primeiro verifica se já está favoritado
    db.query(
        'SELECT * FROM favoritos WHERE usuario_id = ? AND livro_id = ?',
        [usuario_id, livro_id],
        (err, results) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            if (results.length > 0) {
                // Remove dos favoritos
                db.query(
                    'DELETE FROM favoritos WHERE usuario_id = ? AND livro_id = ?',
                    [usuario_id, livro_id],
                    (err, result) => {
                        if (err) {
                            res.status(500).json({ error: err.message });
                            return;
                        }
                        res.json({ success: true, favoritado: false });
                    }
                );
            } else {
                // Adiciona aos favoritos
                db.query(
                    'INSERT INTO favoritos (usuario_id, livro_id) VALUES (?, ?)',
                    [usuario_id, livro_id],
                    (err, result) => {
                        if (err) {
                            res.status(500).json({ error: err.message });
                            return;
                        }
                        res.json({ success: true, favoritado: true });
                    }
                );
            }
        }
    );
});

// Obter favoritos do usuário
router.get('/usuario/:usuario_id', (req, res) => {
    db.query(
        `SELECT l.* FROM favoritos f 
         JOIN livros l ON f.livro_id = l.id 
         WHERE f.usuario_id = ?`,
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

// Verificar se livro é favorito
router.get('/verificar/:usuario_id/:livro_id', (req, res) => {
    db.query(
        'SELECT * FROM favoritos WHERE usuario_id = ? AND livro_id = ?',
        [req.params.usuario_id, req.params.livro_id],
        (err, results) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ favorito: results.length > 0 });
        }
    );
});

module.exports = router;