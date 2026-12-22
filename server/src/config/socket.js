import { Server } from "socket.io";

import jwtService from "../modules/auth/jwt.service.js";

let io = null;

/*
=====================================
Initialize Socket.IO On The HTTP
Server

Each Authenticated Client Joins A
Room Named After Their User ID, So
Notifications Can Be Targeted To
A Specific User Without Tracking
Socket IDs Ourselves
=====================================
*/

export const initSocket = (httpServer) => {

    io = new Server(httpServer, {

        cors: {

            origin: "*"

        }

    });

    io.use((socket, next) => {

        try {

            const token =
                socket.handshake.auth?.token ||
                socket.handshake.headers?.authorization
                    ?.replace("Bearer ", "");

            if (!token) {

                return next(

                    new Error("Authentication token is required.")

                );

            }

            const decoded =
                jwtService.verifyAccessToken(token);

            socket.userId = decoded.id;

            next();

        }

        catch (error) {

            next(new Error("Invalid or expired token."));

        }

    });

    io.on("connection", (socket) => {

        socket.join(`user:${socket.userId}`);

        console.log(

            "Socket Connected — User :",
            socket.userId

        );

        socket.on("disconnect", () => {

            console.log(

                "Socket Disconnected — User :",
                socket.userId

            );

        });

    });

    console.log("🔌 Socket.IO Initialized");

    return io;

};

/*
=====================================
Get The Socket.IO Instance
(Throws If Called Before Init So
Callers Fail Loudly Rather Than
Silently Dropping Events)
=====================================
*/

export const getIO = () => {

    if (!io) {

        throw new Error(

            "Socket.IO has not been initialized yet."

        );

    }

    return io;

};

/*
=====================================
Safe Emit — Notifications Should
Never Crash The Request That
Triggered Them
=====================================
*/

export const emitToUser = (userId, event, payload) => {

    try {

        getIO()

            .to(`user:${userId.toString()}`)

            .emit(event, payload);

    }

    catch (error) {

        console.error(

            "Socket Emit Failed:",
            error.message

        );

    }

};
