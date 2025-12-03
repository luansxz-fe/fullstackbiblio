const express = require('express');
const router = express.Router();
const db = require('./database');

// Login
router.post('/login', (req, res) => {
    const { usuario, senha } = req.body;
    
    db.query(
        'SELECT * FROM usuarios WHERE usuario = ? AND senha = ?',
        [usuario, senha],
        (err, results) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            if (results.length > 0) {
                res.json({
                    success: true,
                    usuario: results[0]
                });
            } else {
                res.json({
                    success: false,
                    message: 'Usuário ou senha inválidos'
                });
            }
        }
    );
});

// Cadastro
router.post('/cadastrar', (req, res) => {
    const { nome, email, usuario, senha } = req.body;
    
    // Verificar se usuário já existe
    db.query(
        'SELECT * FROM usuarios WHERE usuario = ? OR email = ?',
        [usuario, email],
        (err, results) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            if (results.length > 0) {
                res.json({
                    success: false,
                    message: 'Usuário ou email já cadastrado'
                });
            } else {
                db.query(
                    'INSERT INTO usuarios (nome, email, usuario, senha) VALUES (?, ?, ?, ?)',
                    [nome, email, usuario, senha],
                    (err, result) => {
                        if (err) {
                            res.status(500).json({ error: err.message });
                            return;
                        }
                        
                        res.json({
                            success: true,
                            message: 'Cadastro realizado com sucesso!'
                        });
                    }
                );
            }
        }
    );
});

module.exports = router;