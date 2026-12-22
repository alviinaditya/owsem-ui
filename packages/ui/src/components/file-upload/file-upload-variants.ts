// No "use client": a File Upload's classes can be used from Server Components.
import { cn } from "../../core/cn";

/** The root's classes. */
export function fileUploadVariants(): string {
  return cn("ow-file-upload");
}

/**
 * The classes of the inner parts. The buttons are Buttons and the bar a Progress, so each also
 * carries that component's own classes.
 */
export const fileUploadSlots = {
  input: "ow-file-upload__input",
  status: "ow-file-upload__status",
  dropzone: "ow-file-upload__dropzone",
  dropzoneImage: "ow-file-upload__dropzone--image",
  icon: "ow-file-upload__icon",
  title: "ow-file-upload__title",
  description: "ow-file-upload__description",
  actions: "ow-file-upload__actions",
  trigger: "ow-file-upload__trigger",
  list: "ow-file-upload__list",
  item: "ow-file-upload__item",
  itemPreview: "ow-file-upload__item-preview",
  itemImage: "ow-file-upload__item-image",
  itemBody: "ow-file-upload__item-body",
  itemName: "ow-file-upload__item-name",
  itemStatus: "ow-file-upload__item-status",
  itemProgress: "ow-file-upload__item-progress",
  itemActions: "ow-file-upload__item-actions",
  itemRetry: "ow-file-upload__item-retry",
  itemRemove: "ow-file-upload__item-remove",
  rejections: "ow-file-upload__rejections",
  rejection: "ow-file-upload__rejection",
} as const;
