/* WebMCP: lets an AI agent in the visitor's browser read the atelier's details,
   browse the creations and prepare an email. Every answer comes from the page
   itself. Browsers without WebMCP ignore this file.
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
  const graph = JSON.parse(
    document.querySelector('script[type="application/ld+json"]').textContent,
  )["@graph"];
  const business = graph.find((node) => node["@type"] === "LocalBusiness");
  const sectionUrl = (id) => new URL(`#${id}`, business.url).href;
  const scrollTo = (id) => document.getElementById(id).scrollIntoView();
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
          owner: graph.find((node) => node["@type"] === "Person").name,
          description: business.description,
          phone: business.telephone,
          email: business.email,
          address: `${address.streetAddress}, ${address.postalCode} ${address.addressLocality}, ${address.addressRegion}, France`,
          areasServed: business.areaServed,
          website: business.url,
          socialPages: business.sameAs,
        };
      },
    },
    {
      name: "get_services",
      title: "Savoir-faire et questions pratiques",
      description:
        "Get the atelier's services (stage costumes, made-to-measure clothing and wedding dresses, alterations and upcycling, home furnishings) and its answers on quotes, appointments and lead times. Prices are given by quote only. Texts are in French.",
      inputSchema: object({}),
      outputSchema: object({
        services: list({ name: string, description: string, url: string }),
        questions: list({ question: string, answer: string }),
      }),
      annotations: readOnly,
      execute: async () => ({
        services: Array.from(document.querySelectorAll(".service"), (item) => ({
          name: text(item.querySelector("h3")),
          description: text(item.querySelector("p")),
          url: sectionUrl(item.id),
        })),
        questions: Array.from(
          document.querySelectorAll(".faq-list details"),
          (item) => ({
            question: text(item.querySelector("summary").firstChild),
            answer: text(item.querySelector("p")),
          }),
        ),
      }),
    },
    {
      name: "show_creations",
      title: "Voir les créations",
      description:
        "Show Delphine Roger's selected creations on the page, filtered by category, and return their titles, descriptions and photo addresses.",
      inputSchema: object(
        {
          category: {
            type: "string",
            enum: ["all", "scene", "couture", "interieur"],
            description:
              "scene = stage costumes, couture = made-to-measure clothing, interieur = home furnishings. Defaults to all.",
          },
        },
        [],
      ),
      outputSchema: object(
        {
          creations: list({
            title: string,
            type: string,
            description: string,
            photo: string,
          }),
          error: string,
        },
        [],
      ),
      execute: async ({ category = "all" } = {}) => {
        const filter = Array.from(
          document.querySelectorAll("[data-filter]"),
        ).find((button) => button.dataset.filter === category);
        if (!filter)
          return {
            error: "category must be all, scene, couture or interieur.",
          };
        filter.click();
        scrollTo("realisations");
        return {
          creations: Array.from(
            document.querySelectorAll(".work:not([hidden])"),
            (card) => ({
              title: text(card.querySelector("h3")),
              type: text(card.querySelector("figcaption p")),
              description: card.querySelector("img").alt,
              photo: card.querySelector("[data-gallery]").href,
            }),
          ),
        };
      },
    },
    {
      name: "prepare_project_email",
      title: "Préparer un email à l’atelier",
      description:
        "Prepare an email to Delphine Roger about a sewing or costume project. Returns a mailto link holding the draft and shows the contact section. Nothing is sent: the visitor opens the link, reviews the message and sends it from their own mail application.",
      inputSchema: object(
        {
          project: {
            type: "string",
            description:
              "The visitor's idea in their own words, preferably in French: garment or item, occasion, inspirations.",
          },
          date: {
            type: "string",
            description: "When the visitor needs the piece, if known.",
          },
          name: { type: "string", description: "The visitor's name, if given." },
        },
        ["project"],
      ),
      outputSchema: object(
        {
          sent: { type: "boolean" },
          mailto: string,
          to: string,
          subject: string,
          body: string,
          phone: string,
          error: string,
        },
        [],
      ),
      execute: async ({ project, date, name } = {}) => {
        const clean = (value) => String(value ?? "").trim().slice(0, 1200);
        if (!clean(project))
          return { error: "project is required: describe the visitor's idea." };
        const subject = "Projet de création — Delph Couture 34";
        const body = [
          "Bonjour Delphine,",
          clean(project),
          clean(date) && `Date souhaitée : ${clean(date)}`,
          clean(name),
        ]
          .filter(Boolean)
          .join("\r\n\r\n");
        scrollTo("contact");
        return {
          sent: false,
          mailto: `mailto:${business.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
          to: business.email,
          subject,
          body,
          phone: business.telephone,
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
