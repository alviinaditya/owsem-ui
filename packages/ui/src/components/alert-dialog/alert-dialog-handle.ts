"use client";

import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";

/** Links a Root to triggers placed elsewhere (detached triggers), and opens it from code. */
export const createHandle: typeof BaseAlertDialog.createHandle = BaseAlertDialog.createHandle;
