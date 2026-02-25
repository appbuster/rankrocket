import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const keywordSchema = z.object({
  id: z.string(),
  term: z.string(),
  searchVolume: z.number().optional(),
  difficulty: z.number().optional(),
  currentRank: z.number().optional(),
  previousRank: z.number().optional(),
  bestRank: z.number().optional(),
  addedAt: z.date(),
  projectId: z.string()
});

const createKeywordSchema = z.object({
  term: z.string().min(1),
  searchVolume: z.number().positive().optional(),
  difficulty: z.number().min(0).max(100).optional(),
  currentRank: z.number().positive().optional(),
  previousRank: z.number().positive().optional(),
  bestRank: z.number().positive().optional(),
  projectId: z.string().min(1)
});

const updateKeywordSchema = z.object({
  term: z.string().min(1).optional(),
  searchVolume: z.number().positive().optional(),
  difficulty: z.number().min(0).max(100).optional(),
  currentRank: z.number().positive().optional(),
  previousRank: z.number().positive().optional(),
  bestRank: z.number().positive().optional()
});

const keywordParamsSchema = z.object({
  id: z.string().min(1)
});

const keywordQuerySchema = z.object({
  projectId: z.string().optional(),
  limit: z.coerce.number().min(1).max(100).default(10),
  offset: z.coerce.number().min(0).default(0),
  sortBy: z.enum(['term', 'searchVolume', 'difficulty', 'currentRank', 'addedAt']).default('addedAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc')
});

async function auditLog(prisma: PrismaClient, action: string, entityType: string, entityId: string, changes?: any) {
  await prisma.auditLog.create({
    data: {
      action,
      entityType,
      entityId,
      changes: changes ? JSON.stringify(changes) : null,
      timestamp: new Date()
    }
  }).catch(console.error);
}

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  // List keywords
  app.get('/keywords', {
    schema: {
      querystring: keywordQuerySchema
    }
  }, async (request, reply) => {
    try {
      const { projectId, limit, offset, sortBy, sortOrder } = request.query as z.infer<typeof keywordQuerySchema>;

      const where = projectId ? { projectId } : {};
      
      const [keywords, total] = await Promise.all([
        prisma.keyword.findMany({
          where,
          take: limit,
          skip: offset,
          orderBy: { [sortBy]: sortOrder },
          include: {
            project: true,
            rankHistory: {
              take: 5,
              orderBy: { createdAt: 'desc' }
            },
            alerts: {
              where: { isActive: true }
            }
          }
        }),
        prisma.keyword.count({ where })
      ]);

      return reply.send({
        data: keywords,
        meta: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total
        }
      });
    } catch (error) {
      console.error('Error fetching keywords:', error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get keyword by ID
  app.get('/keywords/:id', {
    schema: {
      params: keywordParamsSchema
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof keywordParamsSchema>;

      const keyword = await prisma.keyword.findUnique({
        where: { id },
        include: {
          project: true,
          rankHistory: {
            orderBy: { createdAt: 'desc' },
            take: 50
          },
          alerts: true
        }
      });

      if (!keyword) {
        return reply.status(404).send({ error: 'Keyword not found' });
      }

      return reply.send({ data: keyword });
    } catch (error) {
      console.error('Error fetching keyword:', error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create keyword
  app.post('/keywords', {
    schema: {
      body: createKeywordSchema
    }
  }, async (request, reply) => {
    try {
      const data = request.body as z.infer<typeof createKeywordSchema>;

      // Check if project exists
      const project = await prisma.project.findUnique({
        where: { id: data.projectId }
      });

      if (!project) {
        return reply.status(400).send({ error: 'Project not found' });
      }

      // Check for duplicate keyword in the same project
      const existingKeyword = await prisma.keyword.findFirst({
        where: {
          term: data.term,
          projectId: data.projectId
        }
      });

      if (existingKeyword) {
        return reply.status(400).send({ error: 'Keyword already exists in this project' });
      }

      const keyword = await prisma.keyword.create({
        data: {
          ...data,
          addedAt: new Date()
        },
        include: {
          project: true,
          rankHistory: true,
          alerts: true
        }
      });

      await auditLog(prisma, 'CREATE', 'Keyword', keyword.id, data);

      return reply.status(201).send({ data: keyword });
    } catch (error) {
      console.error('Error creating keyword:', error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update keyword
  app.put('/keywords/:id', {
    schema: {
      params: keywordParamsSchema,
      body: updateKeywordSchema
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof keywordParamsSchema>;
      const data = request.body as z.infer<typeof updateKeywordSchema>;

      const existingKeyword = await prisma.keyword.findUnique({
        where: { id }
      });

      if (!existingKeyword) {
        return reply.status(404).send({ error: 'Keyword not found' });
      }

      // If updating term, check for duplicates
      if (data.term && data.term !== existingKeyword.term) {
        const duplicateKeyword = await prisma.keyword.findFirst({
          where: {
            term: data.term,
            projectId: existingKeyword.projectId,
            NOT: { id }
          }
        });

        if (duplicateKeyword) {
          return reply.status(400).send({ error: 'Keyword term already exists in this project' });
        }
      }

      const keyword = await prisma.keyword.update({
        where: { id },
        data,
        include: {
          project: true,
          rankHistory: {
            take: 5,
            orderBy: { createdAt: 'desc' }
          },
          alerts: true
        }
      });

      await auditLog(prisma, 'UPDATE', 'Keyword', id, { before: existingKeyword, after: data });

      return reply.send({ data: keyword });
    } catch (error) {
      console.error('Error updating keyword:', error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete keyword
  app.delete('/keywords/:id', {
    schema: {
      params: keywordParamsSchema
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof keywordParamsSchema>;

      const existingKeyword = await prisma.keyword.findUnique({
        where: { id },
        include: {
          rankHistory: true,
          alerts: true
        }
      });

      if (!existingKeyword) {
        return reply.status(404).send({ error: 'Keyword not found' });
      }

      // Delete related records in a transaction
      await prisma.$transaction(async (tx) => {
        // Delete related alerts
        await tx.alert.deleteMany({
          where: { keywordId: id }
        });

        // Delete rank history
        await tx.rankHistory.deleteMany({
          where: { keywordId: id }
        });

        // Delete the keyword
        await tx.keyword.delete({
          where: { id }
        });
      });

      await auditLog(prisma, 'DELETE', 'Keyword', id, existingKeyword);

      return reply.status(204).send();
    } catch (error) {
      console.error('Error deleting keyword:', error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });
}