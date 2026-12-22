import dotenv from "dotenv";

dotenv.config();

import http from "http";

import app from "./app.js";
import connectDB from "./config/db.js";
import testNeo4jConnection from "./modules/graph/config/testNeo4jConnection.js";
import { initSocket } from "./config/socket.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {

    try {

        /*
        =====================================
        Connect MongoDB
        =====================================
        */

        await connectDB();

        /*
        =====================================
        Connect Neo4j
        =====================================
        */

        await testNeo4jConnection();

        /*
        =====================================
        Create HTTP Server
        (Explicit, So Socket.IO Can
        Attach To It Alongside Express)
        =====================================
        */

        const httpServer = http.createServer(app);

        /*
        =====================================
        Initialize Socket.IO
        =====================================
        */

        initSocket(httpServer);

        /*
        =====================================
        Start Server
        =====================================
        */

        httpServer.listen(PORT, () => {

            console.log("======================================");
            console.log("🚀 SupplyMind AI Backend Started");
            console.log(`🌐 Server : http://localhost:${PORT}`);
            console.log(`📦 Environment : ${process.env.NODE_ENV}`);
            console.log("======================================");

        });

    }

    catch (error) {

        console.error("======================================");
        console.error("❌ Failed to start server");
        console.error(error);
        console.error("======================================");

        process.exit(1);

    }

};

startServer();
