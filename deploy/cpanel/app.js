// Startup file for cPanel "Setup Node.js App" (Passenger).
// The app is a Next.js standalone build in ./server; Passenger gives it the port.
process.env.NODE_ENV = "production";
// Linux sets HOSTNAME to the machine's name, which Next would bind to.
// Listen on loopback only; Passenger/Apache sits in front.
process.env.HOSTNAME = "127.0.0.1";
// eslint-disable-next-line @typescript-eslint/no-require-imports -- Passenger loads CommonJS
require("./server/server.js");
