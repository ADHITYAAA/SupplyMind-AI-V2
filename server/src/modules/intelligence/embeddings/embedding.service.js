import {

    EMBEDDING_MODEL,
    EMBEDDING_DIMENSIONS

} from "../../../config/gemini.js";

import { embedContentREST } from "../../../config/gemini-rest.js";

import chunkUtil from "./chunk.util.js";
import { retryWithBackoff } from "../../../common/utils/retry.js";

/*
=====================================
Gemini's Batch Endpoint Accepts
Multiple Texts Per Call, But We Cap
The Batch Size To Stay Well Within
Request Size Limits
=====================================
*/

const BATCH_SIZE = 20;

class EmbeddingService {

    /*
    =====================================
    Chunk Text And Generate An
    Embedding For Each Chunk
    =====================================
    */

    async embedDocument(text) {

        const chunks = chunkUtil.split(text);

        if (chunks.length === 0) {

            console.log("No Text To Embed");

            return [];

        }

        console.log("\n====== EMBEDDING SERVICE ======");

        console.log("Chunks To Embed :", chunks.length);

        const embeddedChunks = [];

        for (

            let i = 0;
            i < chunks.length;
            i += BATCH_SIZE

        ) {

            const batch =
                chunks.slice(i, i + BATCH_SIZE);

            const vectors =
                await this.embedBatch(

                    batch.map((chunk) => chunk.text)

                );

            batch.forEach((chunk, index) => {

                embeddedChunks.push({

                    chunkIndex: chunk.chunkIndex,
                    text: chunk.text,
                    embedding: vectors[index],
                    embeddingModel: EMBEDDING_MODEL

                });

            });

        }

        console.log(

            "Embeddings Generated :",
            embeddedChunks.length

        );

        console.log("================================\n");

        return embeddedChunks;

    }

    /*
    =====================================
    Embed A Single Text
    (Used For Search Queries, Where
    taskType Must Be RETRIEVAL_QUERY
    To Match Correctly Against
    RETRIEVAL_DOCUMENT Embeddings)
    =====================================
    */

    async embedQuery(text) {

        const vectors =
            await this.embedBatch(

                [text],
                "RETRIEVAL_QUERY"

            );

        return vectors[0];

    }

    /*
    =====================================
    Call Gemini's embedContent
    For A Batch Of Texts
    =====================================
    */

    async embedBatch(

        texts,
        taskType = "RETRIEVAL_DOCUMENT"

    ) {

        if (!process.env.GEMINI_API_KEY) {

            throw new Error(

                "GEMINI_API_KEY is not set in the environment."

            );

        }

        try {

            const response =

                await retryWithBackoff(() =>

                    embedContentREST(

                        process.env.GEMINI_API_KEY,
                        EMBEDDING_MODEL,
                        texts,

                        {

                            taskType,
                            outputDimensionality:
                                EMBEDDING_DIMENSIONS

                        }

                    )

                );

            return response.embeddings.map(

                (embedding) => embedding.values

            );

        }

        catch (error) {

            console.error(

                "Gemini Embedding Request Failed After Retries:",
                error.message

            );

            throw error;

        }

    }

}

export default new EmbeddingService();
