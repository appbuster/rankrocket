import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const CompetitorRankCreateSchema = z.object({
  id: z.string(),
  keyword: z.string(),
  rank: z.number().optional(),
  url: z.string().optional(),
  checkedAt: z.string().datetime(),
  competitorId: z.string()
});

const CompetitorRankUpdateSchema = z.object({
  keyword: z.string().optional(),
  rank: z.number().optional(),
  url: z.string().optional(),
  checkedAt: z.string().datetime().optional(),
  competitorId: z.string().optional()
});

const CompetitorRankQuerySchema = z.object({
  page: z.string().transform(Number).default('1'),
  limit: z.string().transform(Number).default('10'),
  keyword: z.string().optional(),
  competitorId: z.string().optional()
});

const CompetitorRankParamsSchema = z.object({
  id: z.string()
});

type CompetitorRankCreate = z.infer<typeof CompetitorRankCreateSchema>;
type CompetitorRankUpdate = z.infer<typeof CompetitorRankUpdateSchema>;
type CompetitorRankQuery = z.infer<typeof CompetitorRankQuerySchema>;
type CompetitorRankParams = z.infer<typeof CompetitorRankParamsSchema>;

const logAudit = async (prisma: PrismaClient, action: string, entityId: string, data?: any) => {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        entityType: 'CompetitorRank',
        entityId,
        data: data ? JSON.stringify(data) : null,
        timestamp: new Date()
      }
    });
  } catch (error) {
    console.error('Audit logging failed:', error);
  }
};

export const register: FastifyPluginAsync = async (app: FastifyInstance) => {
  const prisma = app.prisma as PrismaClient;

  // List CompetitorRanks
  app.get<{
    Querystring: CompetitorRankQuery;
  }>('/competitor-ranks', {
    schema: {
      querystring: CompetitorRankQuerySchema
    }
  }, async (request, reply) => {
    try {
      const { page, limit, keyword, competitorId } = request.query;
      const skip = (page - 1) * limit;

      const where: any = {};
      if (keyword) {
        where.keyword = { contains: keyword, mode: 'insensitive' };
      }
      if (competitorId) {
        where.competitorId = competitorId;
      }

      const [competitorRanks, total] = await Promise.all([
        prisma.competitorRank.findMany({
          where,
          skip,
          take: limit,
          include: {
            competitor: true
          },
          orderBy: { checkedAt: 'desc' }
        }),
        prisma.competitorRank.count({ where })
      ]);

      reply.send({
        data: competitorRanks,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      app.log.error(error);
      reply.status(500).send({ error: 'Failed to fetch competitor ranks' });
    }
  });

  // Get CompetitorRank by ID
  app.get<{
    Params: CompetitorRankParams;
  }>('/competitor-ranks/:id', {
    schema: {
      params: CompetitorRankParamsSchema
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params;

      const competitorRank = await prisma.competitorRank.findUnique({
        where: { id },
        include: {
          competitor: true
        }
      });

      if (!competitorRank) {
        return reply.status(404).send({ error: 'CompetitorRank not found' });
      }

      reply.send({ data: competitorRank });
    } catch (error) {
      app.log.error(error);
      reply.status(500).send({ error: 'Failed to fetch competitor rank' });
    }
  });

  // Create CompetitorRank
  app.post<{
    Body: CompetitorRankCreate;
  }>('/competitor-ranks', {
    schema: {
      body: CompetitorRankCreateSchema
    }
  }, async (request, reply) => {
    try {
      const data = request.body;

      // Verify competitor exists
      const competitor = await prisma.competitor.findUnique({
        where: { id: data.competitorId }
      });

      if (!competitor) {
        return reply.status(400).send({ error: 'Competitor not found' });
      }

      const competitorRank = await prisma.competitorRank.create({
        data: {
          ...data,
          checkedAt: new Date(data.checkedAt)
        },
        include: {
          competitor: true
        }
      });

      await logAudit(prisma, 'CREATE', competitorRank.id, data);

      reply.status(201).send({ data: competitorRank });
    } catch (error) {
      app.log.error(error);
      if (error.code === 'P2002') {
        reply.status(409).send({ error: 'CompetitorRank with this ID already exists' });
      } else {
        reply.status(500).send({ error: 'Failed to create competitor rank' });
      }
    }
  });

  // Update CompetitorRank
  app.put<{
    Params: CompetitorRankParams;
    Body: CompetitorRankUpdate;
  }>('/competitor-ranks/:id', {
    schema: {
      params: CompetitorRankParamsSchema,
      body: CompetitorRankUpdateSchema
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params;
      const data = request.body;

      // Verify competitor exists if competitorId is being updated
      if (data.competitorId) {
        const competitor = await prisma.competitor.findUnique({
          where: { id: data.competitorId }
        });

        if (!competitor) {
          return reply.status(400).send({ error: 'Competitor not found' });
        }
      }

      const updateData: any = { ...data };
      if (data.checkedAt) {
        updateData.checkedAt = new Date(data.checkedAt);
      }

      const competitorRank = await prisma.competitorRank.update({
        where: { id },
        data: updateData,
        include: {
          competitor: true
        }
      });

      await logAudit(prisma, 'UPDATE', id, data);

      reply.send({ data: competitorRank });
    } catch (error) {
      app.log.error(error);
      if (error.code === 'P2025') {
        reply.status(404).send({ error: 'CompetitorRank not found' });
      } else {
        reply.status(500).send({ error: 'Failed to update competitor rank' });
      }
    }
  });

  // Delete CompetitorRank
  app.delete<{
    Params: CompetitorRankParams;
  }>('/competitor-ranks/:id', {
    schema: {
      params: CompetitorRankParamsSchema
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params;

      const competitorRank = await prisma.competitorRank.delete({
        where: { id }
      });

      await logAudit(prisma, 'DELETE', id);

      reply.send({ data: competitorRank });
    } catch (error) {
      app.log.error(error);
      if (error.code === 'P2025') {
        reply.status(404).send({ error: 'CompetitorRank not found' });
      } else {
        reply.status(500).send({ error: 'Failed to delete competitor rank' });
      }
    }
  });
};