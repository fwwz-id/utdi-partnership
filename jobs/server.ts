import Bun from "bun";

const server = Bun.serve({
  port: 3000,
  fetch() {
    return new Response("Hello, Bun!");
  },
});

console.log(`Server running at http://localhost:${server.port}/`);