/* WebMCP: lets an AI agent in the visitor's browser read the atelier's details,
   browse the creations and fill in the contact form. Every answer comes from the
   page itself and no tool submits anything. Browsers without WebMCP ignore this file.
   Draft specification: https://webmachinelearning.github.io/webmcp/ */
(() => {
  "use strict";
  // Chrome and ChatGPT use document.modelContext. The current draft moves
  // registration to window.toolManager and groups the descriptive fields.
  const legacy = document.modelContext;
  const current = window.toolManager;
  const register =
    typeof legacy?.registerTool === "function"
      ? (tool) => legacy.registerTool(tool)
      : typeof current?.registerTool === "function"
        ? ({ name, execute, ...naturalLanguageProperties }) =>
            current.registerTool({ name, execute, naturalLanguageProperties })
        : null;
  if (!register) return;

  const text = (element) =>
    element ? element.textContent.replace(/\s+/g, " ").trim() : "";
  const string = { type: "string" };
  const object = (properties, required = Object.keys(properties)) => ({
    type: "object",
    properties,
    required,
  });
  const list = (properties) => ({ type: "array", items: object(properties) });
  const data = Array.from(
    document.querySelectorAll('script[type="application/ld+json"]'),
    (script) => JSON.parse(script.textContent),
  );
  const business = data.find((node) => node["@id"]?.endsWith("#business"));
  const form = document.getElementById("contact-form");
  const services = Array.from(form.elements.service.options, (o) => o.value)
    .filter(Boolean);
  const sections = {
    scene: "realisations",
    couture: "couture",
    interieur: "confection",
  };
  // Errors are returned, not thrown: Chrome hides a thrown message from the agent.
  const readOnly = { readOnlyHint: true };

  const tools = [
    {
      name: "get_business_info",
      title: "Coordonnées de l’atelier",
      description:
        "Get the name, owner, phone, email, postal address, areas served and Facebook page of Delph Couture 34, the dressmaking and costume atelier of Delphine Roger in Castelnau-de-Guers (Hérault, France).",
      inputSchema: object({}),
      outputSchema: object({
        name: string,
        alternateNames: { type: "array", items: string },
        owner: string,
        description: string,
        phone: string,
        email: string,
        address: string,
        areasServed: { type: "array", items: string },
        website: string,
        socialPages: { type: "array", items: string },
      }),
      annotations: readOnly,
      execute: async () => {
        const address = business.address;
        return {
          name: business.name,
          alternateNames: business.alternateName,
          owner: business.founder.name,
          description: business.description,
          phone: business.telephone,
          email: business.email,
          address: `${address.streetAddress}, ${address.postalCode} ${address.addressLocality}, ${address.addressRegion}, France`,
          areasServed: business.areaServed.map((area) => area.name),
          website: business.url,
          socialPages: business.sameAs,
        };
      },
    },
    {
      name: "get_services",
      title: "Savoir-faire et déroulé",
      description:
        "Get the atelier's services (made-to-measure clothing, stage costumes, wedding dresses, alterations, upcycling, home furnishings) and the steps of a project. Prices are given by quote only. Texts are in French.",
      inputSchema: object({}),
      outputSchema: object({
        services: list({ name: string, description: string }),
        steps: list({ name: string, description: string }),
      }),
      annotations: readOnly,
      execute: async () => ({
        services: business.makesOffer.map(({ itemOffered }) => ({
          name: itemOffered.name,
          description: itemOffered.description,
        })),
        steps: Array.from(document.querySelectorAll(".method-step"), (step) => ({
          name: text(step.querySelector("h3")),
          description: text(step.querySelector("p")),
        })),
      }),
    },
    {
      name: "show_creations",
      title: "Voir les créations",
      description:
        "Scroll the page to one group of Delphine Roger's creations and return their titles, descriptions and photo addresses.",
      inputSchema: object({
        category: {
          type: "string",
          enum: Object.keys(sections),
          description:
            "scene = stage costumes, couture = made-to-measure clothing, interieur = home furnishings.",
        },
      }),
      outputSchema: object(
        {
          creations: list({ title: string, description: string, photo: string }),
          error: string,
        },
        [],
      ),
      execute: async ({ category } = {}) => {
        if (!Object.hasOwn(sections, category))
          return { error: "category must be scene, couture or interieur." };
        const section = document.getElementById(sections[category]);
        section.scrollIntoView();
        return {
          creations: Array.from(
            section.querySelectorAll(".gallery-item"),
            (item) => {
              const image = item.querySelector("img");
              return {
                title: text(item.querySelector(".gallery-caption").firstChild),
                description: image.alt,
                photo: image.src,
              };
            },
          ),
        };
      },
    },
    {
      name: "prepare_project_request",
      title: "Préparer une demande de devis",
      description:
        "Fill in the contact form on the page with the visitor's sewing or costume project, for them to review. Nothing is sent: the visitor presses « Envoyer ma demande », which opens their own mail application, and sends the email from there.",
      inputSchema: object(
        {
          message: {
            type: "string",
            description:
              "The visitor's project in their own words, preferably in French: garment or item, occasion, date needed, inspirations.",
          },
          service: {
            type: "string",
            enum: services,
            description: "Type of project.",
          },
          name: { type: "string", description: "The visitor's name, if given." },
          email: {
            type: "string",
            description: "The visitor's email address, if given.",
          },
        },
        ["message"],
      ),
      outputSchema: object(
        {
          sent: { type: "boolean" },
          missing: { type: "array", items: string },
          nextStep: string,
          error: string,
        },
        [],
      ),
      execute: async (input = {}) => {
        const value = (key) => String(input[key] ?? "").trim();
        if (!value("message"))
          return { error: "message is required: describe the project." };
        if (value("service") && !services.includes(value("service")))
          return { error: `service must be one of: ${services.join(", ")}.` };
        // Keep what the visitor already typed when the agent gives no value.
        ["name", "email", "service", "message"].forEach((key) => {
          if (value(key)) form.elements[key].value = value(key);
        });
        form.scrollIntoView({ block: "center" });
        return {
          sent: false,
          missing: ["name", "email"].filter(
            (key) => !form.elements[key].value.trim(),
          ),
          nextStep:
            "The visitor reviews the form and presses « Envoyer ma demande », then sends the email from their mail application.",
        };
      },
    },
  ];

  // A browser that refuses a tool must not affect the page or the other tools.
  tools.forEach((tool) => {
    Promise.resolve()
      .then(() => register(tool))
      .catch((error) => console.warn(`WebMCP: ${tool.name}`, error));
  });
})();
