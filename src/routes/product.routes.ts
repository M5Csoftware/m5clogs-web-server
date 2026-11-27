import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { Product } from '../models/Product';
import { isDbConnected } from '../config/db';

const MOCK_PRODUCTS = [
  {
    id: 'PRD-SKN-101',
    sku: 'SKN-1004-AMP-100',
    name: 'Madagascar Centella Asiatica Ampoule 100ml',
    koreanName: '마다가스카르 센텔라 앰플 100ml',
    brand: 'Skin1004',
    category: 'skincare-beauty',
    subCategory: 'Serums & Essences',
    tradePrice: 780,
    mrp: 1550,
    stock: 420,
    stockStatus: 'in_stock',
    complianceStatus: 'CDSCO Form 43 Registered',
    status: 'active',
  },
  {
    id: 'PRD-FNB-201',
    sku: 'SAM-BUL-CRB-130',
    name: 'Buldak Carbonara Hot Chicken Flavor Ramen (130g × 5 pk)',
    koreanName: '삼양 불닭볶음면 까르보 (130g × 5입)',
    brand: 'Samyang',
    category: 'food-beverages',
    subCategory: 'Korean Instant Noodles',
    tradePrice: 380,
    mrp: 675,
    stock: 820,
    stockStatus: 'in_stock',
    complianceStatus: 'FSSAI Green Dot (Veg)',
    status: 'active',
  },
];

export async function productRoutes(server: FastifyInstance) {
  const checkDb = (reply: FastifyReply): boolean => {
    if (!isDbConnected()) {
      reply.status(503).send({
        success: false,
        error: 'Database not connected. Please configure MONGODB_URI in .env.',
      });
      return false;
    }
    return true;
  };

  // 1. GET /api/products - list all products with filtering & search
  server.get('/', async (request: FastifyRequest, reply: FastifyReply) => {
    if (!isDbConnected()) {
      return reply.send({
        success: true,
        notice: 'MongoDB is in standalone mode (MONGODB_URI is empty). Showing demo items.',
        total: MOCK_PRODUCTS.length,
        products: MOCK_PRODUCTS,
      });
    }

    try {
      const query = request.query as {
        category?: string;
        subCategory?: string;
        stockStatus?: string;
        complianceStatus?: string;
        status?: string;
        featured?: string;
        search?: string;
      };

      const filter: any = {};

      if (query.category && query.category !== 'all') {
        filter.category = query.category;
      }
      if (query.subCategory && query.subCategory !== 'all') {
        filter.subCategory = query.subCategory;
      }
      if (query.stockStatus && query.stockStatus !== 'all') {
        filter.stockStatus = query.stockStatus;
      }
      if (query.complianceStatus && query.complianceStatus !== 'all') {
        filter.complianceStatus = query.complianceStatus;
      }
      if (query.status && query.status !== 'all') {
        filter.status = query.status;
      }
      if (query.featured === 'true') {
        filter.featured = true;
      }

      if (query.search) {
        const regex = new RegExp(query.search, 'i');
        filter.$or = [
          { name: regex },
          { koreanName: regex },
          { brand: regex },
          { sku: regex },
          { hsnCode: regex },
          { subCategory: regex },
        ];
      }

      const products = await Product.find(filter).sort({ createdAt: -1 }).lean();

      return {
        success: true,
        count: products.length,
        data: products,
      };
    } catch (err: any) {
      return reply.status(500).send({ success: false, error: err.message });
    }
  });

  // 2. GET /api/products/:id - single product by MongoDB ID or SKU
  server.get('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    if (!checkDb(reply)) return;

    try {
      const { id } = request.params;
      const product = (await Product.findById(id).lean()) || (await Product.findOne({ sku: id.toUpperCase() }).lean());

      if (!product) {
        return reply.status(404).send({ success: false, error: 'Product not found.' });
      }

      return { success: true, data: product };
    } catch (err: any) {
      return reply.status(500).send({ success: false, error: err.message });
    }
  });

  // 3. POST /api/products - create new product
  server.post('/', async (request: FastifyRequest, reply: FastifyReply) => {
    if (!checkDb(reply)) return;

    try {
      const body: any = request.body;
      if (!body.name || !body.brand || !body.category) {
        return reply.status(400).send({
          success: false,
          error: 'name, brand, and category are required fields.',
        });
      }

      // Generate SKU if not provided
      const sku =
        body.sku?.trim().toUpperCase() ||
        `${body.brand.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`;

      const newProduct = await Product.create({
        ...body,
        sku,
      });

      return reply.status(201).send({
        success: true,
        message: 'Product created successfully.',
        data: newProduct,
      });
    } catch (err: any) {
      if (err.code === 11000) {
        return reply.status(409).send({ success: false, error: 'Product with this SKU already exists.' });
      }
      return reply.status(500).send({ success: false, error: err.message });
    }
  });

  // 4. PUT /api/products/:id - update product
  server.put('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    if (!checkDb(reply)) return;

    try {
      const { id } = request.params;
      const body: any = request.body;

      const product = await Product.findByIdAndUpdate(id, body, {
        new: true,
        runValidators: true,
      });

      if (!product) {
        return reply.status(404).send({ success: false, error: 'Product not found.' });
      }

      return {
        success: true,
        message: 'Product updated successfully.',
        data: product,
      };
    } catch (err: any) {
      return reply.status(500).send({ success: false, error: err.message });
    }
  });

  // 5. DELETE /api/products/:id - delete product
  server.delete('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    if (!checkDb(reply)) return;

    try {
      const { id } = request.params;
      const product = await Product.findByIdAndDelete(id);

      if (!product) {
        return reply.status(404).send({ success: false, error: 'Product not found.' });
      }

      return { success: true, message: 'Product deleted successfully.' };
    } catch (err: any) {
      return reply.status(500).send({ success: false, error: err.message });
    }
  });

  // 6. POST /api/products/:id/duplicate - clone SKU
  server.post('/:id/duplicate', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    if (!checkDb(reply)) return;

    try {
      const { id } = request.params;
      const source = await Product.findById(id).lean();

      if (!source) {
        return reply.status(404).send({ success: false, error: 'Source product not found.' });
      }

      const { _id, createdAt, updatedAt, __v, ...cloneData }: any = source;
      const clone = await Product.create({
        ...cloneData,
        name: `${cloneData.name} (Copy)`,
        sku: `${cloneData.sku}-CPY-${Date.now().toString().slice(-4)}`,
        status: 'draft',
      });

      return reply.status(201).send({
        success: true,
        message: 'Product duplicated successfully.',
        data: clone,
      });
    } catch (err: any) {
      return reply.status(500).send({ success: false, error: err.message });
    }
  });

  // 7. POST /api/products/bulk-status - bulk update status
  server.post('/bulk-status', async (request: FastifyRequest, reply: FastifyReply) => {
    if (!checkDb(reply)) return;

    try {
      const { ids, status }: any = request.body;
      if (!Array.isArray(ids) || !status) {
        return reply.status(400).send({ success: false, error: 'ids array and status are required.' });
      }

      const result = await Product.updateMany({ _id: { $in: ids } }, { status });
      return { success: true, modifiedCount: result.modifiedCount };
    } catch (err: any) {
      return reply.status(500).send({ success: false, error: err.message });
    }
  });

  // 8. POST /api/products/bulk-delete - bulk delete
  server.post('/bulk-delete', async (request: FastifyRequest, reply: FastifyReply) => {
    if (!checkDb(reply)) return;

    try {
      const { ids }: any = request.body;
      if (!Array.isArray(ids)) {
        return reply.status(400).send({ success: false, error: 'ids array is required.' });
      }

      const result = await Product.deleteMany({ _id: { $in: ids } });
      return { success: true, deletedCount: result.deletedCount };
    } catch (err: any) {
      return reply.status(500).send({ success: false, error: err.message });
    }
  });
}
