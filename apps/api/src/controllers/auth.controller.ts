import { FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from '../utils/prisma';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const registerSchema = z.object({
  username: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(6)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

export const register = async (request: FastifyRequest, reply: FastifyReply) => {
  const { username, email, password } = registerSchema.parse(request.body);

  const existingUser = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] }
  });

  if (existingUser) {
    return reply.status(400).send({ message: 'User already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      username,
      email,
      password: hashedPassword
    }
  });

  const token = request.server.jwt.sign({ id: user.id, role: user.role });

  return { token, user: { id: user.id, username: user.username, email: user.email, role: user.role } };
};

export const login = async (request: FastifyRequest, reply: FastifyReply) => {
  const { email, password } = loginSchema.parse(request.body);

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return reply.status(401).send({ message: 'Invalid credentials' });
  }

  const token = request.server.jwt.sign({ id: user.id, role: user.role });

  return { token, user: { id: user.id, username: user.username, email: user.email, role: user.role } };
};
