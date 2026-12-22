import asyncHandler from "../../common/utils/asyncHandler.js";
import ApiResponse from "../../common/responses/ApiResponse.js";
import ApiError from "../../common/errors/ApiError.js";
import { HTTP_STATUS } from "../../common/constants/index.js";

import copilotService from "../intelligence/ai/copilot.service.js";

/*
=========================================
Ask The AI Procurement Copilot
=========================================
*/

export const ask = asyncHandler(async (req, res) => {

    const { question, limit, documentType } = req.body;

    if (!question || !question.trim()) {

        throw new ApiError(

            HTTP_STATUS.BAD_REQUEST,
            "A question is required."

        );

    }

    const result = await copilotService.ask(

        question,

        {

            /*
            =====================================
            Default Raised From 5 To 12

            With 5, A Genuinely Relevant Chunk
            Can Lose Its Spot To Unrelated
            Content Purely By Vector-Similarity
            Chance, Especially As More Documents
            Accumulate — Causing The Same
            Question To Sometimes Find An
            Answer And Sometimes Not
            =====================================
            */

            limit: limit ? Number(limit) : 12,
            documentType: documentType || null

        }

    );

    return res.status(HTTP_STATUS.OK).json(

        new ApiResponse(

            HTTP_STATUS.OK,
            "Answer generated successfully.",
            result

        )

    );

});
