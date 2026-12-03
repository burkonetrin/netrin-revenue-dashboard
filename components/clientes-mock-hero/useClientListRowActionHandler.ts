"use client";

import { useCallback, useState } from "react";
import type { MockClient } from "@/clientesDashboardMockData";
import {
  isClientListBillEligible,
  isClientListCloseToggleEligible,
  useClientListInvoiceStatusStore,
} from "@/features/clients/store/client-list-invoice-status.store";
import {
  clientActionToWorkflowKind,
  type ClientWorkflowKind,
} from "./ClientWorkflowSidebars";

export function useClientListRowActionHandler(options?: {
  onClearRowSelection?: (clientId: string) => void;
}) {
  const [workflowClient, setWorkflowClient] = useState<MockClient | null>(null);
  const [workflowKind, setWorkflowKind] = useState<ClientWorkflowKind | null>(null);
  const [billSingleClient, setBillSingleClient] = useState<MockClient | null>(null);

  const setClientClosed = useClientListInvoiceStatusStore((state) => state.setClosed);
  const billSingleClientInvoice = useClientListInvoiceStatusStore((state) => state.billClient);

  const closeWorkflow = useCallback(() => {
    setWorkflowClient(null);
    setWorkflowKind(null);
  }, []);

  const onSelectAction = useCallback(
    (client: MockClient, action: string) => {
      if (action === "Aprovar para faturamento" || action === "Reabrir conferência") {
        if (!isClientListCloseToggleEligible(client.id)) return;
        const state = useClientListInvoiceStatusStore.getState().getState(client.id);
        setClientClosed(client.id, state.status !== "fatura_fechada");
        options?.onClearRowSelection?.(client.id);
        return;
      }
      if (action === "Faturar cliente") {
        if (!isClientListBillEligible(client.id)) return;
        setBillSingleClient(client);
        return;
      }
      const kind = clientActionToWorkflowKind(action);
      if (!kind) return;
      setWorkflowClient(client);
      setWorkflowKind(kind);
    },
    [options, setClientClosed],
  );

  const confirmBillSingleClient = useCallback(() => {
    if (!billSingleClient) return;
    billSingleClientInvoice(billSingleClient.id);
    setBillSingleClient(null);
  }, [billSingleClient, billSingleClientInvoice]);

  return {
    workflowClient,
    workflowKind,
    closeWorkflow,
    billSingleClient,
    setBillSingleClient,
    onSelectAction,
    confirmBillSingleClient,
  };
}