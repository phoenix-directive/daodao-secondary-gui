import { AddressLink } from '@/components/ui/address-link';
import type { WasmUpdateAdminMsg } from './WasmUpdateAdminAction';

export function WasmUpdateAdminView({ data }: { data: WasmUpdateAdminMsg }) {
  const { contract_addr, admin } = data.wasm.update_admin;

  return (
    <div className="space-y-3">
      <div>
        <div className="text-sm font-medium text-muted-foreground mb-1">Contract</div>
        {contract_addr ? (
          <AddressLink address={contract_addr} short={false} isSmartContract={true} />
        ) : (
          <div className="text-sm">-</div>
        )}
      </div>

      <div>
        <div className="text-sm font-medium text-muted-foreground mb-1">New Admin</div>
        {admin ? (
          // The new admin can be a wallet or a contract, the label is only shown for contracts
          <AddressLink address={admin} short={false} isSmartContract={true} />
        ) : (
          <div className="text-sm">-</div>
        )}
      </div>
    </div>
  );
}
