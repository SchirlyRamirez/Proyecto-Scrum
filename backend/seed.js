/**
 * Seed: Usuarios y Partidos de ejemplo
 *
 * Crea un usuario administrador, un usuario aficionado de prueba y un par
 * de partidos programados sobre el primer estadio que encuentre en la BD.
 * Ejecuta primero `npm run seed:estadios` para tener un estadio/localidades.
 *
 * Uso: npm run seed
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/database.js';
import Estadio from './models/Estadio.js';
import Usuario from './models/Usuario.js';
import Partido from './models/Partido.js';

dotenv.config();

const USUARIOS = [
  {
    nombre: 'Admin',
    email: 'admin@estadioapp.com',
    contraseña: 'Admin123!',
    rol: 'ADMIN'
  },
  {
    nombre: 'Usuario Demo',
    email: 'demo@estadioapp.com',
    contraseña: 'Demo123!',
    rol: 'AFICIONADO'
  }
];

const diasDesdeHoy = (dias) => {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + dias);
  return fecha;
};

const seed = async () => {
  await connectDB();

  try {
    // Usuarios
    for (const datos of USUARIOS) {
      const existente = await Usuario.findOne({ email: datos.email });
      if (existente) {
        console.log(`ℹ️  Usuario ya existía: ${datos.email}`);
        continue;
      }
      await Usuario.create(datos);
      console.log(`✅ Usuario creado: ${datos.email} (${datos.rol})`);
    }

    // Partidos de ejemplo (requieren al menos un estadio)
    const estadio = await Estadio.findOne();
    if (!estadio) {
      console.log('⚠️  No hay estadios en la BD. Ejecuta primero "npm run seed:estadios".');
    } else {
      const PARTIDOS = [
        {
          equipo_local: 'Once Caldas',
          equipo_visitante: 'Atlético Nacional',
          fecha: diasDesdeHoy(7),
          hora: '20:00',
          estadio: estadio._id,
          precio_base: 30000,
          descripcion: 'Fecha de Liga BetPlay'
        },
        {
          equipo_local: 'Once Caldas',
          equipo_visitante: 'Millonarios',
          fecha: diasDesdeHoy(14),
          hora: '15:30',
          estadio: estadio._id,
          precio_base: 35000,
          descripcion: 'Clásico de mitad de tabla'
        }
      ];

      for (const datos of PARTIDOS) {
        const existente = await Partido.findOne({
          equipo_local: datos.equipo_local,
          equipo_visitante: datos.equipo_visitante,
          fecha: datos.fecha
        });
        if (existente) {
          console.log(`ℹ️  Partido ya existía: ${datos.equipo_local} vs ${datos.equipo_visitante}`);
          continue;
        }
        await Partido.create(datos);
        console.log(`✅ Partido creado: ${datos.equipo_local} vs ${datos.equipo_visitante}`);
      }
    }

    console.log('🌱 Seed completado');
  } catch (error) {
    console.error('❌ Error en el seed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seed();
