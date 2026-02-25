import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';

const searchEngineEnum = z.enum(['google', 'bing', 'yahoo', 'duckduckgo']);

const createProjectSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  domain: z.string().url('Domain must be a valid URL'),
  searchEngine: searchEngineEnum,
  location: z.string().optional(),
  language: z.string().min(1, 'Language is required'),
  userId: z.string().min(1, 'User ID is required')
});

const updateProjectSchema = z.object({
  name: z.string().min(1).optional(),
  domain: z.string().url().optional(),
  searchEngine: searchEngineEnum.optional(),
  location: z.string().optional(),
  language: z.string().min(1).optional()
});

const projectParamsSchema = z.object({
  id: z.string().min(1, 'Project ID is required')
});

const projectQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).default('10'),
  search: z.string().optional(),
  userId: z.string().optional()
});

type CreateProjectBody = z.infer<typeof createProjectSchema>;
type UpdateProjectBody = z.infer<typeof updateProjectSchema>;
type ProjectParams = z.infer<typeof projectParamsSchema>;
type ProjectQuery = z.infer<typeof projectQuerySchema>;

interface ProjectRequest extends FastifyRequest {
  body: CreateProjectBody;
}

interface UpdateProjectRequest extends FastifyRequest {
  body: UpdateProjectBody;
  params: ProjectParams;
}

interface GetProjectRequest extends FastifyRequest {
  params: ProjectParams;
}

interface ListProjectsRequest extends FastifyRequest {
  query: ProjectQuery;
}

interface DeleteProjectRequest extends FastifyRequest {
  params: ProjectParams;
}

async function logAuditEvent(
  prisma: PrismaClient,
  action: string,
  entityType: string,
  entityId: string,
  userId?: string,
  changes?: any
) {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        entityType,
        entityId,
        userId,
        changes: changes ? JSON.stringify(changes) : null,
        timestamp: new Date()
      }
    });
  } catch (error) {
    console.error('Failed to log audit event:', error);
  }
}

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  // List projects
  app.get('/projects', async (request: ListProjectsRequest, reply: FastifyReply) => {
    try {
      const { page, limit, search, userId } = projectQuerySchema.parse(request.query);
      const skip = (page - 1) * limit;

      const where = {
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { domain: { contains: search, mode: 'insensitive' as const } }
          ]
        }),
        ...(userId && { userId })
      };

      const [projects, total] = await Promise.all([
        prisma.project.findMany({
          where,
          skip,
          take: limit,
          include: {
            user: {
              select: { id: true, name: true, email: true }
            },
            _count: {
              select: {
                keywords: true,
                competitors: true
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        }),
        prisma.project.count({ where })
      ]);

      const totalPages = Math.ceil(total / limit);

      return reply.code(200).send({
        data: projects,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.code(400).send({
          error: 'Validation failed',
          details: error.errors
        });
      }
      
      app.log.error('Failed to list projects:', error);
      return reply.code(500).send({
        error: 'Internal server error'
      });
    }
  });

  // Get single project
  app.get('/projects/:id', async (request: GetProjectRequest, reply: FastifyReply) => {
    try {
      const { id } = projectParamsSchema.parse(request.params);

      const project = await prisma.project.findUnique({
        where: { id },
        include: {
          user: {
            select: { id: true, name: true, email: true }
          },
          keywords: {
            select: { id: true, term: true, createdAt: true }
          },
          competitors: {
            select: { id: true, domain: true, name: true, createdAt: true }
          }
        }
      });

      if (!project) {
        return reply.code(404).send({
          error: 'Project not found'
        });
      }

      return reply.code(200).send({
        data: project
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.code(400).send({
          error: 'Validation failed',
          details: error.errors
        });
      }
      
      app.log.error('Failed to get project:', error);
      return reply.code(500).send({
        error: 'Internal server error'
      });
    }
  });

  // Create project
  app.post('/projects', async (request: ProjectRequest, reply: FastifyReply) => {
    try {
      const data = createProjectSchema.parse(request.body);

      // Verify user exists
      const user = await prisma.user.findUnique({
        where: { id: data.userId }
      });

      if (!user) {
        return reply.code(400).send({
          error: 'Invalid user ID'
        });
      }

      const project = await prisma.project.create({
        data: {
          name: data.name,
          domain: data.domain,
          searchEngine: data.searchEngine,
          location: data.location,
          language: data.language,
          userId: data.userId,
          createdAt: new Date()
        },
        include: {
          user: {
            select: { id: true, name: true, email: true }
          }
        }
      });

      await logAuditEvent(
        prisma,
        'CREATE',
        'Project',
        project.id,
        data.userId,
        data
      );

      return reply.code(201).send({
        data: project
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.code(400).send({
          error: 'Validation failed',
          details: error.errors
        });
      }
      
      app.log.error('Failed to create project:', error);
      return reply.code(500).send({
        error: 'Internal server error'
      });
    }
  });

  // Update project
  app.put('/projects/:id', async (request: UpdateProjectRequest, reply: FastifyReply) => {
    try {
      const { id } = projectParamsSchema.parse(request.params);
      const data = updateProjectSchema.parse(request.body);

      // Check if project exists
      const existingProject = await prisma.project.findUnique({
        where: { id }
      });

      if (!existingProject) {
        return reply.code(404).send({
          error: 'Project not found'
        });
      }

      const project = await prisma.project.update({
        where: { id },
        data: {
          ...data,
          updatedAt: new Date()
        },
        include: {
          user: {
            select: { id: true, name: true, email: true }
          }
        }
      });

      await logAuditEvent(
        prisma,
        'UPDATE',
        'Project',
        id,
        existingProject.userId,
        { before: existingProject, after: data }
      );

      return reply.code(200).send({
        data: project
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.code(400).send({
          error: 'Validation failed',
          details: error.errors
        });
      }
      
      app.log.error('Failed to update project:', error);
      return reply.code(500).send({
        error: 'Internal server error'
      });
    }
  });

  // Delete project
  app.delete('/projects/:id', async (request: DeleteProjectRequest, reply: FastifyReply) => {
    try {
      const { id } = projectParamsSchema.parse(request.params);

      // Check if project exists
      const existingProject = await prisma.project.findUnique({
        where: { id },
        include: {
          _count: {
            select: {
              keywords: true,
              competitors: true
            }
          }
        }
      });

      if (!existingProject) {
        return reply.code(404).send({
          error: 'Project not found'
        });
      }

      // Delete related records first
      await prisma.$transaction([
        prisma.keyword.deleteMany({ where: { projectId: id } }),
        prisma.competitor.deleteMany({ where: { projectId: id } }),
        prisma.project.delete({ where: { id } })
      ]);

      await logAuditEvent(
        prisma,
        'DELETE',
        'Project',
        id,
        existingProject.userId,
        { deletedProject: existingProject }
      );

      return reply.code(204).send();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.code(400).send({
          error: 'Validation failed',
          details: error.errors
        });
      }
      
      app.log.error('Failed to delete project:', error);
      return reply.code(500).send({
        error: 'Internal server error'
      });
    }
  });
}