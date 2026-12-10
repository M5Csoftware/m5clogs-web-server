import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { Lead } from '../models/Lead';
import { isDbConnected } from '../config/db';

export async function leadRoutes(fastify: FastifyInstance) {
  // GET /api/leads - list all leads
  fastify.get('/', async (request: FastifyRequest, reply: FastifyReply) => {
    const query = request.query as {
      type?: string;
      status?: string;
      search?: string;
    };

    if (!isDbConnected()) {
      return reply.send({
        success: true,
        notice: 'MongoDB is in standalone mode. To persist live leads to DB, set MONGODB_URI in .env.',
        leads: [],
      });
    }

    try {
      const filter: any = {};
      if (query.type) filter.leadType = query.type;
      if (query.status && query.status !== 'All') filter.status = query.status;

      if (query.search) {
        const regex = new RegExp(query.search, 'i');
        filter.$or = [
          { name: regex },
          { email: regex },
          { company: regex },
          { city: regex },
        ];
      }

      const leads = await Lead.find(filter).sort({ createdAt: -1 });
      return reply.send({ success: true, total: leads.length, leads });
    } catch (error: any) {
      reply.status(500).send({ success: false, error: error.message });
    }
  });

  // POST /api/leads/contact - public contact form
  fastify.post('/contact', async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as any;
    if (!body?.email || !body?.message) {
      return reply.status(400).send({ success: false, error: 'Email and message are required.' });
    }

    if (!isDbConnected()) {
      return reply.send({
        success: true,
        message: 'Inquiry received (mock acknowledgment).',
        lead: { ...body, id: `CNT-MOCK-${Date.now()}` },
      });
    }

    try {
      const lead = await Lead.create({
        leadType: 'contact',
        name: body.name,
        company: body.company,
        email: body.email,
        phone: body.phone,
        topic: body.topic || 'General inquiry',
        message: body.message,
        source: body.source || 'Contact Page Form',
      });

      return reply.status(201).send({ success: true, message: 'Inquiry received successfully.', lead });
    } catch (error: any) {
      reply.status(500).send({ success: false, error: error.message });
    }
  });

  // POST /api/leads/partnership - wholesale & distribution form
  fastify.post('/partnership', async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as any;
    if (!body?.email || !body?.company) {
      return reply.status(400).send({ success: false, error: 'Company and email are required.' });
    }

    if (!isDbConnected()) {
      return reply.send({
        success: true,
        message: 'Partnership request received (mock acknowledgment).',
        lead: { ...body, id: `PRT-MOCK-${Date.now()}` },
      });
    }

    try {
      const lead = await Lead.create({
        leadType: 'partnership',
        name: body.name,
        company: body.company,
        email: body.email,
        phone: body.phone,
        city: body.city,
        bizType: body.bizType,
        categories: body.categories || [],
        enquiryType: body.enquiryType || 'Wholesale Catalogue',
        message: body.details,
        source: 'Partnership Page Form',
      });

      return reply.status(201).send({ success: true, message: 'Partnership lead logged.', lead });
    } catch (error: any) {
      reply.status(500).send({ success: false, error: error.message });
    }
  });

  // POST /api/leads/newsletter - newsletter subscription
  fastify.post('/newsletter', async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as any;
    if (!body?.email) {
      return reply.status(400).send({ success: false, error: 'Email is required.' });
    }

    if (!isDbConnected()) {
      return reply.send({
        success: true,
        message: 'Subscribed to Korean trade advisories.',
        email: body.email,
      });
    }

    try {
      const existing = await Lead.findOne({ leadType: 'newsletter', email: body.email.toLowerCase() });
      if (existing) {
        return reply.send({ success: true, message: 'Email is already subscribed.', lead: existing });
      }

      const lead = await Lead.create({
        leadType: 'newsletter',
        email: body.email,
        source: body.source || 'Website Footer',
      });

      return reply.status(201).send({ success: true, message: 'Subscribed successfully.', lead });
    } catch (error: any) {
      reply.status(500).send({ success: false, error: error.message });
    }
  });

  // PATCH /api/leads/:id/status - update lead status
  fastify.patch('/:id/status', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const { status } = request.body as { status: string };

    if (!isDbConnected()) {
      return reply.send({ success: true, message: `Mock status updated to ${status}` });
    }

    try {
      const updated = await Lead.findByIdAndUpdate(id, { status }, { new: true });
      if (!updated) return reply.status(404).send({ success: false, error: 'Lead not found' });
      return reply.send({ success: true, lead: updated });
    } catch (error: any) {
      reply.status(500).send({ success: false, error: error.message });
    }
  });

  // DELETE /api/leads/:id - delete a lead
  fastify.delete('/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };

    if (!isDbConnected()) {
      return reply.send({ success: true, message: 'Mock lead deleted' });
    }

    try {
      const deleted = await Lead.findByIdAndDelete(id);
      if (!deleted) return reply.status(404).send({ success: false, error: 'Lead not found' });
      return reply.send({ success: true });
    } catch (error: any) {
      reply.status(500).send({ success: false, error: error.message });
    }
  });
}
