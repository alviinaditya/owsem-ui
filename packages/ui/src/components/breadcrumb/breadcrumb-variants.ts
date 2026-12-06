// No "use client": a Breadcrumb's classes can be used from Server Components.

/** The classes of the parts. */
export const breadcrumbSlots = {
  root: "ow-breadcrumb",
  list: "ow-breadcrumb__list",
  item: "ow-breadcrumb__item",
  link: "ow-breadcrumb__link",
  page: "ow-breadcrumb__page",
  separator: "ow-breadcrumb__separator",
  ellipsis: "ow-breadcrumb__ellipsis",
} as const;
