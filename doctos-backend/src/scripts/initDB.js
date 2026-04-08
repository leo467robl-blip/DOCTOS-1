import sqlite3 from "sqlite3";
import { open } from "sqlite";

const db = await open({
  filename: "./database.db",
  driver: sqlite3.Database
});

// 🧱 CREAR TABLAS COMPLETAS (NUEVO SISTEMA LIMPIO)
await db.exec(`

CREATE TABLE pacientes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT
);

CREATE TABLE perfil_clinico (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  paciente_id INTEGER,
  edad INTEGER,
  sexo TEXT,
  riesgo TEXT DEFAULT 'bajo',
  enfermedades_previas TEXT,
  alergias TEXT
);

CREATE TABLE patologias (
  id TEXT PRIMARY KEY,
  nombre TEXT,
  categoria TEXT,
  prevalencia TEXT
);

CREATE TABLE sintomas (
  id INTEGER PRIMARY KEY,
  nombre TEXT
);

CREATE TABLE patologia_sintomas (
  patologia_id TEXT,
  sintoma_id INTEGER,
  peso REAL,
  tipo TEXT
);

CREATE TABLE historial (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  paciente_id INTEGER,
  fecha TEXT,
  sintomas TEXT,
  resultado TEXT
);

-- 🛡️ TABLA DE AUDITORÍA
CREATE TABLE auditoria_datos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha TEXT DEFAULT CURRENT_TIMESTAMP,
  tabla_afectada TEXT,
  operacion TEXT,
  id_registro INTEGER
);

-- ⚡ TRIGGERS DE AUDITORÍA
CREATE TRIGGER audit_pacientes_insert AFTER INSERT ON pacientes
BEGIN
  INSERT INTO auditoria_datos (tabla_afectada, operacion, id_registro)
  VALUES ('pacientes', 'INSERT', NEW.id);
END;

CREATE TRIGGER audit_perfil_insert AFTER INSERT ON perfil_clinico
BEGIN
  INSERT INTO auditoria_datos (tabla_afectada, operacion, id_registro)
  VALUES ('perfil_clinico', 'INSERT', NEW.id);
END;

CREATE TRIGGER audit_historial_insert AFTER INSERT ON historial
BEGIN
  INSERT INTO auditoria_datos (tabla_afectada, operacion, id_registro)
  VALUES ('historial', 'INSERT', NEW.id);
END;

`);

// 🧬 DATOS BASE MÉDICOS
await db.exec(`

INSERT INTO pacientes (nombre) VALUES
('Paciente Demo');

INSERT INTO patologias VALUES
('P001','Gripe','Respiratorio','Alta'),
('P002','Migraña','Neurológico','Media'),
('P003','Infección urinaria','Renal','Alta'),
('P005','COVID-19','Respiratorio','Media');

INSERT INTO sintomas VALUES
(1,'fiebre'),
(2,'tos'),
(3,'dolor de cabeza'),
(4,'fatiga'),
(5,'náuseas'),
(6,'sensibilidad a la luz'),
(7,'dolor al orinar'),
(8,'urgencia urinaria'),
(9,'pérdida de olfato');

INSERT INTO patologia_sintomas VALUES
('P001',1,0.9,'comun'),
('P001',2,0.8,'comun'),
('P001',3,0.7,'comun'),
('P001',4,0.6,'comun'),

('P002',3,0.9,'comun'),
('P002',5,0.7,'comun'),
('P002',6,0.8,'comun'),

('P003',7,0.9,'comun'),
('P003',8,0.8,'comun'),
('P003',1,0.5,'comun'),

('P005',1,0.9,'comun'),
('P005',2,0.8,'comun'),
('P005',4,0.7,'comun'),
('P005',9,1.0,'comun');

`);

console.log("✅ Base de datos COMPLETA creada correctamente");
process.exit();