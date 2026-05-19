import { Address, toNano } from '@ton/core';
import type { SendTransactionRequest } from '@tonconnect/ui-react';

import { Poll } from '@wrappers/Poll.gen';
import { formatAddressForNetwork, getTonClient, networkChain } from './ton';

const POLL_ADDRESS = import.meta.env.VITE_POLL_ADDRESS as string;
const TX_TTL_SECONDS = 5 * 60;

const pollAddress = () => Address.parse(POLL_ADDRESS);
const txExpiry = () => Math.floor(Date.now() / 1000) + TX_TTL_SECONDS;

export async function fetchPollState() {
  const client = getTonClient('testnet');
  const results = await client.runMethod(pollAddress(), 'results');
  const owner = await client.runMethod(pollAddress(), 'owner');
  const closed = await client.runMethod(pollAddress(), 'isClosed');

  return {
    option0: Number(results.stack.readBigNumber()),
    option1: Number(results.stack.readBigNumber()),
    owner: formatAddressForNetwork(
      owner.stack.readAddress().toString(),
      'testnet',
    ),
    isClosed: closed.stack.readBoolean(),
  };
}

export function buildVoteRequest(option: number): SendTransactionRequest {
  return {
    network: networkChain('testnet'),
    validUntil: txExpiry(),
    messages: [
      {
        address: pollAddress().toString(),
        amount: toNano('0.1').toString(),
        // The wrapper generates `uint8` as `bigint`, so cast the option.
        payload: Poll.createCellOfVote({ option: BigInt(option) })
          .toBoc()
          .toString('base64'),
      },
    ],
  };
}

export function buildClosePollRequest(): SendTransactionRequest {
  return {
    network: networkChain('testnet'),
    validUntil: txExpiry(),
    messages: [
      {
        address: pollAddress().toString(),
        amount: toNano('0.05').toString(),
        payload: Poll.createCellOfClosePoll({}).toBoc().toString('base64'),
      },
    ],
  };
}
