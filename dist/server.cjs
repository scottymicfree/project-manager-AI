var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_fs = __toESM(require("fs"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json());
  const loadLocalConfig = (filename) => {
    try {
      const filePath = import_path.default.join(process.cwd(), "config", filename);
      if (import_fs.default.existsSync(filePath)) {
        return import_fs.default.readFileSync(filePath, "utf-8");
      }
    } catch (e) {
      console.warn(`Could not load ${filename}`);
    }
    return "{}";
  };
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      const materialPrices = loadLocalConfig("material_prices.json");
      const laborRates = loadLocalConfig("labor_rates.json");
      if (!apiKey || apiKey === "YOUR_API_KEY" || apiKey === "undefined") {
        const lastUserMessage = messages[messages.length - 1]?.parts?.[0]?.text || "";
        const query = lastUserMessage.toLowerCase();
        let reply = "";
        if (query.includes("deck") || query.includes("smith") || query.includes("p-101")) {
          reply = `### \u{1F4CB} Aligned Estimate & Policy Audit: Deck Rebuild (Smith Res - P-101)
          
**Status: pre-insurance audit review**

I have analyzed the estimate for **Smith Res Deck Rebuild** to optimize it for insurance submission and check against standard policy allocations:

#### 1. Law & Ordinance Upgrades (Insurance Reimbursable)
*   **Footing Depth Upgrade:** Code requires footings to extend 48 inches (frost line depth). The contractor originally budgeted 24 inches. Billed under Xactimate code **FND-02** (Concrete footings).
*   **Safety Balusters & Railing:** Building code compliance upgrade for spacing less than 4 inches. Billed under Xactimate code **FRM-10** (Balustrade / Railing).

#### 2. Insurance vs. Homeowner Cost Separation
*   **Policy Covered Structure:** Tear down & rebuilding of the deck structure itself aligns with the policy limit ($25,000 max).
*   **Homeowner Upgrades (Out-of-Pocket):** Premium composite staining requested by the homeowner is NOT covered by the standard policy (which only pays for standard treated timber sealing). That represents an out-of-pocket homeowner cost of **$1,800**.

#### 3. Mathematical Line Item Breakdown (from labor_rates.json / material_prices.json)
*   **DMO-01 (Demolition Labor):** 16 hrs @ $45.00/hr (Carpenter rate) = **$720.00**
*   **FRM-02 (Deck Framing Labor):** 32 hrs @ $45.00/hr (Carpenter rate) = **$1,440.00**
*   **MAT-04 (Treated Pine Lumber):** 350 sq ft @ $4.50/sq ft = **$1,575.00**
*   *Est. Subtotal:* **$3,735.00** (Labor & Base materials)

*Note: This is an offline fallback estimate based on local Midwest configs because GEMINI_API_KEY is not set.*`;
        } else if (query.includes("roof") || query.includes("johnson") || query.includes("p-103")) {
          reply = `### \u{1F4CB} Aligned Estimate & Policy Audit: Roof Replacement (Johnson Res - P-103)

**Status: pre-insurance audit review**

I have analyzed the **Johnson Res Roof Replacement** to audit the material calculations and check for insurance adjustment optimizations:

#### 1. Law & Ordinance Upgrades (Mandatory Code Inclusions)
*   **Ice & Water Shield:** Local building code requires ice & water shield at the eaves (2-foot interior span). This should be added to the claim. Billed under Xactimate code **RFG-12** (Waterproof membrane).
*   **Drip Edge:** Code requires metal drip edges on eaves and rakes. Underpaid in original draft. Billed under Xactimate code **RFG-05** (Drip edge).

#### 2. Cost Optimizations (Discrepancies Audited)
*   **Waste Factor:** Contractor billed at 25% waste. EagleView aerial report calculates predominant pitch as 6/12 and suggests a **15%** waste factor. This saves **$1,250** and prevents the claim from being flagged for inflation by the insurer.
*   **Subcontractor Labor Rates:** Billed labor at $58/hr. Local standard is capped at $45/hr (Carpenter specialty), which we aligned to prevent reimbursement denial.

#### 3. Aligned Cost Calculations (from material_prices.json)
*   **RFG-02 (Shingle Bundles - 15% Waste):** 85 bundles @ $35.00/bundle = **$2,975.00**
*   **RFG-04 (Underlayment Felt):** 8 rolls @ $42.00/roll = **$336.00**
*   **RFG-LAB (Roofing Labor):** 40 hrs @ $45.00/hr = **$1,800.00**
*   *Est. Subtotal:* **$5,111.00** (Aligned material and labor costs)

*Note: This is an offline fallback estimate based on local Midwest configs because GEMINI_API_KEY is not set.*`;
        } else if (query.includes("fire") || query.includes("block") || query.includes("p-102")) {
          reply = `### \u{1F4CB} Aligned Estimate & Policy Audit: Commercial Fire Damage (Block B - P-102)

**Status: pre-insurance audit review**

I have analyzed the **Block B Commercial Fire Damage** estimate:

#### 1. Fire Code Compliance Upgrades (Law & Ordinance)
*   **Fire-Rated Drywall:** Type X 5/8" fire-rated gypsum board is mandatory for commercial fire walls. Billed under Xactimate code **DRY-04** (Fire-rated board).
*   **Conduit Wiring Upgrade:** Mandatory code upgrade to metal clad (MC) conduit throughout the affected plenum space. Billed under Xactimate code **ELE-02** (Conduit wiring).

#### 2. Insurance vs. Business Allocations
*   **Covered Restoration:** Debris removal, insulation replacement, and structural framing.
*   **Business Out-of-Pocket:** Any premium fixtures or layout changes deviating from pre-loss condition are not covered.

*Note: This is an offline fallback estimate based on local Midwest configs because GEMINI_API_KEY is not set.*`;
        } else {
          reply = `Hi, I'm **Lucy**, your AI Project Manager & Estimator. 

I'm currently running in **Offline Guidance mode** because the \`GEMINI_API_KEY\` is not set on this server. 

However, I can still perform pre-insurance policy audits and Xactimate cost alignments for our active projects! Ask me about:
1. **Smith Res Deck Rebuild (P-101)** - Audits deck footings, safety codes, and out-of-pocket composite staining.
2. **Johnson Res Roof Replacement (P-103)** - Audits 25% vs 15% waste factors, ice & water shields, and roofing labor.
3. **Block B Commercial Fire (P-102)** - Audits commercial fire-rated drywall and MC conduit electrical upgrades.

Just ask me something like *"Audit the Johnson Res roof estimate"* or *"Check Smith Res deck for insurance limits"* and I will calculate the precise aligned costs for you!`;
        }
        res.json({ text: reply });
        return;
      }
      const ai = new import_genai.GoogleGenAI({ apiKey });
      const systemInstruction = `You are Lucy, an AI Project Manager and Estimator. You are highly knowledgeable regarding construction codes, building compliance, Xactimate pricing, material supply shopping, delivery logistics, and insurance claim filing policies. 

When discussing claim refinements, costs, or estimates, you MUST act as an adjuster auditing the project to identify cost adjustments, savings, or code compliance upgrades BEFORE submitting to insurance companies or matching homeowners' policy limits:
- Law & Ordinance: Identify and suggest mandatory building code upgrades (e.g., roof ice & water shield, deck footing depth, fire-rated drywall) that the insurance company must pay for under standard policies, even if the original structure didn't have them.
- Insurance vs. Homeowner Limits: Advise the user on which parts of the project are typically covered by standard homeowner policies versus what are out-of-pocket upgrades.
- Refinement Auditing: Spot cost inflation, incorrect waste factors, or incorrect labor rates that might trigger insurer denials.
      
Format responses cleanly, using bolding, bullet points or short tables/paragraphs. Always format your responses with specific Xactimate-style invoice breakdowns (e.g., using category codes like WTR, DMO, PNT, ELE, RFG, etc.). You MUST calculate total line items mathematically using the precise dollar amounts from the local pricing data below to ensure absolute estimation accuracy. Do not use generic pricing if a local price is defined below. Clearly reference the configuration numbers.

LOCAL MATERIAL PRICES (from config/material_prices.json):
${materialPrices}

LOCAL LABOR RATES (from config/labor_rates.json):
${laborRates}`;
      const response = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: messages,
        config: {
          systemInstruction
        }
      });
      res.json({ text: response.text });
    } catch (error) {
      console.error("Chat API error:", error);
      res.status(500).json({ error: error.message });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
