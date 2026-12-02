"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

interface DeleteConfirmationProps {
  open: boolean;
  title: string;
  itemName: string;
  description?: string;
  isDeleting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmation({
  open,
  title,
  itemName,
  description,
  isDeleting = false,
  onCancel,
  onConfirm,
}: DeleteConfirmationProps) {
  return (
    <Dialog open={open} onClose={onCancel} title={title}>
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
          <div>
            <p className="font-medium">
              Are you sure you want to delete{" "}
              <span className="font-semibold">&ldquo;{itemName}&rdquo;</span>?
            </p>
            <p className="mt-1 opacity-90">
              {description ?? "This action is permanent and will immediately update the database."}
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onCancel} disabled={isDeleting}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={onConfirm} disabled={isDeleting}>
            {isDeleting ? "Deleting..." : "Confirm Delete"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
