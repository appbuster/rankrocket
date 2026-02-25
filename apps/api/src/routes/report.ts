import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const ReportTypeEnum = z.enum(['FINANCIAL', 'PERFORMANCE', 'COMPLIANCE', 'CUSTOM']);
const ScheduleEnum = z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY']);

const ReportSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: ReportTypeEnum,
  schedule: ScheduleEnum.optional(),
  recipients: z.string().optional(),
  config: z.string(),
  projectId: z.string(),
  createdAt: z.date(),
});

const CreateReportSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: ReportTypeEnum,
  schedule: ScheduleEnum.optional(),
  recipients: z.string().optional(),
  config: z.string().min(1, 'Config is required'),
  projectId: z.string().min(1, 'Project ID is required'),
});

const UpdateReportSchema = CreateReportSchema.partial();

const ListReportsQuerySchema = z.object({
  page: z.string().transform(Number).pipe(z.number().min(1)).default('1'),
  limit: z.string().transform(Number).pipe(z.number().min(1).max(100)).default('10'),
  projectId: z.string().optional(),
  type: ReportTypeEnum.optional(),
});

const ReportParamsSchema = z.object({
  id: z.string().uuid(),
});

interface AuditLog {
  entityType: string;
  entityId: string;
  action: string;
  userId?: string;
  changes?: any;
  timestamp: Date;
}

async function logAudit(prisma: PrismaClient, auditData: AuditLog): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: auditData,
    });
  } catch (error) {
    console.error('Failed to log audit:', error);
  }
}

export async function register(app: FastifyInstance, prisma: PrismaClient): Promise<void> {
  // List Reports
  app.get('/reports', {
    schema: {
      querystring: ListReportsQuerySchema,
    },
  }, async (request, reply) => {
    try {
      const { page, limit, projectId, type } = request.query as z.infer<typeof ListReportsQuerySchema>;
      const skip = (page - 1) * limit;

      const where: any = {};
      if (projectId) where.projectId = projectId;
      if (type) where.type = type;

      const [reports, total] = await Promise.all([
        prisma.report.findMany({
          where,
          skip,
          take: limit,
          include: {
            project: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        }),
        prisma.report.count({ where }),
      ]);

      return {
        data: reports,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      app.log.error('Failed to list reports:', error);
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to retrieve reports',
      });
    }
  });

  // Get Report by ID
  app.get('/reports/:id', {
    schema: {
      params: ReportParamsSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof ReportParamsSchema>;

      const report = await prisma.report.findUnique({
        where: { id },
        include: {
          project: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      if (!report) {
        return reply.code(404).send({
          error: 'Not Found',
          message: 'Report not found',
        });
      }

      return { data: report };
    } catch (error) {
      app.log.error('Failed to get report:', error);
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to retrieve report',
      });
    }
  });

  // Create Report
  app.post('/reports', {
    schema: {
      body: CreateReportSchema,
    },
  }, async (request, reply) => {
    try {
      const reportData = request.body as z.infer<typeof CreateReportSchema>;

      // Verify project exists
      const project = await prisma.project.findUnique({
        where: { id: reportData.projectId },
      });

      if (!project) {
        return reply.code(400).send({
          error: 'Bad Request',
          message: 'Project not found',
        });
      }

      const report = await prisma.report.create({
        data: {
          ...reportData,
          createdAt: new Date(),
        },
        include: {
          project: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      await logAudit(prisma, {
        entityType: 'Report',
        entityId: report.id,
        action: 'CREATE',
        userId: (request as any).user?.id,
        changes: reportData,
        timestamp: new Date(),
      });

      return reply.code(201).send({ data: report });
    } catch (error) {
      app.log.error('Failed to create report:', error);
      
      if (error instanceof z.ZodError) {
        return reply.code(400).send({
          error: 'Validation Error',
          message: 'Invalid report data',
          details: error.errors,
        });
      }

      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to create report',
      });
    }
  });

  // Update Report
  app.put('/reports/:id', {
    schema: {
      params: ReportParamsSchema,
      body: UpdateReportSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof ReportParamsSchema>;
      const updateData = request.body as z.infer<typeof UpdateReportSchema>;

      // Check if report exists
      const existingReport = await prisma.report.findUnique({
        where: { id },
      });

      if (!existingReport) {
        return reply.code(404).send({
          error: 'Not Found',
          message: 'Report not found',
        });
      }

      // Verify project exists if projectId is being updated
      if (updateData.projectId) {
        const project = await prisma.project.findUnique({
          where: { id: updateData.projectId },
        });

        if (!project) {
          return reply.code(400).send({
            error: 'Bad Request',
            message: 'Project not found',
          });
        }
      }

      const report = await prisma.report.update({
        where: { id },
        data: updateData,
        include: {
          project: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      await logAudit(prisma, {
        entityType: 'Report',
        entityId: report.id,
        action: 'UPDATE',
        userId: (request as any).user?.id,
        changes: updateData,
        timestamp: new Date(),
      });

      return { data: report };
    } catch (error) {
      app.log.error('Failed to update report:', error);
      
      if (error instanceof z.ZodError) {
        return reply.code(400).send({
          error: 'Validation Error',
          message: 'Invalid report data',
          details: error.errors,
        });
      }

      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to update report',
      });
    }
  });

  // Delete Report
  app.delete('/reports/:id', {
    schema: {
      params: ReportParamsSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof ReportParamsSchema>;

      // Check if report exists
      const existingReport = await prisma.report.findUnique({
        where: { id },
      });

      if (!existingReport) {
        return reply.code(404).send({
          error: 'Not Found',
          message: 'Report not found',
        });
      }

      await prisma.report.delete({
        where: { id },
      });

      await logAudit(prisma, {
        entityType: 'Report',
        entityId: id,
        action: 'DELETE',
        userId: (request as any).user?.id,
        changes: { deleted: true },
        timestamp: new Date(),
      });

      return reply.code(204).send();
    } catch (error) {
      app.log.error('Failed to delete report:', error);
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to delete report',
      });
    }
  });
}