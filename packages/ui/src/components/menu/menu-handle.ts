"use client";

import { Menu as BaseMenu } from "@base-ui/react/menu";

/** Links a Root to triggers placed elsewhere (detached triggers). */
export const createHandle: typeof BaseMenu.createHandle = BaseMenu.createHandle;
