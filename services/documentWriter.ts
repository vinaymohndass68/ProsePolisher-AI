
import { 
  Document, 
  Packer, 
  Paragraph, 
  TextRun, 
  HeadingLevel, 
  Table, 
  TableRow, 
  TableCell, 
  WidthType, 
  BorderStyle, 
  AlignmentType,
  VerticalAlign,
  ShadingType
} from "docx";
import FileSaver from "file-saver";

export const generateAndSaveWordDoc = async (text: string, originalFileName: string) => {
  try {
    const lines = text.split('\n');
    const children: any[] = [];
    
    let currentTableRows: string[][] = [];
    let isInsideTable = false;

    const flushTable = () => {
      if (currentTableRows.length > 0) {
        // Filter out the separator line (| --- | --- |)
        const dataRows = currentTableRows.filter(row => !row.every(cell => cell.trim().match(/^-+$/)));
        
        if (dataRows.length > 0) {
          const table = new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: dataRows.map((rowData, rowIndex) => {
              const isHeader = rowIndex === 0;
              return new TableRow({
                children: rowData.map(cellText => new TableCell({
                  children: [new Paragraph({
                    children: [new TextRun({
                      text: cellText.trim(),
                      bold: isHeader,
                    })],
                    alignment: isHeader ? AlignmentType.CENTER : AlignmentType.LEFT,
                  })],
                  shading: isHeader ? {
                    fill: "F1F5F9",
                    type: ShadingType.CLEAR,
                  } : undefined,
                  verticalAlign: VerticalAlign.CENTER,
                  margins: {
                    top: 100,
                    bottom: 100,
                    left: 100,
                    right: 100,
                  },
                })),
              });
            }),
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
              bottom: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
              left: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
              right: { style: BorderStyle.SINGLE, size: 1, color: "CBD5E1" },
              insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: "E2E8F0" },
              insideVertical: { style: BorderStyle.SINGLE, size: 1, color: "E2E8F0" },
            },
          });
          children.push(table);
          children.push(new Paragraph({ text: "" })); // Spacer after table
        }
      }
      currentTableRows = [];
      isInsideTable = false;
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // Check for table line
      if (line.startsWith('|') && line.endsWith('|')) {
        isInsideTable = true;
        const cells = line.split('|').filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
        currentTableRows.push(cells);
        continue;
      } else if (isInsideTable) {
        flushTable();
      }

      if (!line && !isInsideTable) {
        children.push(new Paragraph({ text: "" }));
        continue;
      }

      // Handle headings
      let heading: any = undefined;
      let cleanText = line;

      if (line.startsWith('### ')) {
        heading = HeadingLevel.HEADING_3;
        cleanText = line.replace('### ', '');
      } else if (line.startsWith('## ')) {
        heading = HeadingLevel.HEADING_2;
        cleanText = line.replace('## ', '');
      } else if (line.startsWith('# ')) {
        heading = HeadingLevel.HEADING_1;
        cleanText = line.replace('# ', '');
      }

      children.push(new Paragraph({
        text: cleanText,
        heading: heading,
        spacing: {
          before: heading ? 240 : 120,
          after: 120,
        },
      }));
    }

    // Final flush if document ends with a table
    if (isInsideTable) flushTable();

    const doc = new Document({
      sections: [
        {
          properties: {},
          children: children,
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    const nameWithoutExt = originalFileName.replace(/\.[^/.]+$/, "");
    const newFileName = `${nameWithoutExt}_polished.docx`;
    
    const saveAs = (FileSaver as any).saveAs || FileSaver;
    saveAs(blob, newFileName);
    
  } catch (error) {
    console.error("Error generating DOCX:", error);
    throw new Error("Failed to generate the corrected Word document.");
  }
};
