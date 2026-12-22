import asyncHandler from "../../common/utils/asyncHandler.js";
import ApiResponse from "../../common/responses/ApiResponse.js";
import ApiError from "../../common/errors/ApiError.js";
import { HTTP_STATUS } from "../../common/constants/index.js";

import graphRagService from "../intelligence/rag/graphrag.service.js";

/*
=========================================
Retrieve GraphRAG Context For A Query
(Semantic Search + Graph Traversal —
No LLM Answer Generation Yet)
=========================================
*/

export const getContext = asyncHandler(async (req, res) => {

    const { query, limit, documentType } = req.body;

    if (!query || !query.trim()) {

        throw new ApiError(

            HTTP_STATUS.BAD_REQUEST,
            "A query is required."

        );

    }

    const context = await graphRagService.retrieve(

        query,

        {

            limit: limit ? Number(limit) : 5,
            documentType: documentType || null

        }

    );

    return res.status(HTTP_STATUS.OK).json(

        new ApiResponse(

            HTTP_STATUS.OK,
            "Context retrieved successfully.",
            context

        )

    );

});
