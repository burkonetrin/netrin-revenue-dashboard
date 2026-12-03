"use client";

import type { MockClient } from "@/clientesDashboardMockData";
import {
  clientRowActionsMenu,
  type ClientRowActionsMenuOptions,
} from "@/clientesDashboardMockFormat";
import { BillingBillSingleClientConfirmModal } from "@/features/billing/components/BillingListConfirmModals";
import {
  ensureClientListInvoiceStatusForMockClient,
  useClientListInvoiceStatusStore,
} from "@/features/clients/store/client-list-invoice-status.store";
import { ClientWorkflowSidebars } from "./ClientWorkflowSidebars";
import { RowActionsDropdown } from "./RowActionsDropdown";
import { useClientListRowActionHandler } from "./useClientListRowActionHandler";

interface ClientRowActionsWithModalsProps {
  client: MockClient;
  ariaLabel?: string;
  menuOptions?: ClientRowActionsMenuOptions;
  onClearRowSelection?: (clientId: string) => void;
}

export function ClientRowActionsWithModals({
  client,
  ariaLabel = "Ações do cliente",
  menuOptions,
  onClearRowSelection,
}: ClientRowActionsWithModalsProps) {
  const {
    workflowClient,
    workflowKind,
    closeWorkflow,
    billSingleClient,
    setBillSingleClient,
    onSelectAction,
    confirmBillSingleClient,
  } = useClientListRowActionHandler({ onClearRowSelection });

  const statusRevision = useClientListInvoiceStatusStore((state) => state.revision);
  ensureClientListInvoiceStatusForMockClient(client, {
    preferBillingActions: menuOptions?.alwaysShowBillingActions,
  });
  void statusRevision;

  const menu = clientRowActionsMenu(client, menuOptions);

  return (
    <>
      <div className="flex justify-center" onClick={(event) => event.stopPropagation()}>
        <RowActionsDropdown
          menu={menu}
          ariaLabel={ariaLabel}
          onSelectAction={(action) => onSelectAction(client, action)}
        />
      </div>
      <ClientWorkflowSidebars
        client={workflowClient}
        kind={workflowKind}
        onClose={closeWorkflow}
      />
      <BillingBillSingleClientConfirmModal
        isOpen={billSingleClient != null}
        onClose={() => setBillSingleClient(null)}
        onConfirm={confirmBillSingleClient}
      />
    </>
  );
}