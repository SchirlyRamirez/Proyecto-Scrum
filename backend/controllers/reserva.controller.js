import Reserva from '../models/Reserva.js';
import Boleta from '../models/Boleta.js';
import Silla from '../models/Silla.js';
import Pago from '../models/Pago.js';
import Localidad from '../models/Localidad.js';
import { AppError } from '../middleware/errorHandler.js';

// @desc    Crear una reserva (15 minutos)
// @route   POST /api/reservar
// @access  Private
export const crearReserva = async (req, res, next) => {
  try {
    const { partido, zona, fila, numero } = req.body;

    if (!partido || !zona || fila === undefined || numero === undefined) {
      throw new AppError('Faltan datos requeridos: partido, zona, fila, numero', 400);
    }

    // Buscar localidad por nombre
    const localidad = await Localidad.findOne({ nombre: zona });
    if (!localidad) {
      throw new AppError('Localidad no encontrada', 404);
    }

    // Buscar o crear silla
    let silla = await Silla.findOne({ 
      columna: numero, 
      fila, 
      localidad: localidad._id 
    });

    if (!silla) {
      silla = await Silla.create({
        columna: numero,
        fila,
        localidad: localidad._id
      });
    }

    // Verificar que no exista reserva o boleta activa para esta silla en este partido
    const reservaExistente = await Reserva.findOne({
      silla: silla._id,
      partido,
      estado: { $in: ['PENDIENTE', 'CONFIRMADA'] }
    });

    const boletaExistente = await Boleta.findOne({
      silla: silla._id,
      partido,
      estado: 'ACTIVA'
    });

    if (reservaExistente || boletaExistente) {
      throw new AppError('La silla no está disponible', 400);
    }

    // Calcular fecha de expiración (15 minutos)
    const fechaExpiracion = new Date(Date.now() + 15 * 60 * 1000);

    // Crear reserva. El índice único parcial en el modelo es la garantía
    // real contra condiciones de carrera (dos compras simultáneas para la
    // misma silla); si ocurre, Mongo lanza un error de clave duplicada.
    let reserva;
    try {
      reserva = await Reserva.create({
        usuario: req.user.id,
        partido,
        silla: silla._id,
        fecha_expiracion: fechaExpiracion
      });
    } catch (err) {
      if (err.code === 11000) {
        throw new AppError('La silla no está disponible', 400);
      }
      throw err;
    }

    res.status(201).json({
      success: true,
      reserva: await reserva.populate(['partido', 'silla'])
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Comprar boleta directamente
// @route   POST /api/comprar
// @access  Private
export const comprarBoleta = async (req, res, next) => {
  try {
    const { partido, zona, fila, numero, metodo_pago } = req.body;

    if (!partido || !zona || fila === undefined || numero === undefined || !metodo_pago) {
      throw new AppError('Faltan datos requeridos: partido, zona, fila, numero, metodo_pago', 400);
    }

    const metodoPagoValido = ['TARJETA', 'NEQUI', 'PSE'];
    if (!metodoPagoValido.includes(metodo_pago.toUpperCase())) {
      throw new AppError(`Método de pago inválido. Usa uno de: ${metodoPagoValido.join(', ')}`, 400);
    }

    // Buscar localidad
    const localidad = await Localidad.findOne({ nombre: zona });
    if (!localidad) {
      throw new AppError('Localidad no encontrada', 404);
    }

    // Buscar o crear silla
    let silla = await Silla.findOne({ 
      columna: numero, 
      fila, 
      localidad: localidad._id 
    });

    if (!silla) {
      silla = await Silla.create({
        columna: numero,
        fila,
        localidad: localidad._id
      });
    }

    // Verificar que no exista reserva o boleta activa para esta silla en este partido
    const reservaExistente = await Reserva.findOne({
      silla: silla._id,
      partido,
      estado: { $in: ['PENDIENTE', 'CONFIRMADA'] }
    });

    const boletaExistente = await Boleta.findOne({
      silla: silla._id,
      partido,
      estado: 'ACTIVA'
    });

    if (reservaExistente || boletaExistente) {
      throw new AppError('La silla no está disponible', 400);
    }

    // Crear pago
    const pago = await Pago.create({
      monto: localidad.precio_base,
      metodo_pago: metodo_pago.toUpperCase(),
      estado: 'EXITOSO',
      referencia_pago: `REF-${Date.now()}`
    });

    // Crear boleta. El índice único parcial del modelo es la garantía real
    // contra dos compras simultáneas para la misma silla.
    let boleta;
    try {
      boleta = await Boleta.create({
        usuario: req.user.id,
        partido,
        silla: silla._id,
        pago: pago._id,
        codigo_qr: `QR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      });
    } catch (err) {
      if (err.code === 11000) {
        // Revertir el pago ya creado, ya que la silla no se pudo vender
        await Pago.findByIdAndUpdate(pago._id, { estado: 'FALLIDO' });
        throw new AppError('La silla no está disponible', 400);
      }
      throw err;
    }

    // Actualizar referencia de pago
    pago.boleta = boleta._id;
    await pago.save();

    res.status(201).json({
      success: true,
      boleta: await boleta.populate(['partido', 'silla', 'pago'])
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Obtener historial de boletas
// @route   GET /api/historial
// @access  Private
export const getHistorial = async (req, res, next) => {
  try {
    const boletas = await Boleta.find({ usuario: req.user.id })
      .populate({
        path: 'partido',
        populate: { path: 'estadio' }
      })
      .populate({
        path: 'silla',
        populate: { path: 'localidad' }
      })
      .sort({ fecha_compra: -1 });

    // Calcular precio_total para cada boleta
    const boletasConPrecio = boletas.map(boleta => {
      const boletaObj = boleta.toObject();
      boletaObj.precio_total = boleta.silla?.localidad?.precio_base || 0;
      return boletaObj;
    });

    res.json(boletasConPrecio);
  } catch (error) {
    next(error);
  }
};

// @desc    Cancelar boleta
// @route   PATCH /api/cancelar/:id
// @access  Private
export const cancelarBoleta = async (req, res, next) => {
  try {
    const boleta = await Boleta.findById(req.params.id);

    if (!boleta) {
      throw new AppError('Boleta no encontrada', 404);
    }

    // Verificar que la boleta pertenece al usuario
    if (boleta.usuario.toString() !== req.user.id) {
      throw new AppError('No autorizado', 403);
    }

    // Verificar que la boleta esté activa
    if (boleta.estado !== 'ACTIVA') {
      throw new AppError('La boleta no puede ser cancelada', 400);
    }

    // Actualizar boleta
    boleta.estado = 'CANCELADA';
    await boleta.save();

    res.json({
      success: true,
      message: 'Boleta cancelada exitosamente'
    });
  } catch (error) {
    next(error);
  }
};
