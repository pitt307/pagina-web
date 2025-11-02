// Haciendo Referencia a la Dependencia -> mysql2
const mysql = require('mysql2');

// Configurar la conexión
const connection = mysql.createConnection({
  host: 'localhost',   // o IP/hostname MySQL
  user: 'root',        // tu usuario
  password: 'admin',        // tu contraseña
  database: 'tienda_db'
});

// Iniciar la conexión
connection.connect(err => {
  if (err) {
    console.error('Error al conectar a MySQL:', err.code, err.message);
    return;
  }
  console.log('Conexión a MySQL establecida');
});

// Exportar la conexión
module.exports = connection;
