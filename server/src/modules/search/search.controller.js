import asyncHandler from "../../common/utils/asyncHandler.js";
import ApiResponse from "../../common/responses/ApiResponse.js";
import ApiError from "../../common/errors/ApiError.js";
import { HTTP_STATUS } from "../../common/constants/index.js";

import vectorService from "../intelligence/embeddings/vector.service.js";

/*
=========================================
Semantic Search Across Uploaded Documents
=========================================
*/

export const semanticSearch = asyncHandler(async (req, res) => {

    const { query, limit, documentType } = req.body;

    if (!query || !query.trim()) {

        throw new ApiError(

            HTTP_STATUS.BAD_REQUEST,
            "A search query is required."

        );

    }

    const results = await vectorService.search(

        query,

        {

            limit: limit ? Number(limit) : 5,
            documentType: documentType || null

        }

    );

    return res.status(HTTP_STATUS.OK).json(

        new ApiResponse(

            HTTP_STATUS.OK,
            "Search completed successfully.",
            {

                query,
                results

            }

        )

    );

});
