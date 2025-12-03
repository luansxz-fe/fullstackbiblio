const mysql = require('mysql2');

// Configuração da conexão com o banco
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "1234",
    database: "dblivraria",
    port: 3306
});

// Conectar ao banco
db.connect((err) => {
    if (err) {
        console.error('❌ Erro ao conectar ao MySQL:', err);
        return;
    }
    console.log('✅ Conectado ao banco de dados dblivraria!');
});

module.exports = db;