"use client";

import { Toast as BaseToast } from "@base-ui/react/toast";

/** A manager that lives outside React, to add toasts from code; pass it to the Provider. */
export const createToastManager: typeof BaseToast.createToastManager = BaseToast.createToastManager;
