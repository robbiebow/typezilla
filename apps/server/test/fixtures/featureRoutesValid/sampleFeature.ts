import type { FastifyPluginAsync } from 'fastify';

/** Fixture feature module used by `featureRoutes.test.ts`. */
const sampleFeatureRoutes: FastifyPluginAsync = async (app) => {
  app.get('/fixtures/sample-feature', async () => ({ feature: 'sample' }));
};

export default sampleFeatureRoutes;
