import reportsRepository from "./reports.repository.js";
import pdfGenerator from "./generators/pdf.generator.js";
import excelGenerator from "./generators/excel.generator.js";

import ApiError from "../../common/errors/ApiError.js";
import { HTTP_STATUS } from "../../common/constants/index.js";

/*
=====================================
Report Definitions
(Column Layout Per Report Type)
=====================================
*/

const REPORT_DEFINITIONS = {

    inventory: {

        title: "Inventory Report",

        columns: [

            { header: "Product", key: "productName", width: 3 },
            { header: "Code", key: "productCode", width: 2 },
            { header: "Warehouse", key: "warehouseName", width: 3 },
            { header: "Current Stock", key: "currentStock", width: 2 },
            { header: "Reserved", key: "reservedStock", width: 2 },
            { header: "Available", key: "availableStock", width: 2 },
            { header: "Reorder Level", key: "reorderLevel", width: 2 },
            { header: "Status", key: "stockStatus", width: 2 }

        ],

        getRows: () =>
            reportsRepository.getInventoryReportRows()

    },

    procurement: {

        title: "Procurement Report",

        columns: [

            { header: "PO Number", key: "poNumber", width: 2 },
            { header: "Supplier", key: "supplierName", width: 3 },
            { header: "Status", key: "status", width: 2 },
            { header: "Order Date", key: "orderDate", width: 2 },
            { header: "Expected Delivery", key: "expectedDeliveryDate", width: 2 },
            { header: "Total Amount", key: "totalAmount", width: 2 }

        ],

        getRows: () =>
            reportsRepository.getProcurementReportRows()

    },

    supplier: {

        title: "Supplier Report",

        columns: [

            { header: "Supplier Name", key: "supplierName", width: 3 },
            { header: "Code", key: "supplierCode", width: 2 },
            { header: "Email", key: "email", width: 3 },
            { header: "Phone", key: "phone", width: 2 },
            { header: "Status", key: "status", width: 2 },
            { header: "Created", key: "createdAt", width: 2 }

        ],

        getRows: () =>
            reportsRepository.getSupplierReportRows()

    }

};

class ReportsService {

    /*
    =====================================
    Generate A Report File
    (PDF Or Excel) For A Given Type
    =====================================
    */

    async generate(reportType, format) {

        const definition = REPORT_DEFINITIONS[reportType];

        if (!definition) {

            throw new ApiError(

                HTTP_STATUS.BAD_REQUEST,

                `Unknown report type: ${reportType}. ` +
                `Valid types are: ${Object.keys(REPORT_DEFINITIONS).join(", ")}.`

            );

        }

        const rows = await definition.getRows();

        const timestamp =

            new Date()
                .toISOString()
                .slice(0, 10);

        if (format === "excel") {

            const buffer =
                excelGenerator.generate(

                    definition.title,
                    definition.columns,
                    rows

                );

            return {

                buffer,

                filename:
                    `${reportType}-report-${timestamp}.xlsx`,

                contentType:
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"

            };

        }

        if (format === "pdf") {

            const buffer =
                await pdfGenerator.generate(

                    definition.title,
                    definition.columns,
                    rows

                );

            return {

                buffer,

                filename:
                    `${reportType}-report-${timestamp}.pdf`,

                contentType: "application/pdf"

            };

        }

        throw new ApiError(

            HTTP_STATUS.BAD_REQUEST,

            "format must be either 'pdf' or 'excel'."

        );

    }

}

export default new ReportsService();
