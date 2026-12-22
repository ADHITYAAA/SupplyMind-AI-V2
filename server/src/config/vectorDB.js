import { QdrantClient } from "@qdrant/js-client-rest";

import { EMBEDDING_DIMENSIONS } from "./gemini.js";

let client = null;

export const COLLECTION_NAME = "supplymind_documents";

/*
=====================================
Get Qdrant Client
(Lazily Initialized Singleton)
=====================================
*/

export const getVectorClient = () => {

    if (!client) {

        if (!process.env.QDRANT_URL) {

            throw new Error(
                "QDRANT_URL is not set in the environment."
            );

        }

        client = new QdrantClient({

            url: process.env.QDRANT_URL,

            apiKey:
                process.env.QDRANT_API_KEY || undefined

        });

    }

    return client;

};

/*
=====================================
Ensure The Collection Exists
(Safe To Call On Every Startup /
Every Upsert — No-Op If It Already Exists)
=====================================
*/

export const ensureCollection = async () => {

    const client = getVectorClient();

    const { exists } =
        await client.collectionExists(COLLECTION_NAME);

    if (exists) {

        return;

    }

    console.log(

        "Creating Qdrant Collection :",
        COLLECTION_NAME

    );

    await client.createCollection(COLLECTION_NAME, {

        vectors: {

            size: EMBEDDING_DIMENSIONS,
            distance: "Cosine"

        }

    });

    /*
    =====================================
    Index documentId So We Can Delete /
    Filter By Document Efficiently
    =====================================
    */

    await client.createPayloadIndex(COLLECTION_NAME, {

        field_name: "documentId",
        field_schema: "keyword"

    });

    /*
    =====================================
    Index documentType So Search Can
    Be Scoped (e.g. Only Invoices)
    =====================================
    */

    await client.createPayloadIndex(COLLECTION_NAME, {

        field_name: "documentType",
        field_schema: "keyword"

    });

};
