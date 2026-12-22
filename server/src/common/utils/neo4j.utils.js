/*
=====================================
Convert Neo4j Driver Values
(Nodes / Integers / Arrays) Into
Plain JSON-Safe Values
=====================================
*/

const toPlain = (value) => {

    if (value === null || value === undefined) {

        return null;

    }

    /*
    =====================================
    Neo4j Integer
    =====================================
    */

    if (typeof value.toNumber === "function") {

        return value.toNumber();

    }

    /*
    =====================================
    Neo4j Node
    =====================================
    */

    if (value.properties) {

        return toPlain(value.properties);

    }

    /*
    =====================================
    Array
    =====================================
    */

    if (Array.isArray(value)) {

        return value
            .map(toPlain)
            .filter((item) => item !== null);

    }

    /*
    =====================================
    Plain Object
    =====================================
    */

    if (typeof value === "object") {

        const result = {};

        for (const key of Object.keys(value)) {

            result[key] = toPlain(value[key]);

        }

        return result;

    }

    return value;

};

/*
=====================================
Convert A Neo4j Result Into An
Array Of Plain Row Objects
=====================================
*/

export const toPlainRecords = (result) => {

    return result.records.map((record) => {

        const row = {};

        for (const key of record.keys) {

            row[key] = toPlain(record.get(key));

        }

        return row;

    });

};

/*
=====================================
Convert A Neo4j Result's First Row
(Or Null If No Rows)
=====================================
*/

export const toPlainRecord = (result) => {

    const rows = toPlainRecords(result);

    return rows.length > 0 ? rows[0] : null;

};
