import InvoiceExtractor from "./extractors/invoice.extractor.js";
import PurchaseOrderExtractor from "./extractors/purchase-order.extractor.js";
import ShipmentExtractor from "./extractors/shipment.extractor.js";
import SupplierContractExtractor from "./extractors/supplier-contract.extractor.js";

class ExtractorFactory {

    getExtractor(documentType) {

        switch (documentType) {

            case "Invoice":

                return InvoiceExtractor;

            case "Purchase Order":

                return PurchaseOrderExtractor;

            case "Shipment":

                return ShipmentExtractor;

            case "Supplier Contract":

                return SupplierContractExtractor;

            default:

                return InvoiceExtractor;

        }

    }

}

export default new ExtractorFactory();