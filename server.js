const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Conexão com MySQL
const db = mysql.createConnection({
    host: "localhost",
    user: "root", 
    password: "1234",
    database: "bibliotec",
    port: 3306
});

db.connect((err) => {
    if (err) {
        console.error('❌ Erro ao conectar ao MySQL:', err.message);
    } else {
        console.log('✅ Conectado ao banco bibliotec!');
    }
});

// ========== ROTAS DA API ==========

// 1. Status
app.get('/status', (req, res) => {
    res.json({ 
        message: 'Bibliotec API funcionando!',
        timestamp: new Date().toISOString()
    });
});

// 2. Login
app.post('/login', (req, res) => {
    const { usuario, senha } = req.body;
    
    db.query(
        'SELECT id, nome, usuario FROM usuarios WHERE usuario = ? AND senha = ?',
        [usuario, senha],
        (err, results) => {
            if (err) {
                console.error('Erro no login:', err);
                return res.status(500).json({ error: 'Erro no servidor' });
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

// 3. Cadastro
app.post('/cadastrar', (req, res) => {
    const { nome, email, usuario, senha } = req.body;
    
    db.query(
        'SELECT id FROM usuarios WHERE usuario = ? OR email = ?',
        [usuario, email],
        (err, results) => {
            if (err) {
                console.error('Erro no cadastro:', err);
                return res.status(500).json({ error: 'Erro no servidor' });
            }
            
            if (results.length > 0) {
                res.json({ 
                    success: false, 
                    message: 'Usuário ou email já existe' 
                });
            } else {
                db.query(
                    'INSERT INTO usuarios (nome, email, usuario, senha) VALUES (?, ?, ?, ?)',
                    [nome, email, usuario, senha],
                    (err, result) => {
                        if (err) {
                            console.error('Erro ao inserir:', err);
                            return res.status(500).json({ error: 'Erro ao cadastrar' });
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

// 4. Todos os livros
app.get('/livros', (req, res) => {
    db.query('SELECT * FROM livros ORDER BY id', (err, results) => {
        if (err) {
            console.error('Erro ao buscar livros:', err);
            return res.status(500).json({ error: 'Erro ao buscar livros' });
        }
        res.json(results);
    });
});

// 5. Buscar livros
app.get('/buscar/:termo', (req, res) => {
    const termo = `%${req.params.termo}%`;
    
    db.query(
        'SELECT * FROM livros WHERE titulo LIKE ? OR autor LIKE ? ORDER BY titulo',
        [termo, termo],
        (err, results) => {
            if (err) {
                console.error('Erro na busca:', err);
                return res.status(500).json({ error: 'Erro na busca' });
            }
            res.json(results);
        }
    );
});

// 6. Reservar livro
app.post('/reservar', (req, res) => {
    const { usuario_id, livro_id } = req.body;
    
    console.log(`Reservando: usuário ${usuario_id}, livro ${livro_id}`);
    
    // Primeiro verifica se já reservou
    db.query(
        'SELECT id FROM reservas WHERE usuario_id = ? AND livro_id = ?',
        [usuario_id, livro_id],
        (err, results) => {
            if (err) {
                console.error('Erro ao verificar reserva:', err);
                return res.status(500).json({ 
                    success: false, 
                    message: 'Erro no servidor' 
                });
            }
            
            if (results.length > 0) {
                return res.json({ 
                    success: false, 
                    message: 'Você já reservou este livro' 
                });
            }
            
            // Faz a reserva
            db.query(
                'INSERT INTO reservas (usuario_id, livro_id) VALUES (?, ?)',
                [usuario_id, livro_id],
                (err, result) => {
                    if (err) {
                        console.error('Erro ao reservar:', err);
                        return res.status(500).json({ 
                            success: false, 
                            message: 'Erro ao reservar livro' 
                        });
                    }
                    
                    res.json({ 
                        success: true, 
                        message: 'Livro reservado com sucesso!' 
                    });
                }
            );
        }
    );
});

// 7. Reservas do usuário
app.get('/reservas/:usuario_id', (req, res) => {
    db.query(
        `SELECT l.*, r.data_reserva 
         FROM reservas r 
         JOIN livros l ON r.livro_id = l.id 
         WHERE r.usuario_id = ? 
         ORDER BY r.data_reserva DESC`,
        [req.params.usuario_id],
        (err, results) => {
            if (err) {
                console.error('Erro ao buscar reservas:', err);
                return res.status(500).json({ error: 'Erro ao buscar reservas' });
            }
            res.json(results);
        }
    );
});

// 8. Favoritos do usuário
app.get('/favoritos/:usuario_id', (req, res) => {
    db.query(
        `SELECT l.*, f.data_favorito 
         FROM favoritos f 
         JOIN livros l ON f.livro_id = l.id 
         WHERE f.usuario_id = ? 
         ORDER BY f.data_favorito DESC`,
        [req.params.usuario_id],
        (err, results) => {
            if (err) {
                console.error('Erro ao buscar favoritos:', err);
                return res.status(500).json({ error: 'Erro ao buscar favoritos' });
            }
            res.json(results);
        }
    );
});

// 9. Adicionar/remover favorito (TOGGLE)
app.post('/favoritar', (req, res) => {
    const { usuario_id, livro_id } = req.body;
    
    console.log(`Favoritando: usuário ${usuario_id}, livro ${livro_id}`);
    
    // Verifica se já é favorito
    db.query(
        'SELECT id FROM favoritos WHERE usuario_id = ? AND livro_id = ?',
        [usuario_id, livro_id],
        (err, results) => {
            if (err) {
                console.error('Erro ao verificar favorito:', err);
                return res.status(500).json({ 
                    success: false, 
                    message: 'Erro no servidor' 
                });
            }
            
            if (results.length > 0) {
                // Remove dos favoritos
                db.query(
                    'DELETE FROM favoritos WHERE usuario_id = ? AND livro_id = ?',
                    [usuario_id, livro_id],
                    (err, result) => {
                        if (err) {
                            console.error('Erro ao remover favorito:', err);
                            return res.status(500).json({ 
                                success: false, 
                                message: 'Erro ao remover favorito' 
                            });
                        }
                        
                        res.json({ 
                            success: true, 
                            favorito: false,
                            message: 'Removido dos favoritos!' 
                        });
                    }
                );
            } else {
                // Adiciona aos favoritos
                db.query(
                    'INSERT INTO favoritos (usuario_id, livro_id) VALUES (?, ?)',
                    [usuario_id, livro_id],
                    (err, result) => {
                        if (err) {
                            console.error('Erro ao adicionar favorito:', err);
                            return res.status(500).json({ 
                                success: false, 
                                message: 'Erro ao favoritar' 
                            });
                        }
                        
                        res.json({ 
                            success: true, 
                            favorito: true,
                            message: 'Adicionado aos favoritos!' 
                        });
                    }
                );
            }
        }
    );
});

// 10. Verificar se é favorito
app.get('/verificar-favorito/:usuario_id/:livro_id', (req, res) => {
    db.query(
        'SELECT id FROM favoritos WHERE usuario_id = ? AND livro_id = ?',
        [req.params.usuario_id, req.params.livro_id],
        (err, results) => {
            if (err) {
                console.error('Erro ao verificar favorito:', err);
                return res.status(500).json({ error: 'Erro ao verificar' });
            }
            res.json({ favorito: results.length > 0 });
        }
    );
});

// Rota 404
app.use((req, res) => {
    res.status(404).json({ error: 'Rota não encontrada' });
});

// Iniciar servidor
app.listen(port, () => {
    console.log(`📚 Bibliotec API rodando em http://localhost:${port}`);
    console.log('✅ Endpoints disponíveis:');
    console.log('   POST /login        - Fazer login');
    console.log('   POST /cadastrar    - Cadastrar usuário');
    console.log('   GET  /livros       - Listar livros');
    console.log('   POST /reservar     - Reservar livro');
    console.log('   POST /favoritar    - Favoritar/desfavoritar');
});