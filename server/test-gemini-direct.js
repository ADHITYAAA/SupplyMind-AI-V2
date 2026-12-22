/*
=====================================
Standalone Gemini Connectivity Test

Run with: node test-gemini-direct.js YOUR_API_KEY

This does NOT use the app, the SDK, or
anything else — just plain Node fetch,
identical to what curl just proved
works on your machine. If THIS fails
with the same OAuth error, the problem
is specifically Node's network stack
on your machine (most likely a system
proxy that curl uses automatically but
Node's fetch does not), not this app's
code.
=====================================
*/

const apiKey = process.argv[2];

if (!apiKey) {

    console.error("Usage: node test-gemini-direct.js YOUR_API_KEY");
    process.exit(1);

}

console.log("Node version:", process.version);
console.log("HTTP_PROXY  :", process.env.HTTP_PROXY || "(not set)");
console.log("HTTPS_PROXY :", process.env.HTTPS_PROXY || "(not set)");
console.log("NO_PROXY    :", process.env.NO_PROXY || "(not set)");
console.log("");

const url =
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:batchEmbedContents?key=${apiKey}`;

const body = {

    requests: [

        {

            model: "models/gemini-embedding-001",

            content: {

                parts: [{ text: "test" }]

            }

        }

    ]

};

console.log("Sending request via Node's built-in fetch...\n");

fetch(url, {

    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)

})

    .then(async (response) => {

        const json = await response.json();

        console.log("HTTP status:", response.status);

        if (response.ok) {

            console.log(

                "✅ SUCCESS — Node's fetch reached Gemini and got a " +
                "real embedding back."

            );

            console.log(

                "Vector length:",
                json.embeddings?.[0]?.values?.length

            );

        }

        else {

            console.log(

                "❌ FAILED — same as curl would fail. Full response:"

            );

            console.log(JSON.stringify(json, null, 2));

        }

    })

    .catch((error) => {

        console.log(

            "❌ Request itself threw an error (network-level, before " +
            "any HTTP response):"

        );

        console.log(error);

    });
