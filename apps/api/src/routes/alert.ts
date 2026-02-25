import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const AlertTypeEnum = z.enum(['THRESHOLD', 'ANOMALY', 'PATTERN', 'CUSTOM']);

const AlertSchema = z.object({
  id: z.string(),
  type: AlertTypeEnum,
  condition: z.string(),
  threshold: z.number().optional(),
  isActive: z.boolean(),
  lastTriggered: z.date().optional(),
  userId: z.string(),
  keywordId: z.string()
});

const CreateAlertSchema = AlertSchema.omit({ id: true });
const UpdateAlertSchema = AlertSchema.partial().omit({ id: true });

const ListAlertsQuerySchema = z.object({
  page: z.string().transform(Number).default('1'),
  limit: z.string().transform(Number).default('10'),
  userId: z.string().optional(),
  keywordId: z.string().optional(),
  type: AlertTypeEnum.optional(),
  isActive: z.boolean().optional()
});

const AlertParamsSchema = z.object({
  id: z.string()
});

interface AlertRequest extends FastifyRequest {
  body: z.infer<typeof CreateAlertSchema> | z.infer<typeof UpdateAlertSchema>;
  params: z.infer<typeof AlertParamsSchema>;
  query: z.infer<typeof ListAlertsQuerySchema>;
}

async function auditLog(prisma: PrismaClient, action: string, entityId: string, userId?: string) {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        entityType: 'Alert',
        entityId,
        userId,
        timestamp: new Date()
      }
    });
  } catch (error) {
    console.error('Audit logging failed:', error);
  }
}

async function listAlerts(request: FastifyRequest, reply: FastifyReply, prisma: PrismaClient) {
  try {
    const query = ListAlertsQuerySchema.parse(request.query);
    const { page, limit, userId, keywordId, type, isActive } = query;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (userId) where.userId = userId;
    if (keywordId) where.keywordId = keywordId;
    if (type) where.type = type;
    if (isActive !== undefined) where.isActive = isActive;

    const [alerts, total] = await Promise.all([
      prisma.alert.findMany({
        where,
        include: {
          user: {
            select: { id: true, email: true, name: true }
          },
          keyword: {
            select: { id: true, term: true }
          }
        },
        skip,
        take: limit,
        orderBy: { lastTriggered: 'desc' }
      }),
      prisma.alert.count({ where })
    ]);

    return reply.send({
      data: alerts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({
        error: 'Validation failed',
        details: error.errors
      });
    }
    console.error('Error listing alerts:', error);
    return reply.status(500).send({ error: 'Internal server error' });
  }
}

async function getAlert(request: FastifyRequest, reply: FastifyReply, prisma: PrismaClient) {
  try {
    const { id } = AlertParamsSchema.parse(request.params);

    const alert = await prisma.alert.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, email: true, name: true }
        },
        keyword: {
          select: { id: true, term: true }
        }
      }
    });

    if (!alert) {
      return reply.status(404).send({ error: 'Alert not found' });
    }

    return reply.send({ data: alert });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({
        error: 'Validation failed',
        details: error.errors
      });
    }
    console.error('Error getting alert:', error);
    return reply.status(500).send({ error: 'Internal server error' });
  }
}

async function createAlert(request: FastifyRequest, reply: FastifyReply, prisma: PrismaClient) {
  try {
    const data = CreateAlertSchema.parse(request.body);

    const [userExists, keywordExists] = await Promise.all([
      prisma.user.findUnique({ where: { id: data.userId } }),
      prisma.keyword.findUnique({ where: { id: data.keywordId } })
    ]);

    if (!userExists) {
      return reply.status(400).send({ error: 'User not found' });
    }

    if (!keywordExists) {
      return reply.status(400).send({ error: 'Keyword not found' });
    }

    const alert = await prisma.alert.create({
      data,
      include: {
        user: {
          select: { id: true, email: true, name: true }
        },
        keyword: {
          select: { id: true, term: true }
        }
      }
    });

    await auditLog(prisma, 'CREATE', alert.id, data.userId);

    return reply.status(201).send({ data: alert });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({
        error: 'Validation failed',
        details: error.errors
      });
    }
    console.error('Error creating alert:', error);
    return reply.status(500).send({ error: 'Internal server error' });
  }
}

async function updateAlert(request: FastifyRequest, reply: FastifyReply, prisma: PrismaClient) {
  try {
    const { id } = AlertParamsSchema.parse(request.params);
    const data = UpdateAlertSchema.parse(request.body);

    const existingAlert = await prisma.alert.findUnique({
      where: { id }
    });

    if (!existingAlert) {
      return reply.status(404).send({ error: 'Alert not found' });
    }

    if (data.userId) {
      const userExists = await prisma.user.findUnique({
        where: { id: data.userId }
      });
      if (!userExists) {
        return reply.status(400).send({ error: 'User not found' });
      }
    }

    if (data.keywordId) {
      const keywordExists = await prisma.keyword.findUnique({
        where: { id: data.keywordId }
      });
      if (!keywordExists) {
        return reply.status(400).send({ error: 'Keyword not found' });
      }
    }

    const alert = await prisma.alert.update({
      where: { id },
      data,
      include: {
        user: {
          select: { id: true, email: true, name: true }
        },
        keyword: {
          select: { id: true, term: true }
        }
      }
    });

    await auditLog(prisma, 'UPDATE', id, data.userId || existingAlert.userId);

    return reply.send({ data: alert });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({
        error: 'Validation failed',
        details: error.errors
      });
    }
    console.error('Error updating alert:', error);
    return reply.status(500).send({ error: 'Internal server error' });
  }
}

async function deleteAlert(request: FastifyRequest, reply: FastifyReply, prisma: PrismaClient) {
  try {
    const { id } = AlertParamsSchema.parse(request.params);

    const existingAlert = await prisma.alert.findUnique({
      where: { id }
    });

    if (!existingAlert) {
      return reply.status(404).send({ error: 'Alert not found' });
    }

    await prisma.alert.delete({
      where: { id }
    });

    await auditLog(prisma, 'DELETE', id, existingAlert.userId);

    return reply.status(204).send();
  } catch (error) {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({
        error: 'Validation failed',
        details: error.errors
      });
    }
    console.error('Error deleting alert:', error);
    return reply.status(500).send({ error: 'Internal server error' });
  }
}

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  app.get('/alerts', async (request, reply) => {
    return listAlerts(request, reply, prisma);
  });

  app.get('/alerts/:id', async (request, reply) => {
    return getAlert(request, reply, prisma);
  });

  app.post('/alerts', async (request, reply) => {
    return createAlert(request, reply, prisma);
  });

  app.put('/alerts/:id', async (request, reply) => {
    return updateAlert(request, reply, prisma);
  });

  app.delete('/alerts/:id', async (request, reply) => {
    return deleteAlert(request, reply, prisma);
  });
}