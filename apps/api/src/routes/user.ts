import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const userSchema = z.object({
  id: z.string().min(1),
  email: z.string().email(),
  name: z.string().min(1),
  role: z.enum(['ADMIN', 'USER', 'MANAGER']),
  createdAt: z.date(),
  lastLoginAt: z.date().optional()
});

const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  role: z.enum(['ADMIN', 'USER', 'MANAGER'])
});

const updateUserSchema = z.object({
  email: z.string().email().optional(),
  name: z.string().min(1).optional(),
  role: z.enum(['ADMIN', 'USER', 'MANAGER']).optional(),
  lastLoginAt: z.date().optional()
});

const getUserParamsSchema = z.object({
  id: z.string().min(1)
});

const listUsersQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional().default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).optional().default('10'),
  role: z.enum(['ADMIN', 'USER', 'MANAGER']).optional()
});

interface AuditLog {
  action: string;
  entityType: string;
  entityId: string;
  userId?: string;
  timestamp: Date;
  changes?: any;
}

async function createAuditLog(prisma: PrismaClient, log: AuditLog) {
  try {
    await prisma.auditLog.create({
      data: log
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
  }
}

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  // List users
  app.get('/users', {
    schema: {
      querystring: listUsersQuerySchema
    }
  }, async (request, reply) => {
    try {
      const { page, limit, role } = request.query as z.infer<typeof listUsersQuerySchema>;
      const skip = (page - 1) * limit;

      const where = role ? { role } : {};

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          skip,
          take: limit,
          include: {
            projects: true,
            alerts: true
          },
          orderBy: { createdAt: 'desc' }
        }),
        prisma.user.count({ where })
      ]);

      return {
        data: users,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({
        error: 'Internal server error',
        message: 'Failed to fetch users'
      });
    }
  });

  // Get user by ID
  app.get('/users/:id', {
    schema: {
      params: getUserParamsSchema
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof getUserParamsSchema>;

      const user = await prisma.user.findUnique({
        where: { id },
        include: {
          projects: true,
          alerts: true
        }
      });

      if (!user) {
        return reply.status(404).send({
          error: 'Not found',
          message: 'User not found'
        });
      }

      return { data: user };
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({
        error: 'Internal server error',
        message: 'Failed to fetch user'
      });
    }
  });

  // Create user
  app.post('/users', {
    schema: {
      body: createUserSchema
    }
  }, async (request, reply) => {
    try {
      const userData = request.body as z.infer<typeof createUserSchema>;

      // Check if user with email already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: userData.email }
      });

      if (existingUser) {
        return reply.status(409).send({
          error: 'Conflict',
          message: 'User with this email already exists'
        });
      }

      const user = await prisma.user.create({
        data: {
          ...userData,
          createdAt: new Date()
        },
        include: {
          projects: true,
          alerts: true
        }
      });

      // Audit log
      await createAuditLog(prisma, {
        action: 'CREATE',
        entityType: 'User',
        entityId: user.id,
        timestamp: new Date(),
        changes: userData
      });

      return reply.status(201).send({ data: user });
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({
        error: 'Internal server error',
        message: 'Failed to create user'
      });
    }
  });

  // Update user
  app.put('/users/:id', {
    schema: {
      params: getUserParamsSchema,
      body: updateUserSchema
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof getUserParamsSchema>;
      const updateData = request.body as z.infer<typeof updateUserSchema>;

      // Check if user exists
      const existingUser = await prisma.user.findUnique({
        where: { id }
      });

      if (!existingUser) {
        return reply.status(404).send({
          error: 'Not found',
          message: 'User not found'
        });
      }

      // Check for email conflict if email is being updated
      if (updateData.email && updateData.email !== existingUser.email) {
        const emailConflict = await prisma.user.findUnique({
          where: { email: updateData.email }
        });

        if (emailConflict) {
          return reply.status(409).send({
            error: 'Conflict',
            message: 'User with this email already exists'
          });
        }
      }

      const user = await prisma.user.update({
        where: { id },
        data: updateData,
        include: {
          projects: true,
          alerts: true
        }
      });

      // Audit log
      await createAuditLog(prisma, {
        action: 'UPDATE',
        entityType: 'User',
        entityId: id,
        timestamp: new Date(),
        changes: updateData
      });

      return { data: user };
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({
        error: 'Internal server error',
        message: 'Failed to update user'
      });
    }
  });

  // Delete user
  app.delete('/users/:id', {
    schema: {
      params: getUserParamsSchema
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof getUserParamsSchema>;

      // Check if user exists
      const existingUser = await prisma.user.findUnique({
        where: { id }
      });

      if (!existingUser) {
        return reply.status(404).send({
          error: 'Not found',
          message: 'User not found'
        });
      }

      await prisma.user.delete({
        where: { id }
      });

      // Audit log
      await createAuditLog(prisma, {
        action: 'DELETE',
        entityType: 'User',
        entityId: id,
        timestamp: new Date()
      });

      return reply.status(204).send();
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({
        error: 'Internal server error',
        message: 'Failed to delete user'
      });
    }
  });
}