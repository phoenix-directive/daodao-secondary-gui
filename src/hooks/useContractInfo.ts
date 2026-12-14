import { Chain } from '@/hooks/helpers/assets';
import type { Contract } from '@cosmjs/cosmwasm-stargate';
import { useAsyncSignal } from './useAsyncSignal';
import { useChainByContractOptional } from './useChain';
import type { DaoDaoDumpState } from './useDaoDao';

// DAOs created through DAO DAO all get a generic label, e.g. "DAO DAO DAO (1796009949588)"
const GENERIC_DAO_LABEL = /^DAO DAO DAO\b/;

interface ContractInfo extends Contract {
  /** Name from the DAO config, only set for contracts with the generic DAO DAO label */
  daoName?: string;
}

/**
 * Hook to query smart contract info from the blockchain
 * Returns the contract label and other metadata, including the DAO name for DAO DAO contracts
 */
export const useContractInfo = (contractAddress: string | undefined, chain?: Chain) => {
  const chainByContract = useChainByContractOptional(contractAddress);
  const chainService = chain ? chainByContract : chainByContract;

  return useAsyncSignal(async (): Promise<ContractInfo | undefined> => {
    if (!contractAddress || !chainService) {
      return undefined;
    }

    try {
      // Query contract info using the chain service
      const info = await chainService.read.contractInfo(contractAddress);

      if (GENERIC_DAO_LABEL.test(info.label)) {
        try {
          const state = await chainService.read.dao.dumpState<DaoDaoDumpState>(contractAddress);
          return { ...info, daoName: state.config.name };
        } catch (error) {
          // Keep showing the generic label if the DAO can't be queried
          console.debug(`Failed to fetch DAO name for ${contractAddress}:`, error);
        }
      }

      return info;
    } catch (error) {
      // If the query fails, it might not be a smart contract or the chain doesn't support this query
      console.debug(`Failed to fetch contract info for ${contractAddress}:`, error);
      return undefined;
    }
  }, [contractAddress, chainService]);
};
