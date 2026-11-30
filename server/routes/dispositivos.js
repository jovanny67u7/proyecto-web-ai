const crypto = require('crypto');
const express = require('express');
const prisma = require('../db');
const { verificarToken, autorizarRoles } = require('../middlewares/auth');
const { hashToken, desconectarDispositivo, dispositivoConectado } = require('../realtime/reloj');

const router = express.Router();
router.use(verificarToken, autorizarRoles('ADMIN'));

router.get('/', async (req, res) => {
  try {
    const dispositivos = await prisma.dispositivo.findMany({
      select: { id: true, nombre: true, activo: true, creadoEn: true, ultimaConexion: true },
      orderBy: { id: 'asc' },
    });
    return res.json(dispositivos.map((d) => ({ ...d, conectado: dispositivoConectado(d.id) })));
  } catch (error) {
    console.error('Error en GET /api/dispositivos:', error);
    return res.status(500).json({ error: 'Error al consultar los dispositivos.' });
  }
});

// El token solo se muestra en esta respuesta; en la base queda su hash.
router.post('/', async (req, res) => {
  const nombre = String(req.body?.nombre || '').trim();
  if (nombre.length < 2) return res.status(400).json({ error: 'El nombre del dispositivo es obligatorio.' });
  try {
    const token = crypto.randomBytes(32).toString('base64url');
    const dispositivo = await prisma.dispositivo.create({ data: { nombre, tokenHash: hashToken(token) } });
    return res.status(201).json({ id: dispositivo.id, nombre: dispositivo.nombre, token });
  } catch (error) {
    console.error('Error en POST /api/dispositivos:', error);
    return res.status(500).json({ error: 'Error al registrar el dispositivo.' });
  }
});

router.patch('/:id/revocar', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Id inválido.' });
  try {
    const { count } = await prisma.dispositivo.updateMany({ where: { id }, data: { activo: false } });
    if (!count) return res.status(404).json({ error: 'El dispositivo no existe.' });
    desconectarDispositivo(id);
    return res.json({ mensaje: 'Dispositivo revocado.' });
  } catch (error) {
    console.error('Error en PATCH /api/dispositivos/:id/revocar:', error);
    return res.status(500).json({ error: 'Error al revocar el dispositivo.' });
  }
});

module.exports = router;
