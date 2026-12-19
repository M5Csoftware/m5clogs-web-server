import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import dotenv from 'dotenv';
import { connectDB, closeDB } from './config/db';
import { healthRoutes } from './routes/health.routes';
import { submissionsRoutes } from './routes/submissions.routes';
import { adminRoutes } from './routes/admin.routes';
import { blogsRoutes } from './routes/blogs.routes';

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || '0.0.0.0';

const server = Fastify({
  logger: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  },
});

async function main() {
  try {
    await server.register(cors, {
      origin: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
      credentials: true,
    });

    await server.register(jwt, {
      secret: process.env.JWT_SECRET || 'm5clogs_jwt_secret_key_2026_super_safe',
    });

    await connectDB();
    await server.register(healthRoutes);
    await server.register(submissionsRoutes);
    await server.register(adminRoutes);
    await server.register(blogsRoutes);

    await server.listen({ port: PORT, host: HOST });
    server.log.info(`Server running on http://${HOST}:${PORT}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
}

const shutdown = async () => {
  await server.close();
  await closeDB();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

main();
