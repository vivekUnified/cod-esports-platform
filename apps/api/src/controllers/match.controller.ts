import { FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from '../utils/prisma';
import { z } from 'zod';

const reportResultSchema = z.object({
  score: z.number(),
  result: z.enum(['WIN', 'LOSS', 'DRAW'])
});

export const getMatch = async (request: FastifyRequest, reply: FastifyReply) => {
  const { id } = request.params as { id: string };
  const match = await prisma.match.findUnique({
    where: { id },
    include: { participants: { include: { user: true, team: true } } }
  });

  if (!match) {
    return reply.status(404).send({ message: 'Match not found' });
  }

  return match;
};

export const reportResult = async (request: FastifyRequest, reply: FastifyReply) => {
  const { id } = request.params as { id: string };
  // @ts-ignore
  const userId = request.user.id;
  const { score, result } = reportResultSchema.parse(request.body);

  const participant = await prisma.matchParticipant.findFirst({
    where: { matchId: id, userId }
  });

  if (!participant) {
    return reply.status(403).send({ message: 'Not a participant' });
  }

  await prisma.matchParticipant.update({
    where: { id: participant.id },
    data: { score, result }
  });

  await prisma.match.update({
    where: { id },
    data: { status: 'REPORTED' }
  });

  return { message: 'Result reported' };
};

export const verifyResult = async (request: FastifyRequest, reply: FastifyReply) => {
  // @ts-ignore
  if (request.user.role !== 'ADMIN') {
    return reply.status(403).send({ message: 'Admin access required' });
  }

  const { id } = request.params as { id: string };

  await prisma.match.update({
    where: { id },
    data: { status: 'VERIFIED' }
  });

  // TODO: Update leaderboard logic here

  return { message: 'Match verified' };
};
