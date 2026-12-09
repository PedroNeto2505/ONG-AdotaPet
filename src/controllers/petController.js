import crypto from 'node:crypto';
import { db } from '../database/db.js';

// GET /pets (com filtro opcional ?especie=gato ou ?especie=cachorro)
export function listarPets(req, res) {
  const { especie } = req.query;

  const pets = especie
    ? db.prepare('SELECT * FROM pets WHERE LOWER(especie) = LOWER(?)').all(especie)
    : db.prepare('SELECT * FROM pets').all();

  return res.json(pets);
}

// GET pets
export function buscarPetPorId(req, res) {
  const { id } = req.params;
  const pet = db.prepare('SELECT * FROM pets WHERE id = ?').get(id);

  if (!pet) {
    return res.status(404).json({ erro: 'Pet não encontrado.' });
  }

  return res.json(pet);
}

// POST pets
export function criarPet(req, res) {
  const { nome, especie, porte, idade, status = 'disponivel', ongId } = req.body;

  if (!nome || !especie || !porte || !idade || !ongId) {
    return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios do pet.' });
  }

  const ongExiste = db.prepare('SELECT id FROM ongs WHERE id = ?').get(ongId);
  if (!ongExiste) {
    return res.status(400).json({ erro: 'A ONG informada (ongId) não existe.' });
  }

  const id = crypto.randomUUID();

  db.prepare(`
    INSERT INTO pets (id, nome, especie, porte, idade, status, ongId)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, nome, especie, porte, idade, status, ongId);

  const novoPet = db.prepare('SELECT * FROM pets WHERE id = ?').get(id);
  return res.status(201).json(novoPet);
}

// PUT pets
export function atualizarPet(req, res) {
  const { id } = req.params;
  const petAtual = db.prepare('SELECT * FROM pets WHERE id = ?').get(id);

  if (!petAtual) {
    return res.status(404).json({ erro: 'Pet não encontrado.' });
  }

  const {
    nome = petAtual.nome,
    especie = petAtual.especie,
    porte = petAtual.porte,
    idade = petAtual.idade,
    status = petAtual.status,
    ongId = petAtual.ongId,
  } = req.body;

  if (ongId !== petAtual.ongId) {
    const ongExiste = db.prepare('SELECT id FROM ongs WHERE id = ?').get(ongId);
    if (!ongExiste) {
      return res.status(400).json({ erro: 'A ONG informada (ongId) não existe.' });
    }
  }

  db.prepare(`
    UPDATE pets
    SET nome = ?, especie = ?, porte = ?, idade = ?, status = ?, ongId = ?
    WHERE id = ?
  `).run(nome, especie, porte, idade, status, ongId, id);

  const petAtualizado = db.prepare('SELECT * FROM pets WHERE id = ?').get(id);
  return res.json(petAtualizado);
}

// DELETE pets
export function deletarPet(req, res) {
  const { id } = req.params;
  const result = db.prepare('DELETE FROM pets WHERE id = ?').run(id);

  if (result.changes === 0) {
    return res.status(404).json({ erro: 'Pet não encontrado.' });
  }

  return res.status(204).send();
}