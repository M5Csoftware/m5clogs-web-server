import { FastifyInstance } from 'fastify';
import { isDbConnected } from '../config/db';

export async function healthRoutes(fastify: FastifyInstance) {
  fastify.get('/', async () => {
    return {
      status: 'ok',
      service: 'M5 Clogs API Engine',
      description: 'Korea-India Bilateral Logistics & Trade Gateway Server',
      database: isDbConnected() ? 'connected' : 'disconnected (MONGODB_URI empty)',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    };
  });

  fastify.get('/api/health', async () => {
    return {
      status: 'ok',
      uptime: process.uptime(),
      database: isDbConnected() ? 'connected' : 'standalone',
      timestamp: new Date().toISOString(),
    };
  });
}
