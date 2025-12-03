import { FastifyInstance } from 'fastify';
import { createTournament, getTournaments, getTournament, registerForTournament, generateBracket } from '../controllers/tournament.controller';

export async function tournamentRoutes(fastify: FastifyInstance) {
  fastify.get('/', getTournaments);
  fastify.get('/:id', getTournament);
  
  fastify.post('/', { onRequest: [fastify.authenticate] }, createTournament);
  fastify.post('/:id/register', { onRequest: [fastify.authenticate] }, registerForTournament);
  fastify.post('/:id/generate-bracket', { onRequest: [fastify.authenticate] }, generateBracket);
}
