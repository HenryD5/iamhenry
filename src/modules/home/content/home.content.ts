import type {
  BuiltItem,
  AboutContactItem,
  AboutFacet,
  PortfolioAssistantShowcase,
  PortfolioCaseStudy,
  PortfolioProject,
  PortfolioToolShowcaseContent,
  QuestionItem,
  StackFacet,
} from "../types/home-content.types";
import type { OrbitDot, OrbitRing } from "../types/hero.types";

export const stackVisual: "video" | "illustration" = "video";

export const stackVideo = {
  basePath: "/media/stack-tres-cuerpos",
  nightBasePath: "/media/stack-tres-cuerpos-noche",
  width: 1200,
  height: 900,
} as const;

export const stackOrbitRings = [
  { radiusX: 210, radiusY: 74, opacity: 0.3 },
  { radiusX: 150, radiusY: 52, opacity: 0.3, isDashed: true },
  { radiusX: 92, radiusY: 32, opacity: 0.3 },
] as const satisfies readonly OrbitRing[];

export const closingOrbitRings = [
  { radiusX: 250, radiusY: 92, opacity: 0.3 },
  { radiusX: 178, radiusY: 64, opacity: 0.3, isDashed: true },
  { radiusX: 108, radiusY: 38, opacity: 0.3 },
] as const satisfies readonly OrbitRing[];

export const closingOrbitDots = [
  { x: 84, y: 85, radius: 9, colorToken: "var(--primary-400)" },
  { x: 118, y: 188, radius: 7, colorToken: "var(--tertiary-400)" },
  { x: 360, y: 118, radius: 6, colorToken: "var(--primary-300)" },
] as const satisfies readonly OrbitDot[];

export const stackBarHeights = [38, 55, 46, 72, 64, 100] as const;

export const questionItems: readonly QuestionItem[] = [
  {
    id: "who",
    promptKey: "question.items.who.prompt",
    answerKey: "question.items.who.answer",
    emphasisKey: "question.items.who.emphasis",
    miniCards: [
      {
        labelKey: "question.items.who.cards.now.label",
        valueKey: "question.items.who.cards.now.value",
      },
      {
        labelKey: "question.items.who.cards.company.label",
        valueKey: "question.items.who.cards.company.value",
      },
      {
        labelKey: "question.items.who.cards.experience.label",
        valueKey: "question.items.who.cards.experience.value",
      },
    ],
  },
  {
    id: "technologies",
    promptKey: "question.items.technologies.prompt",
    answerKey: "question.items.technologies.answer",
    miniCards: [
      {
        labelKey: "question.items.technologies.cards.frontend.label",
        valueKey: "question.items.technologies.cards.frontend.value",
      },
      {
        labelKey: "question.items.technologies.cards.backend.label",
        valueKey: "question.items.technologies.cards.backend.value",
      },
      {
        labelKey: "question.items.technologies.cards.data.label",
        valueKey: "question.items.technologies.cards.data.value",
      },
    ],
  },
  {
    id: "work",
    promptKey: "question.items.work.prompt",
    answerKey: "question.items.work.answer",
    miniCards: [
      {
        labelKey: "question.items.work.cards.now.label",
        valueKey: "question.items.work.cards.now.value",
      },
      {
        labelKey: "question.items.work.cards.before.label",
        valueKey: "question.items.work.cards.before.value",
      },
      {
        labelKey: "question.items.work.cards.leadership.label",
        valueKey: "question.items.work.cards.leadership.value",
      },
    ],
  },
  {
    id: "projects",
    promptKey: "question.items.projects.prompt",
    answerKey: "question.items.projects.answer",
    miniCards: [
      {
        labelKey: "question.items.projects.cards.imports.label",
        valueKey: "question.items.projects.cards.imports.value",
      },
      {
        labelKey: "question.items.projects.cards.commerce.label",
        valueKey: "question.items.projects.cards.commerce.value",
      },
      {
        labelKey: "question.items.projects.cards.marketplace.label",
        valueKey: "question.items.projects.cards.marketplace.value",
      },
    ],
  },
  {
    id: "ai",
    promptKey: "question.items.ai.prompt",
    answerKey: "question.items.ai.answer",
    miniCards: [
      {
        labelKey: "question.items.ai.cards.venture.label",
        valueKey: "question.items.ai.cards.venture.value",
      },
      {
        labelKey: "question.items.ai.cards.focus.label",
        valueKey: "question.items.ai.cards.focus.value",
      },
      {
        labelKey: "question.items.ai.cards.flows.label",
        valueKey: "question.items.ai.cards.flows.value",
      },
    ],
  },
] as const satisfies readonly QuestionItem[];

export const stackFacets: readonly StackFacet[] = [
  {
    id: "software",
    titleKey: "stack.facets.software.title",
    descriptionKey: "stack.facets.software.description",
    groups: [
      {
        titleKey: "stack.groups.frontend",
        items: [
          "Vue",
          "Nuxt",
          "React",
          "Next.js",
          "Angular",
          "TypeScript",
          "JavaScript",
        ],
      },
      {
        titleKey: "stack.groups.backend",
        items: ["Node.js", "NestJS", "Python", "MongoDB"],
      },
    ],
  },
  {
    id: "ai",
    titleKey: "stack.facets.ai.title",
    descriptionKey: "stack.facets.ai.description",
    feature: { name: "BlueX", descriptionKey: "stack.facets.ai.bluex" },
    groups: [
      {
        titleKey: "stack.groups.ai",
        items: ["Agentes de IA", "Prompting", "Bots"],
      },
      {
        titleKey: "stack.groups.automation",
        items: ["n8n", "Webhooks", "Scripts"],
      },
    ],
  },
  {
    id: "data",
    titleKey: "stack.facets.data.title",
    descriptionKey: "stack.facets.data.description",
    groups: [
      { titleKey: "stack.groups.tools", items: ["Power BI", "Looker Studio"] },
    ],
  },
] as const satisfies readonly StackFacet[];

export const portfolioProjects: readonly PortfolioProject[] = [
  {
    name: "Shypper",
    image: "/images/projects/shypper-portada.jpg",
    imagePlaceholder:
      "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAADqADAAQAAAABAAAAEAAAAAD/7QA4UGhvdG9zaG9wIDMuMAA4QklNBAQAAAAAAAA4QklNBCUAAAAAABDUHYzZjwCyBOmACZjs+EJ+/8AAEQgAEAAOAwEiAAIRAQMRAf/EAB8AAAEFAQEBAQEBAAAAAAAAAAABAgMEBQYHCAkKC//EALUQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+v/EAB8BAAMBAQEBAQEBAQEAAAAAAAABAgMEBQYHCAkKC//EALURAAIBAgQEAwQHBQQEAAECdwABAgMRBAUhMQYSQVEHYXETIjKBCBRCkaGxwQkjM1LwFWJy0QoWJDThJfEXGBkaJicoKSo1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/bAEMACQkJCQkJEAkJEBYQEBAWHhYWFhYeJh4eHh4eJi4mJiYmJiYuLi4uLi4uLjc3Nzc3N0BAQEBASEhISEhISEhISP/bAEMBCwwMEhESHxERH0szKjNLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS//dAAQAAf/aAAwDAQACEQMRAD8A6f7RqhTKfaOfXcOfyrm2XxXPK6rLcIASQSZRx6YBGfrXsBSfoDn69aaElPEnb0yK7J1lOya0OSNJx1TP/9k=",
    altKey: "portfolio.projects.shypper.alt",
    descriptionKey: "portfolio.projects.shypper.description",
  },
  {
    name: "Paes",
    image: "/images/projects/paes-portada.jpg",
    imagePlaceholder:
      "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAADqADAAQAAAABAAAAEAAAAAD/7QA4UGhvdG9zaG9wIDMuMAA4QklNBAQAAAAAAAA4QklNBCUAAAAAABDUHYzZjwCyBOmACZjs+EJ+/8AAEQgAEAAOAwEiAAIRAQMRAf/EAB8AAAEFAQEBAQEBAAAAAAAAAAABAgMEBQYHCAkKC//EALUQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+v/EAB8BAAMBAQEBAQEBAQEAAAAAAAABAgMEBQYHCAkKC//EALURAAIBAgQEAwQHBQQEAAECdwABAgMRBAUhMQYSQVEHYXETIjKBCBRCkaGxwQkjM1LwFWJy0QoWJDThJfEXGBkaJicoKSo1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/bAEMACQkJCQkJEAkJEBYQEBAWHhYWFhYeJh4eHh4eJi4mJiYmJiYuLi4uLi4uLjc3Nzc3N0BAQEBASEhISEhISEhISP/bAEMBCwwMEhESHxERH0szKjNLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS//dAAQAAf/aAAwDAQACEQMRAD8AuJrGokAfapix64atbT9R1MyN500nTg7s5rtP7MtBIWWGIAdAEUfrgmrEEdr5jIkO0qOpQAH6HvXN7OXc5qdBp3k7n//Z",
    altKey: "portfolio.projects.paes.alt",
    descriptionKey: "portfolio.projects.paes.description",
  },
  {
    name: "Market Paes",
    image: "/images/projects/market-portada.jpg",
    imagePlaceholder:
      "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAADqADAAQAAAABAAAAEAAAAAD/7QA4UGhvdG9zaG9wIDMuMAA4QklNBAQAAAAAAAA4QklNBCUAAAAAABDUHYzZjwCyBOmACZjs+EJ+/8AAEQgAEAAOAwEiAAIRAQMRAf/EAB8AAAEFAQEBAQEBAAAAAAAAAAABAgMEBQYHCAkKC//EALUQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+v/EAB8BAAMBAQEBAQEBAQEAAAAAAAABAgMEBQYHCAkKC//EALURAAIBAgQEAwQHBQQEAAECdwABAgMRBAUhMQYSQVEHYXETIjKBCBRCkaGxwQkjM1LwFWJy0QoWJDThJfEXGBkaJicoKSo1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/bAEMACQkJCQkJEAkJEBYQEBAWHhYWFhYeJh4eHh4eJi4mJiYmJiYuLi4uLi4uLjc3Nzc3N0BAQEBASEhISEhISEhISP/bAEMBCwwMEhESHxERH0szKjNLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS//dAAQAAf/aAAwDAQACEQMRAD8A3J7Pxs97LFFfXBVW4ZYkVcH0LHkVftNM8aSzN5+oSQqFGN0aMCfwbOa3m8TaU3Kl85z0IpV8T6SvQyf981nzx7nP9ao/zI//2Q==",
    altKey: "portfolio.projects.market.alt",
    descriptionKey: "portfolio.projects.market.description",
  },
  {
    name: "Spa",
    image: "/images/projects/spa-portada.jpg",
    imagePlaceholder:
      "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAADqADAAQAAAABAAAAEAAAAAD/7QA4UGhvdG9zaG9wIDMuMAA4QklNBAQAAAAAAAA4QklNBCUAAAAAABDUHYzZjwCyBOmACZjs+EJ+/8AAEQgAEAAOAwEiAAIRAQMRAf/EAB8AAAEFAQEBAQEBAAAAAAAAAAABAgMEBQYHCAkKC//EALUQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+v/EAB8BAAMBAQEBAQEBAQEAAAAAAAABAgMEBQYHCAkKC//EALURAAIBAgQEAwQHBQQEAAECdwABAgMRBAUhMQYSQVEHYXETIjKBCBRCkaGxwQkjM1LwFWJy0QoWJDThJfEXGBkaJicoKSo1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/bAEMACQkJCQkJEAkJEBYQEBAWHhYWFhYeJh4eHh4eJi4mJiYmJiYuLi4uLi4uLjc3Nzc3N0BAQEBASEhISEhISEhISP/bAEMBCwwMEhESHxERH0szKjNLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS//dAAQAAf/aAAwDAQACEQMRAD8A4aHxz4rbl9SkAzz8q/8AxNOuPG/iyN8x6jIVbkfKvT8q+jb3RNOurWW08hEEi7dyouRnuOOtedf8Kg0puDeT8ey/4UrDuf/Z",
    altKey: "portfolio.projects.spa.alt",
    descriptionKey: "portfolio.projects.spa.description",
  },
  {
    name: "Escuela",
    image: "/images/projects/escuela-portada.jpg",
    imagePlaceholder:
      "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAADqADAAQAAAABAAAAEAAAAAD/7QA4UGhvdG9zaG9wIDMuMAA4QklNBAQAAAAAAAA4QklNBCUAAAAAABDUHYzZjwCyBOmACZjs+EJ+/8AAEQgAEAAOAwEiAAIRAQMRAf/EAB8AAAEFAQEBAQEBAAAAAAAAAAABAgMEBQYHCAkKC//EALUQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+v/EAB8BAAMBAQEBAQEBAQEAAAAAAAABAgMEBQYHCAkKC//EALURAAIBAgQEAwQHBQQEAAECdwABAgMRBAUhMQYSQVEHYXETIjKBCBRCkaGxwQkjM1LwFWJy0QoWJDThJfEXGBkaJicoKSo1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/bAEMACQkJCQkJEAkJEBYQEBAWHhYWFhYeJh4eHh4eJi4mJiYmJiYuLi4uLi4uLjc3Nzc3N0BAQEBASEhISEhISEhISP/bAEMBCwwMEhESHxERH0szKjNLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS//dAAQAAf/aAAwDAQACEQMRAD8Af9m8MWw8ubT4S6MFcspA9CR6ir8mm+E7osYbGNEVsK4TIb6Y5r1dkDNu5PtnipFCqOBigpyuf//Z",
    altKey: "portfolio.projects.escuela.alt",
    descriptionKey: "portfolio.projects.escuela.description",
  },
  {
    name: "Agencia",
    image: "/images/projects/agencia-portada.jpg",
    imagePlaceholder:
      "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAADqADAAQAAAABAAAAEAAAAAD/7QA4UGhvdG9zaG9wIDMuMAA4QklNBAQAAAAAAAA4QklNBCUAAAAAABDUHYzZjwCyBOmACZjs+EJ+/8AAEQgAEAAOAwEiAAIRAQMRAf/EAB8AAAEFAQEBAQEBAAAAAAAAAAABAgMEBQYHCAkKC//EALUQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+v/EAB8BAAMBAQEBAQEBAQEAAAAAAAABAgMEBQYHCAkKC//EALURAAIBAgQEAwQHBQQEAAECdwABAgMRBAUhMQYSQVEHYXETIjKBCBRCkaGxwQkjM1LwFWJy0QoWJDThJfEXGBkaJicoKSo1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/bAEMACQkJCQkJEAkJEBYQEBAWHhYWFhYeJh4eHh4eJi4mJiYmJiYuLi4uLi4uLjc3Nzc3N0BAQEBASEhISEhISEhISP/bAEMBCwwMEhESHxERH0szKjNLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS//dAAQAAf/aAAwDAQACEQMRAD8A4XSdNlLG62Q46bZmTHPsxBzUc1t9gmfzog+85GzY4Ge3yk4rYtZdLZBJe3LJkZygQgt3BB5q1b3ulW8hlikM6uP4goIPpgU22zphUpRd0n/XyP/Z",
    altKey: "portfolio.projects.agencia.alt",
    descriptionKey: "portfolio.projects.agencia.description",
    isPending: true,
  },
] as const satisfies readonly PortfolioProject[];

export const portfolioCaseStudy = {
  name: "Purafruit",
  href: "/portafolio/purafruit",
  image: "/images/projects/biohuella-panel-resumen.webp",
  imagePlaceholder:
    "data:image/jpeg;base64,/9j/2wBDAA0JCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUlNSMj5aYVpQYEpRUk//2wBDAQ4ODhMREyYVFSZPNS01T09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0//wAARCAAIABADASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAb/xAAdEAEAAgEFAQAAAAAAAAAAAAABAAIRBgcTIVJx/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAH/xAAWEQEBAQAAAAAAAAAAAAAAAAAAATH/2gAMAwEAAhEDEQA/AKDbzDpiqhnluufspkrbyB3ERdSP/9k=",
  appImage: "/images/projects/biohuella-app.webp",
  appImageWidth: 360,
  appImageHeight: 784,
  stack: [
    "Google ADK",
    "Gemini",
    "FastAPI",
    "PostGIS",
    "Vue 3",
    "Kotlin",
    "Swift",
  ],
} as const satisfies PortfolioCaseStudy;

const keelToolShowcase = {
  name: "Keel",
  href: "/portafolio/keel",
  image: "/images/projects/keel-results.webp",
  imagePlaceholder:
    "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAEKADAAQAAAABAAAADAAAAAD/7QA4UGhvdG9zaG9wIDMuMAA4QklNBAQAAAAAAAA4QklNBCUAAAAAABDUHYzZjwCyBOmACZjs+EJ+/8AAEQgADAAQAwEiAAIRAQMRAf/EAB8AAAEFAQEBAQEBAAAAAAAAAAABAgMEBQYHCAkKC//EALUQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+v/EAB8BAAMBAQEBAQEBAQEAAAAAAAABAgMEBQYHCAkKC//EALURAAIBAgQEAwQHBQQEAAECdwABAgMRBAUhMQYSQVEHYXETIjKBCBRCkaGxwQkjM1LwFWJy0QoWJDThJfEXGBkaJicoKSo1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/bAEMABwcHBwcHDAcHDBEMDAwRFxEREREXHhcXFxcXHiQeHh4eHh4kJCQkJCQkJCsrKysrKzIyMjIyODg4ODg4ODg4OP/bAEMBCQkJDg0OGQ0NGTsoISg7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O//dAAQAAf/aAAwDAQACEQMRAD8A8SYnYKbk4/GgjIxTgBtORn+lCVwbsf/Z",
  stack: ["TypeScript", "VS Code API", "Vue 3", "Vite", "OSV"],
  badgeKey: "portfolio.tool.badge",
  typeKey: "portfolio.tool.type",
  altKey: "portfolio.tool.alt",
  descriptionKey: "portfolio.tool.description",
  stackLabelKey: "portfolio.tool.stackLabel",
  actionKey: "portfolio.tool.cta",
} as const satisfies PortfolioToolShowcaseContent;

const ballastToolShowcase = {
  name: "Ballast",
  href: "https://marketplace.visualstudio.com/items?itemName=iamhenry.ballast-deadcode",
  image: "/images/projects/ballast-results.webp",
  imagePlaceholder:
    "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAEKADAAQAAAABAAAADAAAAAD/7QA4UGhvdG9zaG9wIDMuMAA4QklNBAQAAAAAAAA4QklNBCUAAAAAABDUHYzZjwCyBOmACZjs+EJ+/8AAEQgADAAQAwEiAAIRAQMRAf/EAB8AAAEFAQEBAQEBAAAAAAAAAAABAgMEBQYHCAkKC//EALUQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+v/EAB8BAAMBAQEBAQEBAQEAAAAAAAABAgMEBQYHCAkKC//EALURAAIBAgQEAwQHBQQEAAECdwABAgMRBAUhMQYSQVEHYXETIjKBCBRCkaGxwQkjM1LwFWJy0QoWJDThJfEXGBkaJicoKSo1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/bAEMACQkJCQkJEAkJEBYQEBAWHhYWFhYeJh4eHh4eJi4mJiYmJiYuLi4uLi4uLjc3Nzc3N0BAQEBASEhISEhISEhISP/bAEMBCwwMEhESHxERH0szKjNLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS//dAAQAAf/aAAwDAQACEQMRAD8A8skVcDjtTAq4zT5T0HsP5VGGNAH/2Q==",
  stack: ["TypeScript", "VS Code API", "Vue 3", "Vite", "esbuild"],
  badgeKey: "portfolio.ballast.badge",
  typeKey: "portfolio.ballast.type",
  altKey: "portfolio.ballast.alt",
  descriptionKey: "portfolio.ballast.description",
  stackLabelKey: "portfolio.ballast.stackLabel",
  actionKey: "portfolio.ballast.cta",
} as const satisfies PortfolioToolShowcaseContent;

const nimboToolShowcase = {
  name: "Nimbo",
  href: "/rain",
  image: "/images/projects/nimbo-map.webp",
  imagePlaceholder:
    "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAEKADAAQAAAABAAAADAAAAAD/7QA4UGhvdG9zaG9wIDMuMAA4QklNBAQAAAAAAAA4QklNBCUAAAAAABDUHYzZjwCyBOmACZjs+EJ+/8AAEQgADAAQAwEiAAIRAQMRAf/EAB8AAAEFAQEBAQEBAAAAAAAAAAABAgMEBQYHCAkKC//EALUQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+v/EAB8BAAMBAQEBAQEBAQEAAAAAAAABAgMEBQYHCAkKC//EALURAAIBAgQEAwQHBQQEAAECdwABAgMRBAUhMQYSQVEHYXETIjKBCBRCkaGxwQkjM1LwFWJy0QoWJDThJfEXGBkaJicoKSo1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/bAEMACQkJCQkJEAkJEBYQEBAWHhYWFhYeJh4eHh4eJi4mJiYmJiYuLi4uLi4uLjc3Nzc3N0BAQEBASEhISEhISEhISP/bAEMBCwwMEhESHxERH0szKjNLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS//dAAQAAf/aAAwDAQACEQMRAD8A9Bg1LVl1GeC5gjW3Vj5bhyWPPcduK3JI/OKFsDawIOM0v2O3clmXJJJ6mrARV4FUwP/Z",
  stack: ["Next.js", "MapLibre GL", "Open-Meteo", "NASA GIBS", "MET Norway"],
  badgeKey: "portfolio.nimbo.badge",
  typeKey: "portfolio.nimbo.type",
  altKey: "portfolio.nimbo.alt",
  descriptionKey: "portfolio.nimbo.description",
  stackLabelKey: "portfolio.nimbo.stackLabel",
  actionKey: "portfolio.nimbo.cta",
} as const satisfies PortfolioToolShowcaseContent;

const aguaitaToolShowcase = {
  name: "Aguaita",
  href: "https://aguaita.pe",
  image: "/images/projects/aguaita-home.webp",
  imagePlaceholder:
    "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAEKADAAQAAAABAAAADAAAAAD/7QA4UGhvdG9zaG9wIDMuMAA4QklNBAQAAAAAAAA4QklNBCUAAAAAABDUHYzZjwCyBOmACZjs+EJ+/8AAEQgADAAQAwEiAAIRAQMRAf/EAB8AAAEFAQEBAQEBAAAAAAAAAAABAgMEBQYHCAkKC//EALUQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+v/EAB8BAAMBAQEBAQEBAQEAAAAAAAABAgMEBQYHCAkKC//EALURAAIBAgQEAwQHBQQEAAECdwABAgMRBAUhMQYSQVEHYXETIjKBCBRCkaGxwQkjM1LwFWJy0QoWJDThJfEXGBkaJicoKSo1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/bAEMABgYGBgYGCgYGCg4KCgoOEg4ODg4SFxISEhISFxwXFxcXFxccHBwcHBwcHCIiIiIiIicnJycnLCwsLCwsLCwsLP/bAEMBBwcHCwoLEwoKEy4fGh8uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLv/dAAQAAf/aAAwDAQACEQMRAD8A9L+GWnpceD9Jv5JrhGWL7izMIm2sRymcdua9F+1Hz47cxMN4Ykntj+dcb8MVCeAdHA7wZ/N2Nd2TVPcSP//Z",
  stack: ["Vue 3", "TypeScript", "TanStack Query", "MapLibre GL", "PWA"],
  badgeKey: "portfolio.aguaita.badge",
  typeKey: "portfolio.aguaita.type",
  altKey: "portfolio.aguaita.alt",
  descriptionKey: "portfolio.aguaita.description",
  stackLabelKey: "portfolio.aguaita.stackLabel",
  actionKey: "portfolio.aguaita.cta",
} as const satisfies PortfolioToolShowcaseContent;

export const portfolioToolShowcases: readonly PortfolioToolShowcaseContent[] = [
  keelToolShowcase,
  ballastToolShowcase,
  nimboToolShowcase,
  aguaitaToolShowcase,
];

export const portfolioAssistantShowcase = {
  name: "Asistentes virtuales",
  useCaseKeys: [
    "portfolio.assistants.useCases.jewelry",
    "portfolio.assistants.useCases.n8n",
    "portfolio.assistants.useCases.alwaysOn",
    "portfolio.assistants.useCases.brandVoice",
  ],
} as const satisfies PortfolioAssistantShowcase;

export const builtItems: readonly BuiltItem[] = [
  {
    id: "rewards",
    titleKey: "portfolio.built.rewards",
    detail: "Manzana Verde",
  },
  {
    id: "commerce",
    titleKey: "portfolio.built.commerce",
    detail: "Manzana Verde",
  },
  {
    id: "payments",
    titleKey: "portfolio.built.payments",
    detail: "Manzana Verde",
  },
  {
    id: "mercadosya",
    titleKey: "portfolio.built.mercadosya",
    detail: "Marketplace de productos",
  },
  {
    id: "bluex",
    titleKey: "portfolio.built.bluex",
    detail: "Agentes de IA para empresas",
    isAi: true,
  },
] as const satisfies readonly BuiltItem[];

export const aboutFacets = [
  { facet: "software", labelKey: "about.facets.software" },
  { facet: "ai", labelKey: "about.facets.ai" },
  { facet: "automation", labelKey: "about.facets.automation" },
] as const satisfies readonly AboutFacet[];

export const aboutContactItems = [
  { id: "email", icon: "email", labelKey: "about.email" },
  { id: "projects", icon: "briefcase", labelKey: "about.projects" },
  { id: "linkedIn", icon: "linkedin", labelKey: "about.linkedIn" },
] as const satisfies readonly AboutContactItem[];
