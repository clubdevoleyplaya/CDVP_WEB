// Menú del sitio según el documento de Juli ("Proyecto web CDVP"): categorías y, debajo de cada
// una, las subcategorías, que son los productos (cada uno ya tiene su propia página).
// Un producto puede estar en más de una categoría (p. ej. los cursos técnicos).

export const MENU_ITEMS = [
  { key: "membership", href: "/suscripcion" },
  { key: "courses", href: "/categoria/cursos" },
  { key: "coaches", href: "/categoria/coaches" },
  { key: "events", href: "/categoria/eventos" },
  { key: "custom", href: "/categoria/personalizado" },
  { key: "contact", href: "/contacto" },
] as const;
export type MenuKey = (typeof MENU_ITEMS)[number]["key"];

export const CATEGORY_PAGES = {
  cursos: {
    key: "courses",
    groups: [
      {
        key: "technique",
        products: ["recepcion", "armado", "ataque", "defensa", "bloqueo", "saque"],
      },
      {
        key: "physical",
        products: [
          "plan-de-gimnasio-para-mejorar-el-salto",
          "plan-de-movilidad-21-dias",
          "mentalidad-deportiva",
        ],
      },
      { key: "exercises", products: ["banco-de-160-ejercicios"] },
      { key: "packs", products: ["todos-los-cursos"] },
    ],
  },
  coaches: {
    key: "coaches",
    products: [
      "curso-para-entrenadores-2da-edicion",
      "curso-para-entrenadores",
      "banco-de-160-ejercicios",
      "planificacion",
      "recepcion",
      "armado",
      "ataque",
      "defensa",
      "bloqueo",
      "saque",
    ],
  },
  eventos: { key: "events", products: ["curso-para-entrenadores", "campamento-cerrito"] },
  personalizado: { key: "custom", products: ["the-beach-volley-lab"] },
} as const;
export function categoryGroups(
  page: (typeof CATEGORY_PAGES)[keyof typeof CATEGORY_PAGES],
): { key?: string; products: readonly string[] }[] {
  return "groups" in page ? [...page.groups] : [{ products: page.products }];
}

export type CategoryPageSlug = keyof typeof CATEGORY_PAGES;

export function isCategoryPageSlug(value: string): value is CategoryPageSlug {
  return value in CATEGORY_PAGES;
}

// Servicios personalizados del documento de Juli.
// El Beach Volley Lab ya es un producto con compra; el entrenamiento personalizado va a un formulario.
export const CUSTOM_SERVICES = ["personalTraining"] as const;
export const PERSONAL_TRAINING_FORM = "https://tally.so/r/68y70A";

export const CONTACT = {
  email: "clubdevoleyplaya@gmail.com",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "5493416167967",
  socials: [
    { name: "Instagram", href: "https://www.instagram.com/clubdevoleyplaya/" },
    { name: "TikTok", href: "https://www.tiktok.com/@clubdevoleyplaya" },
    { name: "YouTube", href: "https://www.youtube.com/@Clubdevoleyplaya-JuliAzaad" },
  ],
} as const;
