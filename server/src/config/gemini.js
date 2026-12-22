import { GoogleGenAI } from "@google/genai";

let client = null;

/*
=====================================
Get Gemini Client
(Lazily Initialized Singleton)
=====================================
*/

export const getGeminiClient = () => {

    if (!client) {

        if (!process.env.GEMINI_API_KEY) {

            throw new Error(
                "GEMINI_API_KEY is not set in the environment."
            );

        }

        client = new GoogleGenAI({

            apiKey: process.env.GEMINI_API_KEY,

            /*
            =====================================
            The SDK Also Checks The
            GOOGLE_GENAI_USE_VERTEXAI System
            Environment Variable — If It's Set
            To True Anywhere On The Machine
            (Common After Installing The Google
            Cloud SDK For An Unrelated Project),
            It Silently Routes Every Request
            Through Vertex AI's OAuth2 Auth
            Instead Of This API Key, Causing An
            "Expected OAuth 2 Access Token" Error
            Even With A Perfectly Valid Key.

            Forcing It False Here Makes This App
            Immune To That Ambient Setting
            =====================================
            */

            vertexai: false

        });

    }

    return client;

};

/*
=====================================
Embedding Model Configuration
=====================================
*/

export const EMBEDDING_MODEL = "gemini-embedding-001";

export const EMBEDDING_DIMENSIONS = 768;

/*
=====================================
Generation Model Configuration
(Gemini 2.0 / 2.5 Are Being Retired
Through Late 2026 — Gemini 3.5 Flash
Is The Current GA Workhorse Model)
=====================================
*/

export const GENERATION_MODEL =
    process.env.GEMINI_CHAT_MODEL || "gemini-3.5-flash";

console.log(

    "\n🤖 Gemini Chat Model In Use :",
    GENERATION_MODEL,
    process.env.GEMINI_CHAT_MODEL ?
        "(from GEMINI_CHAT_MODEL env var)" :
        "(default — GEMINI_CHAT_MODEL not set)",
    "\n"

);
