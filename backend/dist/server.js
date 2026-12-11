import { createApp } from './app.js';
const PORT = Number(process.env.PORT || 4000);
const app = createApp();
const server = app.listen(PORT, () => {
    console.log(`KOFI backend listening on http://localhost:${PORT}`);
});
function shutdown(signal) {
    console.log(`Received ${signal}, shutting down KOFI backend...`);
    server.close(() => {
        process.exit(0);
    });
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
//# sourceMappingURL=server.js.map