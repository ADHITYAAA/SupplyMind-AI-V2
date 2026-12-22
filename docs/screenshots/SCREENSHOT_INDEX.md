# SupplyMind AI - Screenshot & Architectural Assets Index

This directory contains the genuine screenshots, system diagrams, and architectural workflows used in the **SupplyMind AI – An AI Intelligence Platform Using GraphRAG & LLMs** Project-I documentation.

---

### Index of Genuine Application Screenshots & Figures

| Filename | Figure Number in Report | Feature / Screen Shown | Document Section | Source / Origin |
| :--- | :---: | :--- | :--- | :--- |
| `fig_1_1_problem_context.png` | **Figure 1.1** | Supply Chain Data Fragmentation Context & Motivation | Section 1.3 (Need for the Project) | Review 0 Presentation (Slide 4) |
| `fig_3_1_feasibility_framework.png` | **Figure 3.1** | Technical, Resource & Implementation Feasibility | Section 3.4 (Feasibility Study) | Review 0 Presentation (Slide 11) |
| `fig_5_1_usecase.png` | **Figure 5.1** | UML Use Case Diagram for Enterprise Personas | Section 5.1 (Use Case Modeling) | Architectural UML Design |
| `fig_5_2_architecture.png` | **Figure 5.2** | Multi-Tiered System Architecture (Presentation -> API -> Dual-Store -> AI) | Section 5.2 (System Architecture) | Review 1 Presentation (Slide 12) |
| `fig_5_2_system_workflow.jpeg` | **Figure 5.3** | End-to-End System Workflow (Ingestion -> Parsing -> MongoDB/Neo4j -> Qdrant -> Copilot) | Section 5.2 (System Workflow) | Review 2 Presentation (Slide 5) |
| `fig_5_4_graph_schema.png` | **Figure 5.4** | Heterogeneous Supply Chain Knowledge Graph Metamodel (Neo4j LPG) | Section 5.3.5 (Knowledge Graph Engine) | Schema Design Specification |
| `fig_6_1_documents_csv_view.jpeg` | **Figure 6.1 / A.1.1** | Document Ingestion Table - CSV Pipeline View (`localhost:5173/documents`) | Section 6.5 / Appendix I | Review 2 Presentation (Slide 6) |
| `fig_6_2_documents_excel_view.jpeg` | **Figure 6.2 / A.1.2** | Document Ingestion Table - Excel Pipeline View (`localhost:5173/documents`) | Section 6.5 / Appendix I | Review 2 Presentation (Slide 7) |
| `fig_6_3_procurement_report_pdf.jpeg` | **Figure 6.3 / A.1.3** | Automated Procurement Audit PDF Report (`procurement-report.pdf`) | Section 6.5 / Appendix I | Review 2 Presentation (Slide 8) |
| `fig_6_4_knowledge_graph_explorer.jpeg` | **Figure 6.4 / A.1.4** | Interactive Knowledge Graph Explorer (`localhost:5173/graph` - Pressure Gauges `PRD-8502`) | Section 6.5 / Appendix I | Review 2 Presentation (Slide 9) |
| `fig_6_5_ai_copilot_workspace.jpeg` | **Figure 6.5 / A.1.5** | AI Procurement Copilot Console (`localhost:5173/copilot` - Query `SHIP-8501 details`) | Section 6.5 / Appendix I | Review 2 Presentation (Slide 10) |

---

### Manual Capture Instructions for Additional Environments (If Needed)

If capturing new live screenshots from a local staging environment:

1. **Document Management Cockpit (`fig_6_1_documents_csv_view.jpeg`):**
   * **URL:** `http://localhost:5173/documents`
   * **Action:** Click the "CSV" or "Excel" tab. Notice the upload drop-zone and table displaying `SupplyMind_Contract_CSV.csv`, status `Processed`, and pipeline tags: `Parsed`, `Graph`, `Embedded`, `Indexed`.
   * **Capture:** Full window capture showing navigation sidebar, header (`Nova Admin`), and table.

2. **Knowledge Graph Explorer (`fig_6_4_knowledge_graph_explorer.jpeg`):**
   * **URL:** `http://localhost:5173/graph`
   * **Action:** In the "Identifier" search input, enter `PRD-8502` and click "Search".
   * **Capture:** The central force-directed canvas displaying connected nodes (`INV-8501` -> `PO-8501` -> `Pressure Gauges PRD-8502` -> `Shelf-M4-08` -> `Rack-M4` -> `Ridgeline Storage`) and the right-hand panel titled `Entity Profile: 120 units (INV-PRD-8502)`.

3. **AI Procurement Copilot (`fig_6_5_ai_copilot_workspace.jpeg`):**
   * **URL:** `http://localhost:5173/copilot`
   * **Action:** Type `SHIP-8501 details` and submit.
   * **Capture:** The response block displaying shipping status, carrier (`Ridgeline Express Freight`), destination (`Ridgeline Storage`), associated PO/Invoice (`INV-8501 / PO-8501`), products, and grounded source chips (`SupplyMind_Combined_Word.docx (68%)`, `SupplyMind_Master_Shipment.pdf (68%)`).
