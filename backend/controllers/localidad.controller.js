import Localidad from '../models/Localidad.js';
import { AppError } from '../middleware/errorHandler.js';

// @desc    Obtener localidades por estadio
// @route   GET /api/localidades?estadio=:id
// @access  Public
export const getLocalidadesPorEstadio = async (req, res, next) => {
  try {
    const { estadio } = req.query;

    if (!estadio) {
      throw new AppError('Se requiere el ID del estadio', 400);
    }

    const localidades = await Localidad.find({ estadio })
      .populate('estadio')
      .sort({ nombre: 1 });

    res.json(localidades);
  } catch (error) {
    next(error);
  }
};
