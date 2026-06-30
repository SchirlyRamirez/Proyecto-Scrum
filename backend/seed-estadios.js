/**
 * Seed: Estadios y Localidades
 *
 * Crea un estadio base con sus localidades (zonas) para poder probar
 * la disponibilidad de sillas y el flujo de compra/reserva.
 *
 * Uso: npm run seed:estadios
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/database.js';
import Estadio from './models/Estadio.js';
import Localidad from './models/Localidad.js';

dotenv.config();

const ESTADIO = {
  nombre: 'Estadio Palogrande',
  capacidad_total: 28000
};

const LOCALIDADES = [
  { nombre: 'Norte', filas: 10, columnas: 20, precio_base: 30000 },
  { nombre: 'Sur', filas: 10, columnas: 20, precio_base: 30000 },
  { nombre: 'Occidental', filas: 15, columnas: 25, precio_base: 60000 },
  { nombre: 'Oriental Preferencial', filas: 12, columnas: 20, precio_base: 90000 },
  { nombre: 'Palco VIP', filas: 5, columnas: 10, precio_base: 150000 }
];

const seed = async () => {
  await connectDB();

  try {
    let estadio = await Estadio.findOne({ nombre: ESTADIO.nombre });
    if (!estadio) {
      estadio = await Estadio.create(ESTADIO);
      console.log(`✅ Estadio creado: ${estadio.nombre}`);
    } else {
      console.log(`ℹ️  Estadio ya existía: ${estadio.nombre}`);
    }

    for (const loc of LOCALIDADES) {
      const existente = await Localidad.findOne({ nombre: loc.nombre, estadio: estadio._id });
      if (existente) {
        console.log(`ℹ️  Localidad ya existía: ${loc.nombre}`);
        continue;
      }
      await Localidad.create({ ...loc, estadio: estadio._id });
      console.log(`✅ Localidad creada: ${loc.nombre} ($${loc.precio_base})`);
    }

    console.log('🌱 Seed de estadios y localidades completado');
  } catch (error) {
    console.error('❌ Error en el seed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seed();
