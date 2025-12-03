import { FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from '../utils/prisma';

export const getLeaderboard = async (request: FastifyRequest, reply: FastifyReply) => {
  const { tournamentId } = request.query as { tournamentId?: string };

  if (tournamentId) {
    const leaderboard = await prisma.leaderboard.findFirst({
      where: { tournamentId },
      include: { entries: true }
    });
    return leaderboard || { message: 'No leaderboard found' };
  }

  // Global leaderboard (example: top users by XP)
  const users = await prisma.user.findMany({
    orderBy: { xp: 'desc' },
    take: 100,
    select: { id: true, username: true, xp: true, rankPoints: true }
  });

  return users;
};
