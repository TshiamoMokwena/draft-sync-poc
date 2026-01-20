import "dotenv/config";
import express from "express";
import http from "http";
import { Server } from "socket.io";
import { setupSocket } from "./socket.js";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: { origin: "*" }
});

setupSocket(io);

server.listen(3001, () => {
    console.log("Draft sync server running on port 3001");
});
