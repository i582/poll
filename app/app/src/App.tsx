import { useEffect, useState } from 'react';
import {
  TonConnectButton,
  useTonAddress,
  useTonConnectUI,
} from '@tonconnect/ui-react';

import { Button } from '@/components/ui/button';
import {
  buildClosePollRequest,
  buildVoteRequest,
  fetchPollState,
} from './lib/poll';

interface PollState {
  option0: number;
  option1: number;
  owner: string;
  isClosed: boolean;
}

const initialState: PollState = {
  option0: 0,
  option1: 0,
  owner: '',
  isClosed: false,
};

export default function App() {
  const walletAddress = useTonAddress();
  const [tonConnectUI] = useTonConnectUI();
  const [state, setState] = useState<PollState>(initialState);

  useEffect(() => {
    const refresh = () => fetchPollState().then(setState).catch(console.error);
    refresh();
    const interval = setInterval(refresh, 5000);
    return () => clearInterval(interval);
  }, []);

  const total = state.option0 + state.option1 || 1;
  const isOwner = Boolean(walletAddress) && walletAddress === state.owner;

  return (
    <div className="min-h-screen flex flex-col items-center gap-6 p-8">
      <header className="flex items-center justify-between w-full max-w-sm">
        <h1 className="text-2xl font-bold">Acton Poll</h1>
        <TonConnectButton />
      </header>

      {state.isClosed && (
        <p className="text-sm text-muted-foreground">This poll is closed.</p>
      )}

      <div className="space-y-3 w-full max-w-sm">
        <ResultBar label="Option A" votes={state.option0} total={total} />
        <ResultBar label="Option B" votes={state.option1} total={total} />
      </div>

      {walletAddress && !state.isClosed && (
        <div className="flex gap-3">
          <Button
            onClick={() => tonConnectUI.sendTransaction(buildVoteRequest(0))}
          >
            Vote A
          </Button>
          <Button
            variant="secondary"
            onClick={() => tonConnectUI.sendTransaction(buildVoteRequest(1))}
          >
            Vote B
          </Button>
        </div>
      )}

      {isOwner && !state.isClosed && (
        <Button
          variant="destructive"
          onClick={() => tonConnectUI.sendTransaction(buildClosePollRequest())}
        >
          Close poll
        </Button>
      )}

      {!walletAddress && !state.isClosed && (
        <p className="text-sm text-muted-foreground">
          Connect a wallet to vote.
        </p>
      )}
    </div>
  );
}

function ResultBar({
  label,
  votes,
  total,
}: {
  label: string;
  votes: number;
  total: number;
}) {
  const pct = (votes / total) * 100;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span>{label}</span>
        <span>{votes} votes</span>
      </div>
      <div className="h-3 bg-secondary rounded-full overflow-hidden">
        <div
          className="h-3 bg-primary transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
