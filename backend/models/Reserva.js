import mongoose from 'mongoose';

const reservaSchema = new mongoose.Schema({
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  partido: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Partido',
    required: true
  },
  silla: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Silla',
    required: true
  },
  fecha_reserva: {
    type: Date,
    default: Date.now
  },
  fecha_expiracion: {
    type: Date,
    required: true
  },
  estado: {
    type: String,
    enum: ['PENDIENTE', 'CONFIRMADA', 'CANCELADA'],
    default: 'PENDIENTE'
  }
}, {
  timestamps: true
});

// Índice para expirar reservas automáticamente
reservaSchema.index({ fecha_expiracion: 1 }, { expireAfterSeconds: 0 });

// Evitar que dos personas reserven la misma silla para el mismo partido al
// mismo tiempo (condición de carrera). Se usan dos índices parciales porque
// MongoDB no admite $in en partialFilterExpression.
reservaSchema.index(
  { silla: 1, partido: 1 },
  { unique: true, partialFilterExpression: { estado: 'PENDIENTE' } }
);
reservaSchema.index(
  { silla: 1, partido: 1 },
  { unique: true, partialFilterExpression: { estado: 'CONFIRMADA' } }
);

export default mongoose.model('Reserva', reservaSchema);
