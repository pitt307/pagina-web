const express = require('express');
const cors = require('cors');
const db = require('./DB');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// ---------- Health ----------
app.get('/health', (_req, res) => res.status(200).json({ ok: true }));
app.get('/health/db', (_req, res) => {
  db.query('SELECT DATABASE() AS db, USER() AS user', (err, rows) => {
    if (err) return res.status(500).json({ ok: false, error: err.message });
    return res.json({ ok: true, ...rows[0] });
  });
});

// ==============================
// ======= PARTE 1: CRUD SIN VALIDACIONES
// ==============================
// a.i) OBTENER TODOS (SIN validaciones)
app.get('/empleados-basic', (_req, res) => {
  const sql = `
    SELECT IdEmpleado, Nombre, Correo, NumeroDocumento
    FROM Empleado
    ORDER BY IdEmpleado DESC
  `;
  db.query(sql, (error, results) => {
    if (error) return res.status(500).send('Error al consultar empleados: ' + error.message);
    return res.status(200).json(results);
  });
});

// a.ii) REGISTRAR (POST – todos los campos) (SIN validaciones)
app.post('/empleados-basic', (req, res) => {
  const { Nombre, Correo, NumeroDocumento } = req.body;
  const sql = `
    INSERT INTO Empleado (Nombre, Correo, NumeroDocumento)
    VALUES (?, ?, ?)
  `;
  db.query(sql, [Nombre, Correo, NumeroDocumento], (error, result) => {
    if (error) return res.status(500).send('Error al registrar empleado: ' + error.sqlMessage);
    return res.status(201).json({ message: 'Registro correcto', id: result.insertId });
  });
});

// a.iii) ACTUALIZAR (POST – todos los campos) (SIN validaciones)
app.post('/empleados-basic/:id', (req, res) => {
  const id = Number(req.params.id);
  const { Nombre, Correo, NumeroDocumento } = req.body;
  const sql = `
    UPDATE Empleado
    SET Nombre = ?, Correo = ?, NumeroDocumento = ?
    WHERE IdEmpleado = ?
  `;
  db.query(sql, [Nombre, Correo, NumeroDocumento, id], (error, result) => {
    if (error) return res.status(500).send('Error al actualizar empleado: ' + error.sqlMessage);
    if (result.affectedRows === 0) return res.status(404).send('No existe el empleado con Id: ' + id);
    return res.status(200).json({ message: 'Actualización correcta', id });
  });
});

// a.iv) ELIMINAR (SIN validaciones)
app.delete('/empleados-basic/:id', (req, res) => {
  const id = Number(req.params.id);
  const sql = 'DELETE FROM Empleado WHERE IdEmpleado = ?';
  db.query(sql, [id], (error, result) => {
    if (error) return res.status(500).send('Error al eliminar empleado: ' + error.sqlMessage);
    if (result.affectedRows === 0) return res.status(404).send('No existe el empleado con Id: ' + id);
    return res.status(200).json({ message: 'Empleado eliminado', id });
  });
});

// b) REPORTE por Id (SIN validaciones adicionales)
app.get('/reporte/empleado/:id', (req, res) => {
  const id = Number(req.params.id);
  const sql = `
    SELECT IdEmpleado, Nombre, Correo, NumeroDocumento
    FROM Empleado
    WHERE IdEmpleado = ?
  `;
  db.query(sql, [id], (error, results) => {
    if (error) return res.status(500).send('Error al generar reporte: ' + error.sqlMessage);
    if (results.length === 0) return res.status(404).send('No existe el empleado con Id: ' + id);
    return res.status(200).json(results[0]);
  });
});

// ==============================
// ======= PARTE 2: CRUD CON VALIDACIONES
// ==============================

// ---------- Helpers de validación ----------
const isEmpty = (v) => !v || String(v).trim().length === 0;
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || ''));
const isNumeric = (v) => /^-?\d+(\.\d+)?$/.test(String(v || '').trim()); // entero o decimal positivo/negativo

function validarBodyEmpleado(body = {}) {
  const { Nombre, Correo, NumeroDocumento } = body;

  // c) Texto no vacío
  if (isEmpty(Nombre) || isEmpty(Correo) || isEmpty(NumeroDocumento)) {
    return 'Nombre, Correo y NumeroDocumento son obligatorios.';
  }

  // b) Numérico: validar si NumeroDocumento es número (elige si entero estricto)
  if (!/^\d+$/.test(String(NumeroDocumento))) {
    return 'NumeroDocumento debe ser numérico (solo dígitos).';
  }

  // d.i) Formato de correo correcto
  if (!isEmail(Correo)) return 'El correo no tiene formato válido.';

  return null;
}

// ---------- GET: lista (con validaciones no aplica, solo consulta) ----------
app.get('/empleados', (_req, res) => {
  const sql = `
    SELECT IdEmpleado, Nombre, Correo, NumeroDocumento
    FROM Empleado
    ORDER BY IdEmpleado DESC
  `;
  db.query(sql, (error, results) => {
    if (error) return res.status(500).send('Error al hacer consulta: ' + error.message);
    return res.status(200).json(results);
  });
});

// ---------- GET: por id (consulta simple) ----------
app.get('/empleados/:id', (req, res) => {
  const id = Number(req.params.id);
  const sql = `
    SELECT IdEmpleado, Nombre, Correo, NumeroDocumento
    FROM Empleado
    WHERE IdEmpleado = ?
  `;
  db.query(sql, [id], (error, results) => {
    if (error) return res.status(500).send('Error al hacer consulta: ' + error.message);
    if (results.length === 0) return res.status(404).send('No existe el empleado con Id: ' + id);
    return res.status(200).json(results[0]);
  });
});

// ---------- POST: Registrar (con validaciones + duplicados) ----------
app.post('/empleados', (req, res) => {
  const errMsg = validarBodyEmpleado(req.body);
  if (errMsg) return res.status(400).send(errMsg);

  const { Nombre, Correo, NumeroDocumento } = req.body;

  // a) Duplicados (elige 1 campo como mínimo). Aquí validamos Correo y NumeroDocumento.
  const sql_dup = `
    SELECT 1 FROM Empleado
    WHERE Correo = ? OR NumeroDocumento = ?
    LIMIT 1
  `;
  db.query(sql_dup, [Correo, NumeroDocumento], (err, results) => {
    if (err) return res.status(500).send('Error al validar duplicado: ' + err.message);
    if (results.length > 0) {
      return res.status(400).send('Duplicado: ya existe un empleado con ese Correo o Número de documento.');
    }

    const sql_ins = `
      INSERT INTO Empleado (Nombre, Correo, NumeroDocumento)
      VALUES (?, ?, ?)
    `;
    db.query(sql_ins, [Nombre, Correo, NumeroDocumento], (e, result) => {
      if (e) {
        // Respetar UNIQUE de la BD
        if (e.code === 'ER_DUP_ENTRY') return res.status(400).send('Duplicado de BD: ' + e.sqlMessage);
        return res.status(500).send('Error al registrar: ' + e.message);
      }
      return res.status(201).json({ message: 'Registro correcto', id: result.insertId });
    });
  });
});

// ---------- POST: Actualizar (con validaciones + duplicados) ----------
app.post('/empleados/:id', (req, res) => {
  const id = Number(req.params.id);
  const errMsg = validarBodyEmpleado(req.body);
  if (errMsg) return res.status(400).send(errMsg);

  const { Nombre, Correo, NumeroDocumento } = req.body;

  const sql_dup = `
    SELECT 1 FROM Empleado
    WHERE (Correo = ? OR NumeroDocumento = ?) AND IdEmpleado <> ?
    LIMIT 1
  `;
  db.query(sql_dup, [Correo, NumeroDocumento, id], (err, results) => {
    if (err) return res.status(500).send('Error al validar duplicado: ' + err.message);
    if (results.length > 0) {
      return res.status(400).send('Duplicado: ya existe un empleado con ese Correo o Número de documento.');
    }

    const sql_upd = `
      UPDATE Empleado
      SET Nombre = ?, Correo = ?, NumeroDocumento = ?
      WHERE IdEmpleado = ?
    `;
    db.query(sql_upd, [Nombre, Correo, NumeroDocumento, id], (e, result) => {
      if (e) {
        if (e.code === 'ER_DUP_ENTRY') return res.status(400).send('Duplicado de BD: ' + e.sqlMessage);
        return res.status(500).send('Error al actualizar: ' + e.message);
      }
      if (result.affectedRows === 0) return res.status(404).send('No existe el empleado con Id: ' + id);
      return res.status(200).json({ message: 'Actualización correcta', id });
    });
  });
});

// (Opcional) Alias por PUT para actualizar — no suma puntos extra, pero útil si lo usas desde clientes REST estándar
app.put('/empleados/:id', (req, res) => {
  const id = Number(req.params.id);
  req.params.id = String(id);
  return app._router.handle(req, res, () => {}, 'post /empleados/:id'); // delega a la versión POST
});

// ---------- DELETE: por id (validaciones de negocio no aplican, solo existencia) ----------
app.delete('/empleados/:id', (req, res) => {
  const id = Number(req.params.id);
  const sql = 'DELETE FROM Empleado WHERE IdEmpleado = ?';
  db.query(sql, [id], (error, result) => {
    if (error) return res.status(500).send('Error al eliminar: ' + error.message);
    if (result.affectedRows === 0) return res.status(404).send('No existe el empleado con Id: ' + id);
    return res.status(200).json({ message: 'Empleado eliminado', id });
  });
});

// ---------- Server ----------
const hostname = '127.0.0.1';
const port = 3000;
app.listen(port, hostname, () => {
  console.log(`Servidor corriendo en http://${hostname}:${port}/`);
});
