import ExtractorFactory from "./extractor.factory.js";

/*
=====================================
Counterpart Type Map

For A Given Primary Document Type,
Which OTHER Type Is Worth Checking
For On The Same Page — And Which
Field, Unique To That Other Type's
Extractor, Proves It's Genuinely
Present (Not Just A Coincidental
Word Match)
=====================================
*/

const COUNTERPART_RULES = {

    Invoice: {

        type: "Shipment",

        isPresent: (entities) => !!entities.carrier

    },

    Shipment: {

        type: "Invoice",

        isPresent: (entities) =>
            !!entities.invoiceNumber && !!entities.totalAmount

    }

};

class EntityExtractionService {

    /*
    =====================================
    Extract Business Entities
    =====================================
    */

    async extract(documentType, text) {

        const extractor =

            ExtractorFactory.getExtractor(

                documentType

            );

        return await extractor.extract(

            text

        );

    }

    /*
    =====================================
    Detect A Second Document Type On
    The Same Page

    A Single Uploaded File Can Contain
    Both An Invoice And A Shipment
    Note (Or Similar Pairs). This Runs
    The Counterpart Type's Own
    Extractor Against The Same Text
    And Only Reports It As Genuinely
    Present If That Extractor Found
    Its Own Distinguishing Field —
    Not Just Because Some Text
    Happened To Be There
    =====================================
    */

    async detectSecondary(primaryType, text) {

        const rule = COUNTERPART_RULES[primaryType];

        if (!rule) {

            return null;

        }

        const counterpartExtractor =

            ExtractorFactory.getExtractor(

                rule.type

            );

        const counterpartEntities =

            await counterpartExtractor.extract(

                text

            );

        if (!rule.isPresent(counterpartEntities)) {

            return null;

        }

        return {

            secondaryType: rule.type,
            secondaryEntities: counterpartEntities

        };

    }

}

export default new EntityExtractionService();