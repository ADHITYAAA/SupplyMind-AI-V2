import RegexUtils from "../regex.utils.js";

/*
=====================================
Supplier Contract Extractor

Expected Document Format (Matches
The Example In The Project's Own
Spec Document):

Supplier               <name>
Product                <name>
Payment Terms          Net 30 days
Delivery Period        15 days
Penalty                2% for delayed delivery
Contract Start Date    DD-MMM-YYYY
Contract End Date      DD-MMM-YYYY

Note: As With The Invoice/Shipment
Extractors, Avoid Repeating A Field
Label Word In The Document's Own
Title (E.g. Don't Title It "Supplier
Contract" Right Above A "Supplier:
..." Field Line) — Once The Universal
Parser Strips Newlines, A Repeated
Label Word Earlier In The Text Can
Get Matched Instead Of The Real
Field. This Is The Same Constraint
Documented For The Shipment Extractor
=====================================
*/

class SupplierContractExtractor {

    async extract(text) {

        const entities = {

            documentType: "Supplier Contract",

            supplierName: RegexUtils.find(

                /Supplier\s*:?\s*(.*?)\s+(?:Product|Payment\s*Terms|Delivery\s*Period|Penalty|Contract)/i,

                text

            ),

            productName: RegexUtils.find(

                /Product\s*:?\s*(.*?)\s+(?:Payment\s*Terms|Delivery\s*Period|Penalty|Contract)/i,

                text

            ),

            paymentTerms: RegexUtils.find(

                /Payment\s*Terms\s*:?\s*(.*?)\s+(?:Delivery\s*Period|Penalty|Contract)/i,

                text

            ),

            deliveryPeriod: RegexUtils.find(

                /Delivery\s*Period\s*:?\s*(.*?)\s+(?:Penalty|Contract)/i,

                text

            ),

            penaltyClause: RegexUtils.find(

                /Penalty\s*:?\s*(.*?)\s+(?:Contract\s*Start|Contract\s*End|$)/i,

                text

            ),

            contractStartDate: RegexUtils.find(

                /Contract\s*Start\s*Date\s*:?\s*([0-9]{1,2}-[A-Za-z]{3}-[0-9]{4})/i,

                text

            ),

            contractEndDate: RegexUtils.find(

                /Contract\s*End\s*Date\s*:?\s*([0-9]{1,2}-[A-Za-z]{3}-[0-9]{4})/i,

                text

            ),

            rawText: text

        };

        return entities;

    }

}

export default new SupplierContractExtractor();
