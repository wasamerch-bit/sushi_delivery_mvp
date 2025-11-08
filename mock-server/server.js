// server.js - Fastify server with manual CORS hook (no @fastify/cors plugin)
const fastify = require('fastify')({ logger: true });
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const fastifyStatic = require('@fastify/static');

// Serve static files from /public
fastify.register(fastifyStatic, {
  root: path.join(__dirname, 'public'),
  prefix: '/',
});

// Simple manual CORS handling (no plugin)
fastify.addHook('onRequest', async (request, reply) => {
  // Always allow the origin (for local/dev). In production scope this down.
  reply.header('Access-Control-Allow-Origin', '*');
  reply.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  reply.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  // If preflight, immediately send OK
  if (request.raw.method === 'OPTIONS') {
    reply.code(204).send();
    // returning ensures no further handling
    return;
  }
});

// --- In-memory demo stores ---
const ORDERS = new Map();
const TASKS = new Map();
// Helper
function nowISO(){ return new Date().toISOString(); }

// Simple API route examples
fastify.get('/api', async () => ({ message: 'Hello from sushi_delivery_mvp!' }));

fastify.get('/orders', async () => {
  return [
    { id: 1, customer: 'Testkunde', status: 'pending' },
    { id: 2, customer: 'Maria', status: 'delivered' },
  ];
});

// Start server
const PORT = process.env.PORT || 3000;
fastify.listen({ port: Number(PORT), host: '0.0.0.0' })
  .then(() => console.log(`✅ Server listening on port ${PORT}`))
  .catch(err => {
    console.error('❌ Error starting server:', err);
    process.exit(1);
  });
