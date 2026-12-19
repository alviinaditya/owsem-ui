"use client";

import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";

/** Links a Root to triggers placed elsewhere (detached triggers), and opens it from code. */
export const createHandle: typeof BasePreviewCard.createHandle = BasePreviewCard.createHandle;
