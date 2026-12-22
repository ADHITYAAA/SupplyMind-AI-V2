import XLSX from "xlsx";

class ExcelGenerator {

    /*
    =====================================
    Build An Excel Workbook Buffer
    From A Title, Column Definitions,
    And An Array Of Row Objects
    =====================================
    */

    generate(title, columns, rows) {

        const sheetRows =

            rows.map((row) => {

                const sheetRow = {};

                columns.forEach((column) => {

                    sheetRow[column.header] =

                        row[column.key] ?? "";

                });

                return sheetRow;

            });

        const worksheet =
            XLSX.utils.json_to_sheet(sheetRows);

        worksheet["!cols"] =

            columns.map((column) => ({

                wch: column.width || 20

            }));

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(

            workbook,

            worksheet,

            title.slice(0, 31)

        );

        return XLSX.write(workbook, {

            type: "buffer",
            bookType: "xlsx"

        });

    }

}

export default new ExcelGenerator();
