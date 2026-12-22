import asyncHandler from "../../common/utils/asyncHandler.js";

import reportsService from "./reports.service.js";

/*
=========================================
Download A Generated Report
(PDF Or Excel)
=========================================
*/

export const downloadReport = asyncHandler(async (req, res) => {

    const { type } = req.params;

    const format = req.query.format === "excel" ? "excel" : "pdf";

    const { buffer, filename, contentType } =

        await reportsService.generate(type, format);

    res.setHeader("Content-Type", contentType);

    res.setHeader(

        "Content-Disposition",

        `attachment; filename="${filename}"`

    );

    return res.status(200).send(buffer);

});
