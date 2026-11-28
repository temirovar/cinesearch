"use client";

import { Modal } from "@/components/ui/Modal";
import { useI18n } from "@/providers/I18nProvider";

import { FilterActions, type FilterActionsProps } from "./FilterActions";
import { FilterControls, type FilterControlsProps } from "./FilterControls";

type FilterDrawerProps = FilterControlsProps &
  Omit<FilterActionsProps, "className"> & {
    open: boolean;
    onClose: () => void;
  };

/** Mobile/tablet (< lg) filter drawer. */
export function FilterDrawer({
  open,
  onClose,
  dirty,
  lucky,
  onApply,
  onReset,
  onLucky,
  ...controls
}: FilterDrawerProps) {
  const { dict } = useI18n();
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={dict.discover.filters}
      description={dict.discover.filtersDescription}
      variant="sheet"
      footer={
        <FilterActions
          dirty={dirty}
          lucky={lucky}
          onApply={onApply}
          onReset={onReset}
          onLucky={onLucky}
        />
      }
    >
      <FilterControls {...controls} />
    </Modal>
  );
}
