import { GENERATION_MODEL } from "../../../config/gemini.js";
import { generateContentREST } from "../../../config/gemini-rest.js";

import graphRagService from "../rag/graphrag.service.js";
import businessQueryService from "./business-query.service.js";
import { retryWithBackoff } from "../../../common/utils/retry.js";

const SYSTEM_INSTRUCTION = `
You are the SupplyMind AI Procurement Copilot, an assistant for a supply
chain and procurement platform.

Answer the user's question using ONLY the context provided below. Two
kinds of context may appear:

1. "Complete Company Records" — exact counts, sums, and full lists
   pulled directly from the database. When present, this is the
   authoritative, complete picture. ALWAYS use it (not your own
   arithmetic guesses) for any total, count, "how many", "highest",
   "lowest", "combined", or "list everything" style question.

2. "Relevant Document Excerpts" / "Related Structured Data" — a
   sample of matching content from uploaded documents and the
   knowledge graph. This is useful for specific, narrow questions
   about one supplier/invoice/shipment, but is NOT the complete
   picture — do not treat it as exhaustive.

Rules:
- If neither source contains enough information to answer, say so
  plainly. Do not guess or invent figures, dates, IDs, or names.
- When you state a fact (an amount, a date, an ID, a status), it must
  come directly from the provided context.
- Be concise and business-appropriate. Prefer short paragraphs or a
  brief list over long prose.
- Do not mention "the context" or "the documents" explicitly to the
  user — just answer as if you know the supply chain directly.
`.trim();

class CopilotService {

    /*
    =====================================
    Answer A Question Using
    GraphRAG-Retrieved Context, Plus
    Exact Database Aggregates For
    Broad/Analytical Questions
    =====================================
    */

    async ask(query, { limit = 12, documentType = null } = {}) {

        console.log("\n====== COPILOT SERVICE ======");

        console.log("Question :", query);

        const needsCompleteData =
            businessQueryService.isAggregateQuestion(query);

        console.log("Aggregate Question :", needsCompleteData);

        /*
        =====================================
        Run Semantic Search And (If Needed)
        The Exact Database Aggregation In
        Parallel — They're Independent
        =====================================
        */

        const [context, completeData] = await Promise.all([

            graphRagService.retrieve(

                query,

                { limit, documentType }

            ),

            needsCompleteData ?

                businessQueryService.gatherCompleteData() :

                Promise.resolve(null)

        ]);

        let contextText = context.contextText;

        if (completeData) {

            const structuredBlock =
                businessQueryService.formatForPrompt(completeData);

            contextText =
                contextText ?

                    `${structuredBlock}\n\n${contextText}` :

                    structuredBlock;

        }

        if (!contextText) {

            console.log("No Context Found — Skipping Gemini Call");
            console.log("==============================\n");

            return {

                answer:
                    "I don't have any information about that in the " +
                    "documents that have been uploaded so far.",

                sources: [],
                graphFactCount: 0

            };

        }

        const prompt =
            `Context:\n\n${contextText}\n\n` +
            `Question: ${query}`;

        let response;

        try {

            response = await retryWithBackoff(() =>

                generateContentREST(

                    process.env.GEMINI_API_KEY,
                    GENERATION_MODEL,
                    prompt,

                    {

                        systemInstruction: SYSTEM_INSTRUCTION,

                        /*
                        =====================================
                        "MINIMAL" Requires Thought Signatures
                        To Be Passed Back Between Turns, Or
                        Gemini Returns A 400. Each Copilot
                        Question Here Is An Independent,
                        Single-Turn Request With No Thought
                        Signature — So "LOW" Is The Correct,
                        Reliable Setting For This Use Case
                        =====================================
                        */

                        thinkingLevel: "LOW"

                    }

                )

            );

        }

        catch (error) {

            const isRateLimitOrOutage =

                /503|429|UNAVAILABLE|RESOURCE_EXHAUSTED|overloaded|rate limit/i

                    .test(error.message || "");

            console.error(

                "Gemini Generation Failed:",
                error.message

            );

            console.log("==============================\n");

            if (isRateLimitOrOutage) {

                return {

                    answer:
                        "The AI model is temporarily overloaded on " +
                        "Google's side. This usually clears within a " +
                        "minute — please try asking again shortly.",

                    sources: [],
                    graphFactCount: 0,
                    temporaryFailure: true

                };

            }

            /*
            =====================================
            Not A Rate Limit / Outage — Something
            Else Went Wrong With The Request Itself.
            Say So Distinctly, So This Doesn't Get
            Mistaken For A Transient Google Issue
            =====================================
            */

            return {

                answer:
                    "Something went wrong generating an answer for " +
                    "that question. This isn't a temporary Google " +
                    "issue — please try rephrasing the question, or " +
                    "check the server logs for the underlying error.",

                sources: [],
                graphFactCount: 0,
                temporaryFailure: false

            };

        }

        console.log("==============================\n");

        return {

            answer: response.text,

            sources:
                context.chunks.map((chunk) => ({

                    documentId: chunk.documentId,
                    documentType: chunk.documentType,
                    originalFileName: chunk.originalFileName,
                    score: chunk.score

                })),

            graphFactCount: context.graphFacts.length,

            usedCompleteData: !!completeData

        };

    }

}

export default new CopilotService();
