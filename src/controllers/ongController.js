import crypto from 'node:crypto';
import { db } from '../database/db.js';

// GET ongs
export function listarOngs(req, res) {
  const ongs = db.prepare('SELECT * FROM ongs').all();
  return res.json(ongs);
}

// GET 
export function buscarOngPorId(req, res) {
  const { id } = req.params;
  const ong = db.prepare('SELECT * FROM ongs WHERE id = ?').get(id);

  if (!ong) {
    return res.status(404).json({ erro: 'ONG não encontrada.' });
  }

  return res.json(ong);
}

// POST ongs
export function criarOng(req, res) {
  const { nome, email, telefone, cidade, estado } = req.body;

  if (!nome || !email || !telefone || !cidade || !estado) {
    return res.status(400).json({ erro: 'Todos os campos da ONG são obrigatórios.' });
  }

  const id = crypto.randomUUID();

  db.prepare(`
    INSERT INTO ongs (id, nome, email, telefone, cidade, estado)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, nome, email, telefone, cidade, estado);

  const novaOng = db.prepare('SELECT * FROM ongs WHERE id = ?').get(id);
  return res.status(201).json(novaOng);
}

// PUT ongs
export function atualizarOng(req, res) {
  const { id } = req.params;
  const ongAtual = db.prepare('SELECT * FROM ongs WHERE id = ?').get(id);

  if (!ongAtual) {
    return res.status(404).json({ erro: 'ONG não encontrada.' });
  }

  const {
    nome = ongAtual.nome,
    email = ongAtual.email,
    telefone = ongAtual.telefone,
    cidade = ongAtual.cidade,
    estado = ongAtual.estado,
  } = req.body;

  db.prepare(`
    UPDATE ongs
    SET nome = ?, email = ?, telefone = ?, cidade = ?, estado = ?
    WHERE id = ?
  `).run(nome, email, telefone, cidade, estado, id);

  const ongAtualizada = db.prepare('SELECT * FROM ongs WHERE id = ?').get(id);
  return res.json(ongAtualizada);
}

// DELETE ongs
export function deletarOng(req, res) {
  const { id } = req.params;
  const result = db.prepare('DELETE FROM ongs WHERE id = ?').run(id);

  if (result.changes === 0) {
    return res.status(404).json({ erro: 'ONG não encontrada.' });
  }

  return res.status(204).send();
}