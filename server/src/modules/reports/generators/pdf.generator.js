import PDFDocument from "pdfkit";

const PAGE_MARGIN = 40;
const ROW_HEIGHT = 20;
const HEADER_FONT_SIZE = 9;
const ROW_FONT_SIZE = 9;

class PdfGenerator {

    /*
    =====================================
    Build A Simple Tabular PDF Report
    Buffer From A Title, Column
    Definitions, And An Array Of Rows
    =====================================
    */

    generate(title, columns, rows) {

        return new Promise((resolve, reject) => {

            const doc = new PDFDocument({

                margin: PAGE_MARGIN,
                size: "A4",
                layout: "landscape"

            });

            const chunks = [];

            doc.on("data", (chunk) => chunks.push(chunk));

            doc.on("end", () => resolve(Buffer.concat(chunks)));

            doc.on("error", reject);

            const pageWidth =
                doc.page.width - (PAGE_MARGIN * 2);

            const totalWeight =

                columns.reduce(

                    (sum, column) =>
                        sum + (column.width || 1),

                    0

                );

            const columnWidths =

                columns.map((column) =>
                    ((column.width || 1) / totalWeight) *
                    pageWidth
                );

            /*
            =====================================
            Title + Generated Timestamp
            =====================================
            */

            doc
                .fontSize(16)
                .text(title, { align: "left" });

            doc
                .fontSize(9)
                .fillColor("#666666")
                .text(

                    `Generated : ${new Date().toISOString()}`,

                    { align: "left" }

                );

            doc.fillColor("#000000");

            doc.moveDown(1);

            const drawHeader = () => {

                let x = PAGE_MARGIN;

                const y = doc.y;

                doc
                    .fontSize(HEADER_FONT_SIZE)
                    .font("Helvetica-Bold");

                columns.forEach((column, index) => {

                    doc.text(

                        column.header,

                        x,

                        y,

                        {

                            width: columnWidths[index],
                            ellipsis: true

                        }

                    );

                    x += columnWidths[index];

                });

                doc
                    .font("Helvetica")
                    .fontSize(ROW_FONT_SIZE);

                doc.moveDown(1.2);

                doc

                    .moveTo(PAGE_MARGIN, doc.y)

                    .lineTo(

                        doc.page.width - PAGE_MARGIN,
                        doc.y

                    )

                    .strokeColor("#cccccc")

                    .stroke();

                doc.moveDown(0.3);

            };

            drawHeader();

            /*
            =====================================
            Rows
            (With Pagination)
            =====================================
            */

            rows.forEach((row) => {

                if (

                    doc.y + ROW_HEIGHT >
                    doc.page.height - PAGE_MARGIN

                ) {

                    doc.addPage();

                    drawHeader();

                }

                let x = PAGE_MARGIN;

                const y = doc.y;

                columns.forEach((column, index) => {

                    const value =
                        row[column.key];

                    doc.text(

                        value === undefined ||
                        value === null ?
                            "-" :
                            String(value),

                        x,

                        y,

                        {

                            width: columnWidths[index],
                            ellipsis: true

                        }

                    );

                    x += columnWidths[index];

                });

                doc.moveDown(1);

            });

            if (rows.length === 0) {

                doc
                    .fillColor("#666666")
                    .text("No data available.");

            }

            doc.end();

        });

    }

}

export default new PdfGenerator();
