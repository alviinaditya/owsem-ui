// No "use client": an Activity Feed's classes can be used from Server Components.

/** The classes of the parts. */
export const activityFeedSlots = {
  root: "ow-activity-feed",
  group: "ow-activity-feed__group",
  groupLabel: "ow-activity-feed__group-label",
  list: "ow-activity-feed__list",
  item: "ow-activity-feed__item",
  clip: "ow-activity-feed__clip",
  row: "ow-activity-feed__row",
  dot: "ow-activity-feed__dot",
  unread: "ow-activity-feed__unread",
  avatar: "ow-activity-feed__avatar",
  content: "ow-activity-feed__content",
  excerpt: "ow-activity-feed__excerpt",
  link: "ow-activity-feed__link",
  time: "ow-activity-feed__time",
  actions: "ow-activity-feed__actions",
} as const;
