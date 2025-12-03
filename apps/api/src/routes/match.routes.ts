import { FastifyInstance } from 'fastify';
import { getMatch, reportResult, verifyResult } from '../controllers/match.controller';

export async function matchRoutes(fastify: FastifyInstance) {
  fastify.get('/:id', getMatch);
  fastify.post('/:id/report', { onRequest: [fastify.authenticate] }, reportResult);
  fastify.post('/:id/verify', { onRequest: [fastify.authenticate] }, verifyResult);
}
