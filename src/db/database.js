import initSqlJs from 'sql.js/dist/sql-wasm.js';

let db = null;
let sqlInitialized = false;

export async function initDB() {
  if (sqlInitialized) return db;

  const SQL = await initSqlJs({
    locateFile: (file) => `https://sql.js.org/dist/${file}`,
  });

  const savedData = localStorage.getItem('flowchart_db');
  if (savedData) {
    const buf = Uint8Array.from(atob(savedData), (c) => c.charCodeAt(0));
    db = new SQL.Database(buf);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS diagrams (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS shapes (
      id TEXT PRIMARY KEY,
      diagram_id TEXT NOT NULL,
      type TEXT NOT NULL,
      x REAL NOT NULL,
      y REAL NOT NULL,
      width REAL NOT NULL,
      height REAL NOT NULL,
      text TEXT DEFAULT '',
      color TEXT,
      FOREIGN KEY (diagram_id) REFERENCES diagrams(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS connections (
      id TEXT PRIMARY KEY,
      diagram_id TEXT NOT NULL,
      from_shape TEXT NOT NULL,
      from_point TEXT NOT NULL,
      to_shape TEXT NOT NULL,
      to_point TEXT NOT NULL,
      label TEXT DEFAULT '',
      label_x REAL,
      label_y REAL,
      FOREIGN KEY (diagram_id) REFERENCES diagrams(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS canvas_state (
      diagram_id TEXT PRIMARY KEY,
      pan_x REAL DEFAULT 0,
      pan_y REAL DEFAULT 0,
      zoom REAL DEFAULT 1,
      FOREIGN KEY (diagram_id) REFERENCES diagrams(id) ON DELETE CASCADE
    )
  `);

  saveDB();
  sqlInitialized = true;
  return db;
}

export function saveDB() {
  if (!db) return;
  try {
    const data = db.export();
    let binary = '';
    const chunkSize = 8192;
    for (let i = 0; i < data.length; i += chunkSize) {
      const chunk = data.subarray(i, i + chunkSize);
      binary += String.fromCharCode(...chunk);
    }
    const b64 = btoa(binary);
    localStorage.setItem('flowchart_db', b64);
  } catch (e) {
    console.error('Error saving DB:', e);
  }
}

export function getDB() {
  return db;
}

function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export function createDiagram(name) {
  const id = uuid();
  db.run('INSERT INTO diagrams (id, name) VALUES (?, ?)', [id, name]);
  db.run('INSERT INTO canvas_state (diagram_id) VALUES (?)', [id]);
  saveDB();
  return id;
}

export function getDiagrams() {
  const stmt = db.prepare('SELECT * FROM diagrams ORDER BY updated_at DESC');
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

export function deleteDiagram(id) {
  db.run('DELETE FROM diagrams WHERE id = ?', [id]);
  saveDB();
}

export function saveShape(shape) {
  const existing = db.exec(
    'SELECT id FROM shapes WHERE id = ?',
    [shape.id]
  );

  if (existing.length > 0 && existing[0].values.length > 0) {
    db.run(
      `UPDATE shapes SET type=?, x=?, y=?, width=?, height=?, text=?, color=? WHERE id=?`,
      [shape.type, shape.x, shape.y, shape.width, shape.height, shape.text, shape.color, shape.id]
    );
  } else {
    db.run(
      `INSERT INTO shapes (id, diagram_id, type, x, y, width, height, text, color) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [shape.id, shape.diagramId, shape.type, shape.x, shape.y, shape.width, shape.height, shape.text, shape.color]
    );
  }
  db.run('UPDATE diagrams SET updated_at = CURRENT_TIMESTAMP WHERE id = ?', [shape.diagramId]);
  saveDB();
}

export function deleteShape(id, diagramId) {
  db.run('DELETE FROM shapes WHERE id = ?', [id]);
  db.run('DELETE FROM connections WHERE from_shape = ? OR to_shape = ?', [id, id]);
  db.run('UPDATE diagrams SET updated_at = CURRENT_TIMESTAMP WHERE id = ?', [diagramId]);
  saveDB();
}

export function getShapes(diagramId) {
  const stmt = db.prepare('SELECT * FROM shapes WHERE diagram_id = ?', [diagramId]);
  const results = [];
  while (stmt.step()) {
    const row = stmt.getAsObject();
    results.push({
      id: row.id,
      diagramId: row.diagram_id,
      type: row.type,
      x: row.x,
      y: row.y,
      width: row.width,
      height: row.height,
      text: row.text,
      color: row.color,
    });
  }
  stmt.free();
  return results;
}

export function saveConnection(conn) {
  const existing = db.exec(
    'SELECT id FROM connections WHERE id = ?',
    [conn.id]
  );

  if (existing.length > 0 && existing[0].values.length > 0) {
    db.run(
      `UPDATE connections SET from_shape=?, from_point=?, to_shape=?, to_point=?, label=? WHERE id=?`,
      [conn.fromShape, conn.fromPoint, conn.toShape, conn.toPoint, conn.label, conn.id]
    );
  } else {
    db.run(
      `INSERT INTO connections (id, diagram_id, from_shape, from_point, to_shape, to_point, label) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [conn.id, conn.diagramId, conn.fromShape, conn.fromPoint, conn.toShape, conn.toPoint, conn.label]
    );
  }
  saveDB();
}

export function updateConnection(conn) {
  db.run(
    `UPDATE connections SET label=?, label_x=?, label_y=? WHERE id=?`,
    [conn.label, conn.labelX, conn.labelY, conn.id]
  );
  saveDB();
}

export function deleteConnection(id, diagramId) {
  db.run('DELETE FROM connections WHERE id = ?', [id]);
  db.run('UPDATE diagrams SET updated_at = CURRENT_TIMESTAMP WHERE id = ?', [diagramId]);
  saveDB();
}

export function getConnections(diagramId) {
  const stmt = db.prepare('SELECT * FROM connections WHERE diagram_id = ?', [diagramId]);
  const results = [];
  while (stmt.step()) {
    const row = stmt.getAsObject();
    results.push({
      id: row.id,
      diagramId: row.diagram_id,
      fromShape: row.from_shape,
      fromPoint: row.from_point,
      toShape: row.to_shape,
      toPoint: row.to_point,
      label: row.label,
      labelX: row.label_x,
      labelY: row.label_y,
    });
  }
  stmt.free();
  return results;
}

export function saveCanvasState(diagramId, panX, panY, zoom) {
  db.run(
    `INSERT OR REPLACE INTO canvas_state (diagram_id, pan_x, pan_y, zoom) VALUES (?, ?, ?, ?)`,
    [diagramId, panX, panY, zoom]
  );
  saveDB();
}

export function getCanvasState(diagramId) {
  const stmt = db.prepare('SELECT * FROM canvas_state WHERE diagram_id = ?', [diagramId]);
  let result = null;
  if (stmt.step()) {
    const row = stmt.getAsObject();
    result = { panX: row.pan_x, panY: row.pan_y, zoom: row.zoom };
  }
  stmt.free();
  return result;
}
