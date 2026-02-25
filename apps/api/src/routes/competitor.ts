import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const CompetitorSchema = z.object({
  id: z.string(),
  domain: z.string(),
  name: z.string(),
  isActive: z.boolean(),
  addedAt: z.date(),
  projectId: z.string().optional(),
});

const CreateCompetitorSchema = z.object({
  domain: z.string().min(1),
  name: z.string().min(1),
  isActive: z.boolean(),
  projectId: z.string().optional(),
});

const UpdateCompetitorSchema = z.object({
  domain: z.string().min(1).optional(),
  name: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
  projectId: z.string().optional(),
});

const ParamsSchema = z.object({
  id: z.string(),
});

const QuerySchema = z.object({
  projectId: z.string().optional(),
  isActive: z.boolean().optional(),
  limit: z.number().int().positive().max(100).default(50).optional(),
  offset: z.number().int().min(0).default(0).optional(),
});

interface AuditLog {
  action: string;
  entity: string;
  entityId: string;
  userId?: string;
  data: any;
  timestamp: Date;
}

async function logAudit(prisma: PrismaClient, log: AuditLog) {
  try {
    await prisma.auditLog.create({
      data: log,
    });
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
}

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  // List competitors
  app.get('/competitors', {
    schema: {
      querystring: QuerySchema,
    },
  }, async (request, reply) => {
    try {
      const query = request.query as z.infer<typeof QuerySchema>;
      
      const where: any = {};
      if (query.projectId) where.projectId = query.projectId;
      if (query.isActive !== undefined) where.isActive = query.isActive;

      const competitors = await prisma.competitor.findMany({
        where,
        include: {
          project: true,
          competitorRanks: true,
        },
        take: query.limit || 50,
        skip: query.offset || 0,
        orderBy: { addedAt: 'desc' },
      });

      const total = await prisma.competitor.count({ where });

      return {
        data: competitors,
        meta: {
          total,
          limit: query.limit || 50,
          offset: query.offset || 0,
        },
      };
    } catch (error) {
      app.log.error('Failed to list competitors:', error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get competitor by ID
  app.get('/competitors/:id', {
    schema: {
      params: ParamsSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof ParamsSchema>;

      const competitor = await prisma.competitor.findUnique({
        where: { id },
        include: {
          project: true,
          competitorRanks: true,
        },
      });

      if (!competitor) {
        return reply.status(404).send({ error: 'Competitor not found' });
      }

      return { data: competitor };
    } catch (error) {
      app.log.error('Failed to get competitor:', error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create competitor
  app.post('/competitors', {
    schema: {
      body: CreateCompetitorSchema,
    },
  }, async (request, reply) => {
    try {
      const body = request.body as z.infer<typeof CreateCompetitorSchema>;

      // Check if project exists if projectId is provided
      if (body.projectId) {
        const project = await prisma.project.findUnique({
          where: { id: body.projectId },
        });
        if (!project) {
          return reply.status(400).send({ error: 'Project not found' });
        }
      }

      const competitor = await prisma.competitor.create({
        data: {
          ...body,
          addedAt: new Date(),
        },
        include: {
          project: true,
          competitorRanks: true,
        },
      });

      await logAudit(prisma, {
        action: 'CREATE',
        entity: 'Competitor',
        entityId: competitor.id,
        userId: (request as any).user?.id,
        data: competitor,
        timestamp: new Date(),
      });

      return reply.status(201).send({ data: competitor });
    } catch (error) {
      app.log.error('Failed to create competitor:', error);
      if (error.code === 'P2002') {
        return reply.status(400).send({ error: 'Competitor with this domain already exists' });
      }
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update competitor
  app.put('/competitors/:id', {
    schema: {
      params: ParamsSchema,
      body: UpdateCompetitorSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof ParamsSchema>;
      const body = request.body as z.infer<typeof UpdateCompetitorSchema>;

      // Check if competitor exists
      const existingCompetitor = await prisma.competitor.findUnique({
        where: { id },
      });
      if (!existingCompetitor) {
        return reply.status(404).send({ error: 'Competitor not found' });
      }

      // Check if project exists if projectId is provided
      if (body.projectId) {
        const project = await prisma.project.findUnique({
          where: { id: body.projectId },
        });
        if (!project) {
          return reply.status(400).send({ error: 'Project not found' });
        }
      }

      const competitor = await prisma.competitor.update({
        where: { id },
        data: body,
        include: {
          project: true,
          competitorRanks: true,
        },
      });

      await logAudit(prisma, {
        action: 'UPDATE',
        entity: 'Competitor',
        entityId: competitor.id,
        userId: (request as any).user?.id,
        data: { before: existingCompetitor, after: competitor },
        timestamp: new Date(),
      });

      return { data: competitor };
    } catch (error) {
      app.log.error('Failed to update competitor:', error);
      if (error.code === 'P2002') {
        return reply.status(400).send({ error: 'Competitor with this domain already exists' });
      }
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete competitor
  app.delete('/competitors/:id', {
    schema: {
      params: ParamsSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof ParamsSchema>;

      // Check if competitor exists
      const existingCompetitor = await prisma.competitor.findUnique({
        where: { id },
        include: {
          competitorRanks: true,
        },
      });
      if (!existingCompetitor) {
        return reply.status(404).send({ error: 'Competitor not found' });
      }

      // Delete related competitor ranks first
      await prisma.competitorRank.deleteMany({
        where: { competitorId: id },
      });

      // Delete competitor
      await prisma.competitor.delete({
        where: { id },
      });

      await logAudit(prisma, {
        action: 'DELETE',
        entity: 'Competitor',
        entityId: id,
        userId: (request as any).user?.id,
        data: existingCompetitor,
        timestamp: new Date(),
      });

      return reply.status(204).send();
    } catch (error) {
      app.log.error('Failed to delete competitor:', error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });
}