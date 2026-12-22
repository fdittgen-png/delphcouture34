/* WebMCP: lets an AI agent in the visitor's browser read the atelier's details,
   browse the creations and fill in the contact form, from any page of the site.
   Every answer comes from the site's own pages, and no tool submits anything.
   Browsers without WebMCP ignore this file.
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

  const HOME = "index.html";
  const siteRoot = new URL("..", document.currentScript.src);
  const pageUrl = (page) => new URL(page, siteRoot).href;
  const here = location.pathname.endsWith("/")
    ? HOME
    : location.pathname.split("/").pop();

  // The facts live in one place: the page that shows them. Other pages fetch it.
  const pages = new Map([[here, Promise.resolve(document)]]);
  const load = (page) => {
    if (!pages.has(page)) {
      const request = fetch(pageUrl(page)).then(async (response) => {
        if (!response.ok) throw new Error(`${page}: ${response.status}`);
        return new DOMParser().parseFromString(await response.text(), "text/html");
      });
      request.catch(() => pages.delete(page)); // let the next call try again
      pages.set(page, request);
    }
    return pages.get(page);
  };
  const business = async () =>
    JSON.parse(
      (await load(HOME)).querySelector('script[type="application/ld+json"]')
        .textContent,
    )["@graph"].find((node) => node["@id"].endsWith("#business"));

  const text = (node) => (node ? node.textContent.replace(/\s+/g, " ").trim() : "");
  const string = { type: "string" };
  const object = (properties, required = Object.keys(properties)) => ({
    type: "object",
    properties,
    required,
  });
  const list = (properties) => ({ type: "array", items: object(properties) });
  const categories = {
    scene: "costumes-de-scene.html",
    couture: "couture-sur-mesure.html",
    interieur: "confection-interieur.html",
  };
  const form = document.getElementById("contact-form");
  const services = Array.from(form.elements.service.options, (o) => o.value)
    .filter(Boolean);
  const readOnly = { readOnlyHint: true };
  // Errors are returned, not thrown: Chrome hides a thrown message from the agent.
  const answer = (run) => async (input) => {
    try {
      return await run(input ?? {});
    } catch (error) {
      console.warn("WebMCP", error);
      return {
        error: "This page could not be read. Phone the atelier: +33 7 89 57 55 61.",
      };
    }
  };

  const tools = [
    {
      name: "get_business_info",
      title: "Coordonnées de l’atelier",
      description:
        "Get the name, owner, phone, email, postal address, areas served and Facebook page of Delph Couture 34, the dressmaking and costume atelier of Delphine Roger in Castelnau-de-Guers (Hérault, France).",
      inputSchema: object({}),
      outputSchema: object(
        {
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
          error: string,
        },
        [],
      ),
      annotations: readOnly,
      execute: answer(async () => {
        const atelier = await business();
        const address = atelier.address;
        return {
          name: atelier.name,
          alternateNames: atelier.alternateName,
          owner: atelier.founder.name,
          description: atelier.description,
          phone: atelier.telephone,
          email: atelier.email,
          address: `${address.streetAddress}, ${address.postalCode} ${address.addressLocality}, ${address.addressRegion}, France`,
          areasServed: atelier.areaServed.map((area) => area.name),
          website: atelier.url,
          socialPages: atelier.sameAs,
        };
      }),
    },
    {
      name: "get_services",
      title: "Savoir-faire, déroulé et questions",
      description:
        "Get the atelier's services (made-to-measure clothing, stage costumes, wedding dresses, alterations, upcycling, home furnishings) with the page of each, the steps of a project, and answers to common questions such as price and location. Prices are given by quote only. Texts are in French.",
      inputSchema: object({}),
      outputSchema: object(
        {
          services: list({ name: string, description: string, page: string }),
          steps: list({ name: string, description: string }),
          questions: list({ question: string, answer: string }),
          error: string,
        },
        [],
      ),
      annotations: readOnly,
      execute: answer(async () => {
        const [home, atelier] = await Promise.all([load(HOME), business()]);
        const all = (selector, read) =>
          Array.from(home.querySelectorAll(selector), read);
        return {
          services: atelier.makesOffer.map(({ itemOffered }) => ({
            name: itemOffered.name,
            description: itemOffered.description,
            page: itemOffered.url,
          })),
          steps: all(".method-step", (step) => ({
            name: text(step.querySelector("h3")),
            description: text(step.querySelector("p")),
          })),
          questions: all("#questions details", (item) => ({
            question: text(item.querySelector("summary")),
            // The first text of the answer, without the link that follows it.
            answer: text(item.querySelector("p").firstChild),
          })),
        };
      }),
    },
    {
      name: "show_creations",
      title: "Voir les créations",
      description:
        "Get one group of Delphine Roger's creations: titles, descriptions, photo addresses and the page that shows them. If the visitor is already on that page, it also scrolls to the photos.",
      inputSchema: object({
        category: {
          type: "string",
          enum: Object.keys(categories),
          description:
            "scene = stage costumes, couture = made-to-measure clothing, interieur = home furnishings.",
        },
      }),
      outputSchema: object(
        {
          page: string,
          creations: list({ title: string, type: string, description: string, photo: string }),
          error: string,
        },
        [],
      ),
      execute: answer(async ({ category }) => {
        if (!Object.hasOwn(categories, category))
          return { error: "category must be scene, couture or interieur." };
        const page = categories[category];
        const source = await load(page);
        if (source === document)
          document.getElementById("creations").scrollIntoView();
        return {
          page: `${pageUrl(page)}#creations`,
          creations: Array.from(source.querySelectorAll(".piece"), (piece) => {
            const caption = piece.querySelector("figcaption");
            return {
              title: text(caption.firstChild),
              type: text(caption.querySelector("span")),
              description: piece.querySelector("img").alt,
              photo: pageUrl(piece.querySelector("a").getAttribute("href")),
            };
          }),
        };
      }),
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
      execute: answer(async (input) => {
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
      }),
    },
  ];

  // A browser that refuses a tool must not affect the page or the other tools.
  tools.forEach((tool) => {
    Promise.resolve()
      .then(() => register(tool))
      .catch((error) => console.warn(`WebMCP: ${tool.name}`, error));
  });
})();
