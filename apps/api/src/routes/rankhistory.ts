import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';

// Validation schemas
const deviceTypeEnum = z.enum(['DESKTOP', 'MOBILE', 'TABLET']);

const createRankHistorySchema = z.object({
  id: z.string(),
  rank: z.number().optional(),
  url: z.string().optional(),
  serpFeatures: z.string().optional(),
  deviceType: deviceTypeEnum,
  checkedAt: z.string().datetime(),
  keywordId: z.string()
});

const updateRankHistorySchema = z.object({
  rank: z.number().optional(),
  url: z.string().optional(),
  serpFeatures: z.string().optional(),
  deviceType: deviceTypeEnum.optional(),
  checkedAt: z.string().datetime().optional(),
  keywordId: z.string().optional()
});

const queryParamsSchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional().default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).optional().default('10'),
  keywordId: z.string().optional(),
  deviceType: deviceTypeEnum.optional()
});

const idParamsSchema = z.object({
  id: z.string()
});

// Types
type CreateRankHistoryInput = z.infer<typeof createRankHistorySchema>;
type UpdateRankHistoryInput = z.infer<typeof updateRankHistorySchema>;
type QueryParams = z.infer<typeof queryParamsSchema>;
type IdParams = z.infer<typeof idParamsSchema>;

interface RankHistoryRoutes {
  Body: CreateRankHistoryInput | UpdateRankHistoryInput;
  Querystring: QueryParams;
  Params: IdParams;
}

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  // List rank histories with filtering and pagination
  app.get<{ Querystring: QueryParams }>('/rank-histories', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { page, limit, keywordId, deviceType } = queryParamsSchema.parse(request.query);
      const skip = (page - 1) * limit;

      const where = {
        ...(keywordId && { keywordId }),
        ...(deviceType && { deviceType })
      };

      const [rankHistories, total] = await Promise.all([
        prisma.rankHistory.findMany({
          where,
          include: {
            keyword: true
          },
          skip,
          take: limit,
          orderBy: {
            checkedAt: 'desc'
          }
        }),
        prisma.rankHistory.count({ where })
      ]);

      return reply.send({
        data: rankHistories,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation Error',
          details: error.errors
        });
      }
      
      app.log.error(error, 'Error listing rank histories');
      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to retrieve rank histories'
      });
    }
  });

  // Get single rank history by ID
  app.get<{ Params: IdParams }>('/rank-histories/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { id } = idParamsSchema.parse(request.params);

      const rankHistory = await prisma.rankHistory.findUnique({
        where: { id },
        include: {
          keyword: true
        }
      });

      if (!rankHistory) {
        return reply.status(404).send({
          error: 'Not Found',
          message: `RankHistory with id ${id} not found`
        });
      }

      return reply.send({ data: rankHistory });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation Error',
          details: error.errors
        });
      }

      app.log.error(error, `Error retrieving rank history ${request.params.id}`);
      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to retrieve rank history'
      });
    }
  });

  // Create new rank history
  app.post<{ Body: CreateRankHistoryInput }>('/rank-histories', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const validatedData = createRankHistorySchema.parse(request.body);

      // Check if keyword exists
      const keyword = await prisma.keyword.findUnique({
        where: { id: validatedData.keywordId }
      });

      if (!keyword) {
        return reply.status(400).send({
          error: 'Bad Request',
          message: `Keyword with id ${validatedData.keywordId} not found`
        });
      }

      // Check if rank history with this ID already exists
      const existingRankHistory = await prisma.rankHistory.findUnique({
        where: { id: validatedData.id }
      });

      if (existingRankHistory) {
        return reply.status(409).send({
          error: 'Conflict',
          message: `RankHistory with id ${validatedData.id} already exists`
        });
      }

      const rankHistory = await prisma.rankHistory.create({
        data: {
          id: validatedData.id,
          rank: validatedData.rank,
          url: validatedData.url,
          serpFeatures: validatedData.serpFeatures,
          deviceType: validatedData.deviceType,
          checkedAt: new Date(validatedData.checkedAt),
          keywordId: validatedData.keywordId
        },
        include: {
          keyword: true
        }
      });

      // Audit log
      app.log.info({
        action: 'CREATE_RANK_HISTORY',
        rankHistoryId: rankHistory.id,
        keywordId: validatedData.keywordId,
        timestamp: new Date().toISOString()
      }, 'RankHistory created');

      return reply.status(201).send({ data: rankHistory });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation Error',
          details: error.errors
        });
      }

      app.log.error(error, 'Error creating rank history');
      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to create rank history'
      });
    }
  });

  // Update rank history
  app.put<{ Params: IdParams; Body: UpdateRankHistoryInput }>('/rank-histories/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { id } = idParamsSchema.parse(request.params);
      const validatedData = updateRankHistorySchema.parse(request.body);

      // Check if rank history exists
      const existingRankHistory = await prisma.rankHistory.findUnique({
        where: { id }
      });

      if (!existingRankHistory) {
        return reply.status(404).send({
          error: 'Not Found',
          message: `RankHistory with id ${id} not found`
        });
      }

      // Check if keyword exists (if keywordId is being updated)
      if (validatedData.keywordId) {
        const keyword = await prisma.keyword.findUnique({
          where: { id: validatedData.keywordId }
        });

        if (!keyword) {
          return reply.status(400).send({
            error: 'Bad Request',
            message: `Keyword with id ${validatedData.keywordId} not found`
          });
        }
      }

      const updateData: any = {};
      if (validatedData.rank !== undefined) updateData.rank = validatedData.rank;
      if (validatedData.url !== undefined) updateData.url = validatedData.url;
      if (validatedData.serpFeatures !== undefined) updateData.serpFeatures = validatedData.serpFeatures;
      if (validatedData.deviceType !== undefined) updateData.deviceType = validatedData.deviceType;
      if (validatedData.checkedAt !== undefined) updateData.checkedAt = new Date(validatedData.checkedAt);
      if (validatedData.keywordId !== undefined) updateData.keywordId = validatedData.keywordId;

      const rankHistory = await prisma.rankHistory.update({
        where: { id },
        data: updateData,
        include: {
          keyword: true
        }
      });

      // Audit log
      app.log.info({
        action: 'UPDATE_RANK_HISTORY',
        rankHistoryId: id,
        changes: updateData,
        timestamp: new Date().toISOString()
      }, 'RankHistory updated');

      return reply.send({ data: rankHistory });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation Error',
          details: error.errors
        });
      }

      app.log.error(error, `Error updating rank history ${request.params.id}`);
      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to update rank history'
      });
    }
  });

  // Delete rank history
  app.delete<{ Params: IdParams }>('/rank-histories/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { id } = idParamsSchema.parse(request.params);

      const existingRankHistory = await prisma.rankHistory.findUnique({
        where: { id }
      });

      if (!existingRankHistory) {
        return reply.status(404).send({
          error: 'Not Found',
          message: `RankHistory with id ${id} not found`
        });
      }

      await prisma.rankHistory.delete({
        where: { id }
      });

      // Audit log
      app.log.info({
        action: 'DELETE_RANK_HISTORY',
        rankHistoryId: id,
        timestamp: new Date().toISOString()
      }, 'RankHistory deleted');

      return reply.status(204).send();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation Error',
          details: error.errors
        });
      }

      app.log.error(error, `Error deleting rank history ${request.params.id}`);
      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to delete rank history'
      });
    }
  });
}