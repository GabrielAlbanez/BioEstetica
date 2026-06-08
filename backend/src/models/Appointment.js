const { getDb } = require('../config/database');

const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function formatDateLabel(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return {
    dataFormatada: `${day} ${MESES[month - 1]}`,
    diaSemana: DIAS_SEMANA[date.getDay()],
  };
}

function mapRow(row) {
  if (!row) return null;
  const { dataFormatada, diaSemana } = formatDateLabel(row.date);
  return {
    id: String(row.id),
    servicoId: row.serviceId,
    servicoNome: row.serviceName,
    servicoEmoji: row.serviceEmoji,
    preco: row.servicePrice,
    data: row.date,
    dataFormatada,
    diaSemana,
    horario: row.time,
    clienteNome: row.clientName,
    clienteId: row.userId,
    status: row.status,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  };
}

function queryAll(sql, params = []) {
  const db = getDb();
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows.map(mapRow));
    });
  });
}

function queryOne(sql, params = []) {
  const db = getDb();
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(mapRow(row));
    });
  });
}

function run(sql, params = []) {
  const db = getDb();
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

const APPOINTMENT_SELECT = `
  SELECT
    a.id,
    a.userId,
    a.serviceId,
    a.date,
    a.time,
    a.status,
    a.createdAt,
    a.updatedAt,
    s.name AS serviceName,
    s.emoji AS serviceEmoji,
    s.price AS servicePrice,
    u.name AS clientName
  FROM appointments a
  INNER JOIN services s ON s.id = a.serviceId
  INNER JOIN users u ON u.id = a.userId
`;

async function findAllAppointments() {
  return queryAll(`${APPOINTMENT_SELECT} ORDER BY a.date ASC, a.time ASC`);
}

async function findAppointmentById(id) {
  return queryOne(`${APPOINTMENT_SELECT} WHERE a.id = ?`, [id]);
}

async function findTakenTimesByDate(date) {
  const db = getDb();
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT time FROM appointments WHERE date = ? AND status != 'Cancelado'`,
      [date],
      (err, rows) => {
        if (err) return reject(err);
        resolve(rows.map((row) => row.time));
      }
    );
  });
}

async function isTimeSlotTaken({ date, time, excludeId }) {
  const db = getDb();
  const params = [date, time];
  let sql = `SELECT id FROM appointments WHERE date = ? AND time = ? AND status != 'Cancelado'`;
  if (excludeId) {
    sql += ' AND id != ?';
    params.push(excludeId);
  }

  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(Boolean(row));
    });
  });
}

async function createAppointment({ userId, serviceId, date, time }) {
  const now = Date.now();
  const result = await run(
    `INSERT INTO appointments (userId, serviceId, date, time, status, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, 'Confirmado', ?, ?)`,
    [userId, serviceId, date, time, now, now]
  );
  return findAppointmentById(result.lastID);
}

async function cancelAppointment(id) {
  const now = Date.now();
  await run(
    `UPDATE appointments SET status = 'Cancelado', updatedAt = ? WHERE id = ?`,
    [now, id]
  );
  return findAppointmentById(id);
}

module.exports = {
  findAllAppointments,
  findAppointmentById,
  findTakenTimesByDate,
  isTimeSlotTaken,
  createAppointment,
  cancelAppointment,
};
