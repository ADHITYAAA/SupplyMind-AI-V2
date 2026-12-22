/*
=====================================
Retry With Exponential Backoff

Built For Transient Upstream AI API
Failures (Gemini 503 UNAVAILABLE /
429 RESOURCE_EXHAUSTED) — These Are
Momentary Overload On Google's Side,
Not Bugs In This App, And Almost
Always Succeed On A Second Or Third
Try A Few Seconds Later
=====================================
*/

const RETRYABLE_PATTERNS = [

    "503",
    "UNAVAILABLE",
    "429",
    "RESOURCE_EXHAUSTED",
    "high demand",
    "rate limit",
    "overloaded"

];

const isRetryableError = (error) => {

    const haystack =

        `${error?.status || ""} ${error?.code || ""} ${error?.message || ""}`
            .toLowerCase();

    return RETRYABLE_PATTERNS.some(

        (pattern) => haystack.includes(pattern.toLowerCase())

    );

};

export const retryWithBackoff = async (

    fn,

    {

        retries = 3,
        baseDelayMs = 800

    } = {}

) => {

    let lastError;

    for (let attempt = 0; attempt <= retries; attempt++) {

        try {

            return await fn();

        }

        catch (error) {

            lastError = error;

            const isLastAttempt = attempt === retries;

            if (isLastAttempt || !isRetryableError(error)) {

                throw error;

            }

            const delay = baseDelayMs * (2 ** attempt);

            console.log(

                `Retryable AI API error (attempt ${attempt + 1}/${retries + 1}) — ` +
                `retrying in ${delay}ms:`,
                error.message

            );

            await new Promise(

                (resolve) => setTimeout(resolve, delay)

            );

        }

    }

    throw lastError;

};
