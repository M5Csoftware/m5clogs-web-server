import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import dotenv from 'dotenv';
import { connectDB, closeDB } from './config/db';
import { healthRoutes } from './routes/health.routes';
import { productRoutes } from './routes/product.routes';
import { trackingRoutes } from './routes/tracking.routes';
import { leadRoutes } from './routes/lead.routes';

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || '0.0.0.0';
const JWT_SECRET = process.env.JWT_SECRET || 'm5clogs_jwt_secret_key_2026_super_safe';

const server = Fastify({
  logger: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  },
});

async function main() {
  try {
    // 1. Register CORS
    await server.register(cors, {
      origin: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
      credentials: true,
    });

    // 2. Register JWT
    await server.register(jwt, {
      secret: JWT_SECRET,
      sign: {
        expiresIn: '30d',
      },
    });

    // Centralized Error Handler (guarantees clean JSON errors across all endpoints)
    server.setErrorHandler((error: any, request, reply) => {
      server.log.error(error);
      const statusCode =
        error?.statusCode && error.statusCode >= 400 && error.statusCode < 600
          ? error.statusCode
          : 500;
      reply.status(statusCode).send({
        success: false,
        error: error?.message || 'An unexpected server error occurred.',
      });
    });

    // 3. Register Domain Route Plugins
    await server.register(healthRoutes);
    await server.register(productRoutes, { prefix: '/api/products' });
    await server.register(trackingRoutes, { prefix: '/api/tracking' });
    await server.register(leadRoutes, { prefix: '/api/leads' });

    // 4. Connect Database (skipped gracefully if MONGODB_URI is empty)
    await connectDB();

    // 5. Start Fastify Listener
    await server.listen({ port: PORT, host: HOST });
    console.log(`\n======================================================`);
    console.log(`🚀 M5 Clogs Fastify Server running on http://${HOST}:${PORT}`);
    console.log(`📦 Healthcheck: http://${HOST}:${PORT}/api/health`);
    console.log(`🛍️ Products API: http://${HOST}:${PORT}/api/products`);
    console.log(`🚢 Tracking API: http://${HOST}:${PORT}/api/tracking`);
    console.log(`📬 Leads API:    http://${HOST}:${PORT}/api/leads`);
    console.log(`======================================================\n`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
}

// Graceful termination
const shutdown = async () => {
  console.log('\n[Server] Shutting down gracefully...');
  await server.close();
  await closeDB();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

main();
