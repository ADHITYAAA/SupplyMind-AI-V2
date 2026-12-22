import asyncHandler from "../../common/utils/asyncHandler.js";
import ApiResponse from "../../common/responses/ApiResponse.js";
import ApiError from "../../common/errors/ApiError.js";
import { HTTP_STATUS } from "../../common/constants/index.js";
import { toPlainRecord } from "../../common/utils/neo4j.utils.js";

import graphService from "./graph.service.js";

import {

    GET_SUPPLIER_NETWORK,
    TRACE_PRODUCT,
    GET_SHIPMENT_DETAIL,
    GET_DOCUMENT_PROVENANCE,
    GET_WAREHOUSE_STRUCTURE

} from "./queries/search.query.js";

/*
=========================================
Get Supplier Network
=========================================
*/

export const getSupplierNetwork = asyncHandler(async (req, res) => {

    const result = await graphService.execute(

        GET_SUPPLIER_NETWORK,

        {

            supplierName: req.params.supplierName

        }

    );

    const network = toPlainRecord(result);

    if (!network || !network.supplier) {

        throw new ApiError(

            HTTP_STATUS.NOT_FOUND,
            "Supplier not found in the knowledge graph."

        );

    }

    /*
    =====================================
    Merge The Direct-SUPPLIES Path

    A Standalone Purchase Order Document
    (No Invoice Involved) Reaches Its
    Supplier Via A Separate "SUPPLIES"
    Relationship, Not "ISSUED -> Invoice
    -> REFERS_TO". Both Paths Are
    Queried Separately Above So Neither
    Blocks The Other, Then Combined
    Here — Deduplicated By Each Node's
    Own Identifier So A PO That
    Somehow Matched Both Paths Isn't
    Shown Twice
    =====================================
    */

    const dedupeById = (items, idField) => {

        const seen = new Set();

        return items.filter((item) => {

            const id = item?.[idField];

            if (!id || seen.has(id)) return false;

            seen.add(id);
            return true;

        });

    };

    network.purchaseOrders = dedupeById(

        [

            ...(network.purchaseOrders || []),
            ...(network.directPurchaseOrders || [])

        ],

        "poNumber"

    );

    network.products = dedupeById(

        [

            ...(network.products || []),
            ...(network.directProducts || [])

        ],

        "productId"

    );

    delete network.directPurchaseOrders;
    delete network.directProducts;

    return res.status(HTTP_STATUS.OK).json(

        new ApiResponse(

            HTTP_STATUS.OK,
            "Supplier network fetched successfully.",
            network

        )

    );

});

/*
=========================================
Trace Product Supply Chain
=========================================
*/

export const traceProduct = asyncHandler(async (req, res) => {

    const result = await graphService.execute(

        TRACE_PRODUCT,

        {

            productId: req.params.productId

        }

    );

    const trace = toPlainRecord(result);

    if (!trace || !trace.product) {

        throw new ApiError(

            HTTP_STATUS.NOT_FOUND,
            "Product not found in the knowledge graph."

        );

    }

    return res.status(HTTP_STATUS.OK).json(

        new ApiResponse(

            HTTP_STATUS.OK,
            "Product trace fetched successfully.",
            trace

        )

    );

});

/*
=========================================
Get Shipment Detail
=========================================
*/

export const getShipmentDetail = asyncHandler(async (req, res) => {

    const result = await graphService.execute(

        GET_SHIPMENT_DETAIL,

        {

            shipmentId: req.params.shipmentId

        }

    );

    const shipment = toPlainRecord(result);

    if (!shipment || !shipment.shipment) {

        throw new ApiError(

            HTTP_STATUS.NOT_FOUND,
            "Shipment not found in the knowledge graph."

        );

    }

    return res.status(HTTP_STATUS.OK).json(

        new ApiResponse(

            HTTP_STATUS.OK,
            "Shipment detail fetched successfully.",
            shipment

        )

    );

});

/*
=========================================
Get Document Provenance
=========================================
*/

export const getDocumentProvenance = asyncHandler(async (req, res) => {

    const result = await graphService.execute(

        GET_DOCUMENT_PROVENANCE,

        {

            documentId: req.params.documentId

        }

    );

    const provenance = toPlainRecord(result);

    if (!provenance || !provenance.document) {

        throw new ApiError(

            HTTP_STATUS.NOT_FOUND,
            "Document not found in the knowledge graph."

        );

    }

    return res.status(HTTP_STATUS.OK).json(

        new ApiResponse(

            HTTP_STATUS.OK,
            "Document provenance fetched successfully.",
            provenance

        )

    );

});

/*
=========================================
Get Warehouse Structure
=========================================
*/

export const getWarehouseStructure = asyncHandler(async (req, res) => {

    const rawInput = req.params.warehouseId;

    /*
    =====================================
    Accept Either Format The User Might
    Type — The Natural Name ("Central
    Warehouse") Or The Internal Slug
    Key ("CENTRAL_WAREHOUSE"). Normalize
    The Raw Input Into The Slug Shape
    Too, So Whichever One They Typed,
    One Of The Two Comparisons Matches
    =====================================
    */

    const normalizedSlug =

        rawInput
            .trim()
            .replace(/\s+/g, "_")
            .toUpperCase();

    const result = await graphService.execute(

        GET_WAREHOUSE_STRUCTURE,

        {

            warehouseName: rawInput.trim(),
            warehouseId: normalizedSlug

        }

    );

    const rows = result.records.map((record) => ({

        rack: record.get("rack"),
        shelf: record.get("shelf"),
        product: record.get("product"),
        inventory: record.get("inventory")

    }));

    if (rows.length === 0 || !result.records[0].get("warehouse")) {

        throw new ApiError(

            HTTP_STATUS.NOT_FOUND,
            "Warehouse not found in the knowledge graph."

        );

    }

    const warehouse =
        result.records[0].get("warehouse").properties;

    return res.status(HTTP_STATUS.OK).json(

        new ApiResponse(

            HTTP_STATUS.OK,
            "Warehouse structure fetched successfully.",
            {

                warehouse,

                racks: rows

                    .filter((row) => row.rack)
                    .reduce((racks, row) => {

                        const rackId = row.rack.properties.rackId;

                        let rack = racks.find(

                            (item) => item.rackId === rackId

                        );

                        if (!rack) {

                            rack = {

                                ...row.rack.properties,
                                shelves: []

                            };

                            racks.push(rack);

                        }

                        if (row.shelf) {

                            const shelfId =
                                row.shelf.properties.shelfId;

                            let shelf = rack.shelves.find(

                                (item) => item.shelfId === shelfId

                            );

                            if (!shelf) {

                                shelf = {

                                    ...row.shelf.properties,
                                    products: []

                                };

                                rack.shelves.push(shelf);

                            }

                            if (

                                row.product &&
                                !shelf.products.find(

                                    (item) =>
                                        item.productId ===
                                        row.product.properties.productId

                                )

                            ) {

                                shelf.products.push({

                                    ...row.product.properties,

                                    inventory:
                                        row.inventory ?
                                            row.inventory.properties :
                                            null

                                });

                            }

                        }

                        return racks;

                    }, [])

            }

        )

    );

});
