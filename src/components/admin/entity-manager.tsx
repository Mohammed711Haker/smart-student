"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import type { ActionResult } from "@/types";

export interface EntityColumn<T> {
  header: string;
  render: (item: T) => React.ReactNode;
}

interface EntityManagerProps<T extends { id: string }> {
  title: string;
  emptyTitle: string;
  items: T[];
  columns: EntityColumn<T>[];
  /** Renders the create/edit form fields; receives the item being edited (undefined when creating). */
  renderForm: (props: {
    item?: T;
    onSubmit: (formData: Record<string, unknown>) => Promise<ActionResult<unknown>>;
    isPending: boolean;
  }) => React.ReactNode;
  onCreate: (data: Record<string, unknown>) => Promise<ActionResult<unknown>>;
  onUpdate: (id: string, data: Record<string, unknown>) => Promise<ActionResult<unknown>>;
  onDelete?: (id: string) => Promise<ActionResult<unknown>>;
  canDelete?: boolean;
  itemLabel: (item: T) => string;
}

/**
 * Generic list+dialog manager for simple reference-data entities
 * (faculties, departments, instructors, classrooms...). Each concrete
 * page supplies its own form fields via renderForm and its own
 * server actions via onCreate/onUpdate/onDelete — this component only
 * owns the table rendering, dialog open state, and delete
 * confirmation, so that behavior is identical and bug-fixed once
 * across every admin reference-data page instead of four times.
 */
export function EntityManager<T extends { id: string }>({
  title,
  emptyTitle,
  items,
  columns,
  renderForm,
  onCreate,
  onUpdate,
  onDelete,
  canDelete = false,
  itemLabel,
}: EntityManagerProps<T>) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<T | undefined>(undefined);
  const [deletingItem, setDeletingItem] = useState<T | undefined>(undefined);
  const [isPending, startTransition] = useTransition();

  function openCreate() {
    setEditingItem(undefined);
    setDialogOpen(true);
  }

  function openEdit(item: T) {
    setEditingItem(item);
    setDialogOpen(true);
  }

  function handleSubmit(formData: Record<string, unknown>) {
    return new Promise<ActionResult<unknown>>((resolve) => {
      startTransition(async () => {
        const result = editingItem
          ? await onUpdate(editingItem.id, formData)
          : await onCreate(formData);

        if (result.success) {
          toast.success(editingItem ? "تم الحفظ بنجاح" : "تم الإنشاء بنجاح");
          setDialogOpen(false);
          router.refresh();
        } else {
          toast.error(result.error);
        }
        resolve(result);
      });
    });
  }

  function handleDeleteConfirm() {
    if (!deletingItem || !onDelete) return;
    startTransition(async () => {
      const result = await onDelete(deletingItem.id);
      if (result.success) {
        toast.success("تم الحذف بنجاح");
        setDeletingItem(undefined);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-bold text-gray-800">{title}</h1>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" aria-hidden="true" />
          إضافة
        </Button>
      </div>

      {items.length === 0 ? (
        <Card>
          <EmptyState title={emptyTitle} />
        </Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((col) => (
                  <TableHead key={col.header}>{col.header}</TableHead>
                ))}
                <TableHead>إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  {columns.map((col) => (
                    <TableCell key={col.header}>{col.render(item)}</TableCell>
                  ))}
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(item)} aria-label="تعديل">
                        <Pencil className="w-4 h-4" aria-hidden="true" />
                      </Button>
                      {canDelete && onDelete && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeletingItem(item)}
                          aria-label="حذف"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" aria-hidden="true" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingItem ? "تعديل" : "إضافة جديد"}</DialogTitle>
          </DialogHeader>
          {renderForm({ item: editingItem, onSubmit: handleSubmit, isPending })}
        </DialogContent>
      </Dialog>

      <Dialog open={!!deletingItem} onOpenChange={(open) => !open && setDeletingItem(undefined)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تأكيد الحذف</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">
            هل أنت متأكد من حذف <strong>{deletingItem ? itemLabel(deletingItem) : ""}</strong>؟ هذا
            الإجراء لا يمكن التراجع عنه.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingItem(undefined)} disabled={isPending}>
              إلغاء
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm} isLoading={isPending}>
              حذف نهائي
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
