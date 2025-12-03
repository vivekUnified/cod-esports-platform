import { FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from '../utils/prisma';
import { z } from 'zod';

const createTournamentSchema = z.object({
  name: z.string().min(3),
  description: z.string().optional(),
  game: z.string(),
  type: z.enum(['INDIVIDUAL', 'TEAM']),
  registrationStart: z.string().datetime(),
  registrationEnd: z.string().datetime()
});

export const createTournament = async (request: FastifyRequest, reply: FastifyReply) => {
  // @ts-ignore
  if (request.user.role !== 'ADMIN') {
    return reply.status(403).send({ message: 'Admin access required' });
  }

  const data = createTournamentSchema.parse(request.body);

  const tournament = await prisma.tournament.create({
    data: {
      ...data,
      registrationStart: new Date(data.registrationStart),
      registrationEnd: new Date(data.registrationEnd)
    }
  });

  return tournament;
};

export const getTournaments = async (request: FastifyRequest, reply: FastifyReply) => {
  const tournaments = await prisma.tournament.findMany();
  return tournaments;
};

export const getTournament = async (request: FastifyRequest, reply: FastifyReply) => {
  const { id } = request.params as { id: string };
  const tournament = await prisma.tournament.findUnique({
    where: { id },
    include: { registrations: true, matches: true }
  });

  if (!tournament) {
    return reply.status(404).send({ message: 'Tournament not found' });
  }

  return tournament;
};

export const registerForTournament = async (request: FastifyRequest, reply: FastifyReply) => {
  const { id } = request.params as { id: string };
  // @ts-ignore
  const userId = request.user.id;

  const tournament = await prisma.tournament.findUnique({ where: { id } });

  if (!tournament) {
    return reply.status(404).send({ message: 'Tournament not found' });
  }

  if (tournament.status !== 'REGISTRATION_OPEN') {
    return reply.status(400).send({ message: 'Registration is closed' });
  }

  const existingRegistration = await prisma.tournamentRegistration.findFirst({
    where: { tournamentId: id, userId }
  });

  if (existingRegistration) {
    return reply.status(400).send({ message: 'Already registered' });
  }

  const registration = await prisma.tournamentRegistration.create({
    data: {
      tournamentId: id,
      userId
    }
  });

  return registration;
};

export const generateBracket = async (request: FastifyRequest, reply: FastifyReply) => {
  // @ts-ignore
  if (request.user.role !== 'ADMIN') {
    return reply.status(403).send({ message: 'Admin access required' });
  }

  const { id } = request.params as { id: string };
  
  // Placeholder for bracket generation logic
  // 1. Fetch registrations
  // 2. Shuffle
  // 3. Create Matches
  
  const registrations = await prisma.tournamentRegistration.findMany({
    where: { tournamentId: id }
  });

  if (registrations.length < 2) {
    return reply.status(400).send({ message: 'Not enough participants' });
  }

  // Simple single elimination pair generation
  const matches = [];
  for (let i = 0; i < registrations.length; i += 2) {
    if (i + 1 < registrations.length) {
      const match = await prisma.match.create({
        data: {
          tournamentId: id,
          scheduledAt: new Date(), // Schedule for now
          participants: {
            create: [
              { userId: registrations[i].userId },
              { userId: registrations[i+1].userId }
            ]
          }
        }
      });
      matches.push(match);
    }
  }

  await prisma.tournament.update({
    where: { id },
    data: { status: 'IN_PROGRESS' }
  });

  return { message: 'Bracket generated', matches };
};
