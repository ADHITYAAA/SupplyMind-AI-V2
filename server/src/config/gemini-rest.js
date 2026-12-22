/*
=====================================
Raw REST Calls To The Gemini API

The @google/genai SDK Authenticates
Via A Custom "x-goog-api-key" HTTP
Header. On At Least One Real Machine
Testing This App, That Header Gets
Silently Stripped Somewhere In The
Network Path (Antivirus / Windows
Defender Network Protection / A
Corporate Or ISP Proxy / A VPN),
Causing Google To Respond As If No
Credential Was Sent At All — Even
Though The Same Key Works Perfectly
Via A Plain "?key=" URL parameter.

These Functions Bypass The SDK
Entirely For The Two Calls This App
Needs, Using The Exact Request Style
Confirmed Working By A Direct curl
Test: A Plain HTTPS POST With The
Key As A URL Query Parameter, Not
As A Custom Header
=====================================
*/

const BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

/*
=====================================
Batch Embed Content
=====================================
*/

export const embedContentREST = async (

    apiKey,
    model,
    texts,
    { taskType, outputDimensionality } = {}

) => {

    const url =
        `${BASE_URL}/models/${model}:batchEmbedContents?key=${apiKey}`;

    console.log(

        "\n🌐 [REST] Calling Gemini directly via fetch —",
        `key ends in ...${apiKey.slice(-6)}`,
        "\n"

    );

    const body = {

        requests: texts.map((text) => ({

            model: `models/${model}`,

            content: {

                parts: [{ text }]

            },

            taskType,
            outputDimensionality

        }))

    };

    const response = await fetch(url, {

        method: "POST",

        headers: {

            "Content-Type": "application/json"

        },

        body: JSON.stringify(body)

    });

    const json = await response.json();

    if (!response.ok) {

        throw new Error(

            JSON.stringify(json)

        );

    }

    return json;

};

/*
=====================================
Generate Content
=====================================
*/

export const generateContentREST = async (

    apiKey,
    model,
    prompt,
    { systemInstruction, thinkingLevel } = {}

) => {

    const url =
        `${BASE_URL}/models/${model}:generateContent?key=${apiKey}`;

    const body = {

        contents: [

            {

                parts: [{ text: prompt }]

            }

        ],

        ...(systemInstruction && {

            systemInstruction: {

                parts: [{ text: systemInstruction }]

            }

        }),

        ...(thinkingLevel && {

            generationConfig: {

                thinkingConfig: {

                    thinkingLevel

                }

            }

        })

    };

    const response = await fetch(url, {

        method: "POST",

        headers: {

            "Content-Type": "application/json"

        },

        body: JSON.stringify(body)

    });

    const json = await response.json();

    if (!response.ok) {

        throw new Error(

            JSON.stringify(json)

        );

    }

    const text =
        json.candidates?.[0]?.content?.parts?.[0]?.text;

    return { text, raw: json };

};
