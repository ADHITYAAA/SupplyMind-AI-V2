import graphService from "../graph.service.js";

import {

    CREATE_SUPPLIER,
    SET_SUPPLIER_CONTRACT_TERMS

} from "../queries/supplier.query.js";

class SupplierBuilder {

    async build(entities) {

        console.log("\n====== SUPPLIER BUILDER ======");

        console.log("Supplier:", entities.supplierName);

        if (!entities.supplierName) {

            console.log("No supplier found.");

            return;

        }

        const result = await graphService.execute(

            CREATE_SUPPLIER,

            {

                supplierName: entities.supplierName

            }

        );

        console.log("Neo4j Result:", result.summary.counters.updates());

        console.log("==============================\n");

    }

    /*
    =====================================
    Build From A Supplier Contract
    Document — Creates/Merges The
    Supplier Node And Attaches The
    Contract's Terms As Properties
    =====================================
    */

    async buildWithContractTerms(entities) {

        console.log("\n====== SUPPLIER BUILDER (CONTRACT) ======");

        console.log("Supplier:", entities.supplierName);

        if (!entities.supplierName) {

            console.log("No supplier found.");

            return;

        }

        await graphService.execute(

            CREATE_SUPPLIER,

            {

                supplierName: entities.supplierName

            }

        );

        await graphService.execute(

            SET_SUPPLIER_CONTRACT_TERMS,

            {

                supplierName: entities.supplierName,
                productName: entities.productName,
                paymentTerms: entities.paymentTerms,
                deliveryPeriod: entities.deliveryPeriod,
                penaltyClause: entities.penaltyClause,
                contractStartDate: entities.contractStartDate,
                contractEndDate: entities.contractEndDate

            }

        );

        console.log("==============================\n");

    }

}

export default new SupplierBuilder();