export const CREATE_SUPPLIER = `

MERGE (supplier:Supplier {

    name: $supplierName

})

RETURN supplier

`;
export const SET_SUPPLIER_CONTRACT_TERMS = `

MATCH (supplier:Supplier {

    name: $supplierName

})

SET

    supplier.contractProduct = $productName,
    supplier.paymentTerms = $paymentTerms,
    supplier.deliveryPeriod = $deliveryPeriod,
    supplier.penaltyClause = $penaltyClause,
    supplier.contractStartDate = $contractStartDate,
    supplier.contractEndDate = $contractEndDate

RETURN supplier

`;
