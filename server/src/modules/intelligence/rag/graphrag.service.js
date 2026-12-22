import vectorService from "../embeddings/vector.service.js";
import graphService from "../../graph/graph.service.js";

import { toPlainRecord } from "../../../common/utils/neo4j.utils.js";

import {

    GET_DOCUMENT_PROVENANCE,
    GET_INVOICE_CONTEXT,
    GET_SHIPMENT_DETAIL

} from "../../graph/queries/search.query.js";

class GraphRAGService {

    /*
    =====================================
    Retrieve Context For A Query
    By Combining:
      1. Semantic Search (Qdrant)
      2. Graph Traversal (Neo4j)
    =====================================
    */

    async retrieve(query, { limit = 12, documentType = null } = {}) {

        console.log("\n====== GRAPHRAG SERVICE ======");

        console.log("Query :", query);

        /*
        =====================================
        Semantic Search
        =====================================
        */

        const chunks = await vectorService.search(

            query,

            { limit, documentType }

        );

        if (chunks.length === 0) {

            console.log("No Matching Chunks Found");
            console.log("==============================\n");

            return {

                chunks: [],
                graphFacts: [],
                contextText: ""

            };

        }

        /*
        =====================================
        Expand Each Matched Document
        Into Its Graph Neighborhood
        =====================================
        */

        const documentIds = [

            ...new Set(

                chunks.map((chunk) => chunk.documentId)

            )

        ];

        const graphFactsPerDocument = await Promise.all(

            documentIds.map(

                (documentId) => this.expandDocument(documentId)

            )

        );

        const graphFacts = graphFactsPerDocument.flat();

        const contextText =
            this.formatContext(chunks, graphFacts);

        console.log("Chunks Retrieved :", chunks.length);

        console.log("Graph Facts Retrieved :", graphFacts.length);

        console.log("==============================\n");

        return {

            chunks,
            graphFacts,
            contextText

        };

    }

    /*
    =====================================
    Given A Document ID, Find What It
    Generated In The Graph And Pull
    Its Full Structured Context
    =====================================
    */

    async expandDocument(documentId) {

        const provenance =
            toPlainRecord(

                await graphService.execute(

                    GET_DOCUMENT_PROVENANCE,

                    { documentId }

                )

            );

        if (

            !provenance ||
            !provenance.generatedEntities ||
            provenance.generatedEntities.length === 0

        ) {

            return [];

        }

        const facts = (

            await Promise.all(

                provenance.generatedEntities.map(

                    async (entity) => {

                        if (entity.invoiceNumber) {

                            const invoiceContext =
                                toPlainRecord(

                                    await graphService.execute(

                                        GET_INVOICE_CONTEXT,

                                        {
                                            invoiceNumber:
                                                entity.invoiceNumber
                                        }

                                    )

                                );

                            return invoiceContext ?

                                { type: "Invoice", data: invoiceContext } :

                                null;

                        }

                        if (entity.shipmentId) {

                            const shipmentContext =
                                toPlainRecord(

                                    await graphService.execute(

                                        GET_SHIPMENT_DETAIL,

                                        {
                                            shipmentId:
                                                entity.shipmentId
                                        }

                                    )

                                );

                            return shipmentContext ?

                                { type: "Shipment", data: shipmentContext } :

                                null;

                        }

                        return null;

                    }

                )

            )

        )

            .filter(Boolean);

        return facts;

    }

    /*
    =====================================
    Format Chunks + Graph Facts Into
    A Single Context Block Ready To
    Hand To An LLM Prompt
    =====================================
    */

    formatContext(chunks, graphFacts) {

        const sections = [];

        sections.push("Relevant Document Excerpts:");

        chunks.forEach((chunk, index) => {

            sections.push(

                `[${index + 1}] (${chunk.documentType} — ${chunk.originalFileName})\n${chunk.text}`

            );

        });

        if (graphFacts.length > 0) {

            sections.push("\nRelated Structured Data:");

            graphFacts.forEach((fact) => {

                sections.push(

                    `- ${fact.type}: ${JSON.stringify(fact.data)}`

                );

            });

        }

        return sections.join("\n\n");

    }

}

export default new GraphRAGService();
