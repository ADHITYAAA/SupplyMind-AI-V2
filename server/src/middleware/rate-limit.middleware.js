import rateLimit from "express-rate-limit";

/*
=====================================
Login Rate Limiter

Stops Repeated Password-Guessing
Against A Single Account. Counts
Per IP Address, Not Per Account, So
It Also Blunts A Broad Credential-
Stuffing Attempt Across Many Accounts
From One Source
=====================================
*/

export const loginRateLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    max: 10,

    standardHeaders: true,
    legacyHeaders: false,

    message: {

        success: false,

        message:
            "Too many login attempts. Please wait 15 minutes and " +
            "try again."

    }

});

/*
=====================================
Upload Rate Limiter

Stops Someone From Hammering The
Document Pipeline (Parsing +
Embedding + Graph Building Are All
Real Work — This Protects Against
Both Abuse And Accidental Runaway
Scripts)
=====================================
*/

export const uploadRateLimiter = rateLimit({

    windowMs: 5 * 60 * 1000,

    max: 20,

    standardHeaders: true,
    legacyHeaders: false,

    message: {

        success: false,

        message:
            "Too many uploads in a short time. Please wait a few " +
            "minutes and try again."

    }

});
