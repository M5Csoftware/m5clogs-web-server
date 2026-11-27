import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { Consignment } from '../models/Consignment';
import { isDbConnected } from '../config/db';

const MOCK_TRACKING_DB: Record<string, any> = {
  'M5C-98421-US': {
    awb: 'M5C-98421-US',
    origin: 'Seoul (Incheon ICN), South Korea',
    destination: 'Mumbai (Nhava Sheva JNPT), India',
    mode: 'Sea Freight',
    status: 'Arrived at Indian Port',
    eta: '28 Nov 2026',
    carrier: 'HMM (Hyundai Merchant Marine)',
    vesselFlight: 'HMM BLESSING V.004E',
    containerNo: 'TGHU9842104',
    weightKg: 2450,
    packagesCount: 180,
    cdscoForm43No: 'COS-IN-2024-8842',
    icegateBillNo: 'INNSA1-BOE-889021',
    checkpoints: [
      {
        date: '27 Nov 2026',
        time: '09:30 AM',
        location: 'Nhava Sheva (JNPT), Mumbai',
        statusText: 'Container discharged onto port CFS apron. CDSCO physical verification scheduled.',
        stage: 'Port Inspection',
        isComplete: true,
      },
      {
        date: '24 Nov 2026',
        time: '04:15 PM',
        location: 'Arabian Sea Maritime Transit',
        statusText: 'Vessel transiting Colombo coastal lane en route to Nhava Sheva.',
        stage: 'Maritime Transit',
        isComplete: true,
      },
      {
        date: '18 Nov 2026',
        time: '11:00 AM',
        location: 'Busan Port Terminal, South Korea',
        statusText: 'Container gated in and loaded on outbound vessel.',
        stage: 'Port Dispatch',
        isComplete: true,
      },
      {
        date: '14 Nov 2026',
        time: '02:00 PM',
        location: 'Seoul Logistics Consolidation Hub',
        statusText: 'Consignment packaged, export custom clearance passed.',
        stage: 'Origin Booking',
        isComplete: true,
      },
    ],
  },
  'M5C-74190-EU': {
    awb: 'M5C-74190-EU',
    origin: 'Incheon Airport (ICN), South Korea',
    destination: 'Indira Gandhi Int Airport (DEL), India',
    mode: 'Air Freight',
    status: 'Customs Cleared',
    eta: '27 Nov 2026',
    carrier: 'Korean Air Cargo (KE503)',
    vesselFlight: 'KE-0503-CARGO',
    weightKg: 420,
    packagesCount: 36,
    cdscoForm43No: 'COS-IN-2024-9102',
    icegateBillNo: 'INDEL4-BOE-442190',
    checkpoints: [
      {
        date: '27 Nov 2026',
        time: '01:45 PM',
        location: 'Delhi Air Cargo Complex (DIAL), New Delhi',
        statusText: 'Out-of-charge granted. Handed over to domestic bonded cold-chain dispatch.',
        stage: 'Out for Delivery',
        isComplete: true,
      },
      {
        date: '26 Nov 2026',
        time: '08:00 AM',
        location: 'Incheon International Airport (ICN)',
        statusText: 'Flight departed from Incheon Cargo Terminal.',
        stage: 'Air Transit',
        isComplete: true,
      },
    ],
  },
};

export async function trackingRoutes(fastify: FastifyInstance) {
  // GET /api/tracking - list all consignments (admin)
  fastify.get('/', async (request: FastifyRequest, reply: FastifyReply) => {
    if (!isDbConnected()) {
      return reply.send({
        success: true,
        notice: 'Database running in mock mode.',
        consignments: Object.values(MOCK_TRACKING_DB),
      });
    }

    try {
      const consignments = await Consignment.find().sort({ updatedAt: -1 });
      return reply.send({ success: true, total: consignments.length, consignments });
    } catch (error: any) {
      reply.status(500).send({ success: false, error: error.message });
    }
  });

  // GET /api/tracking/:awb - track consignment by AWB
  fastify.get('/:awb', async (request: FastifyRequest, reply: FastifyReply) => {
    const { awb } = request.params as { awb: string };
    const queryAwb = awb.trim().toUpperCase();

    if (!isDbConnected()) {
      const match = MOCK_TRACKING_DB[queryAwb];
      if (!match) {
        return reply.status(404).send({
          success: false,
          error: `Tracking number "${queryAwb}" not found. Try demo AWBs: M5C-98421-US or M5C-74190-EU`,
        });
      }
      return reply.send({ success: true, consignment: match });
    }

    try {
      const consignment = await Consignment.findOne({ awb: queryAwb });
      if (!consignment) {
        return reply.status(404).send({
          success: false,
          error: `Consignment with AWB "${queryAwb}" not found.`,
        });
      }
      return reply.send({ success: true, consignment });
    } catch (error: any) {
      reply.status(500).send({ success: false, error: error.message });
    }
  });
}
