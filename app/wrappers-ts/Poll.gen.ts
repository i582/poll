// AUTO-GENERATED, do not edit
// It's a TypeScript wrapper for a Poll contract in Tolk.
/* eslint-disable */

import * as c from '@ton/core';
import { beginCell, ContractProvider, Sender, SendMode } from '@ton/core';

// ————————————————————————————————————————————
//   predefined types and functions
//

type StoreCallback<T> = (obj: T, b: c.Builder) => void
type LoadCallback<T> = (s: c.Slice) => T

export type CellRef<T> = {
    ref: T
}

function makeCellFrom<T>(self: T, storeFn_T: StoreCallback<T>): c.Cell {
    let b = beginCell();
    storeFn_T(self, b);
    return b.endCell();
}

function loadAndCheckPrefix32(s: c.Slice, expected: number, structName: string): void {
    let prefix = s.loadUint(32);
    if (prefix !== expected) {
        throw new Error(`Incorrect prefix for '${structName}': expected 0x${expected.toString(16).padStart(8, '0')}, got 0x${prefix.toString(16).padStart(8, '0')}`);
    }
}

function lookupPrefix(s: c.Slice, expected: number, prefixLen: number): boolean {
    return s.remainingBits >= prefixLen && s.preloadUint(prefixLen) === expected;
}

function throwNonePrefixMatch(fieldPath: string): never {
    throw new Error(`Incorrect prefix for '${fieldPath}': none of variants matched`);
}

function storeCellRef<T>(cell: CellRef<T>, b: c.Builder, storeFn_T: StoreCallback<T>): void {
    let b_ref = c.beginCell();
    storeFn_T(cell.ref, b_ref);
    b.storeRef(b_ref.endCell());
}

function loadCellRef<T>(s: c.Slice, loadFn_T: LoadCallback<T>): CellRef<T> {
    let s_ref = s.loadRef().beginParse();
    return { ref: loadFn_T(s_ref) };
}

function storeTolkNullable<T>(v: T | null, b: c.Builder, storeFn_T: StoreCallback<T>): void {
    if (v === null) {
        b.storeUint(0, 1);
    } else {
        b.storeUint(1, 1);
        storeFn_T(v, b);
    }
}

// ————————————————————————————————————————————
//   parse get methods result from a TVM stack
//

class StackReader {
    constructor(private tuple: c.TupleItem[]) {
    }

    static fromGetMethod(expectedN: number, getMethodResult: { stack: c.TupleReader }): StackReader {
        let tuple = [] as c.TupleItem[];
        while (getMethodResult.stack.remaining) {
            tuple.push(getMethodResult.stack.pop());
        }
        if (tuple.length !== expectedN) {
            throw new Error(`expected ${expectedN} stack width, got ${tuple.length}`);
        }
        return new StackReader(tuple);
    }

    private popExpecting<ItemT>(itemType: string): ItemT {
        const item = this.tuple.shift();
        if (item?.type === itemType) {
            return item as ItemT;
        }
        throw new Error(`not '${itemType}' on a stack`);
    }

    private popCellLike(): c.Cell {
        const item = this.tuple.shift();
        if (item && (item.type === 'cell' || item.type === 'slice' || item.type === 'builder')) {
            return item.cell;
        }
        throw new Error(`not cell/slice on a stack`);
    }

    readBigInt(): bigint {
        return this.popExpecting<c.TupleItemInt>('int').value;
    }

    readBoolean(): boolean {
        return this.popExpecting<c.TupleItemInt>('int').value !== 0n;
    }

    readCell(): c.Cell {
        return this.popCellLike();
    }

    readSlice(): c.Slice {
        return this.popCellLike().beginParse();
    }
}

// ————————————————————————————————————————————
//   auto-generated serializers to/from cells
//

type coins = bigint

type uint8 = bigint
type uint32 = bigint

/**
 > struct PollStorage {
 >     owner: address
 >     option0: uint32
 >     option1: uint32
 >     isClosed: bool
 > }
 */
export interface PollStorage {
    readonly $: 'PollStorage'
    owner: c.Address
    option0: uint32
    option1: uint32
    isClosed: boolean
}

export const PollStorage = {
    create(args: {
        owner: c.Address
        option0: uint32
        option1: uint32
        isClosed: boolean
    }): PollStorage {
        return {
            $: 'PollStorage',
            ...args
        }
    },
    fromSlice(s: c.Slice): PollStorage {
        return {
            $: 'PollStorage',
            owner: s.loadAddress(),
            option0: s.loadUintBig(32),
            option1: s.loadUintBig(32),
            isClosed: s.loadBoolean(),
        }
    },
    store(self: PollStorage, b: c.Builder): void {
        b.storeAddress(self.owner);
        b.storeUint(self.option0, 32);
        b.storeUint(self.option1, 32);
        b.storeBit(self.isClosed);
    },
    toCell(self: PollStorage): c.Cell {
        return makeCellFrom<PollStorage>(self, PollStorage.store);
    }
}

/**
 > struct (0x694d6f6e) Vote {
 >     option: uint8
 > }
 */
export interface Vote {
    readonly $: 'Vote'
    option: uint8
}

export const Vote = {
    PREFIX: 0x694d6f6e,

    create(args: {
        option: uint8
    }): Vote {
        return {
            $: 'Vote',
            ...args
        }
    },
    fromSlice(s: c.Slice): Vote {
        loadAndCheckPrefix32(s, 0x694d6f6e, 'Vote');
        return {
            $: 'Vote',
            option: s.loadUintBig(8),
        }
    },
    store(self: Vote, b: c.Builder): void {
        b.storeUint(0x694d6f6e, 32);
        b.storeUint(self.option, 8);
    },
    toCell(self: Vote): c.Cell {
        return makeCellFrom<Vote>(self, Vote.store);
    }
}

/**
 > struct (0x14160e21) ClosePoll {
 > }
 */
export interface ClosePoll {
    readonly $: 'ClosePoll'
}

export const ClosePoll = {
    PREFIX: 0x14160e21,

    create(): ClosePoll {
        return {
            $: 'ClosePoll',
        }
    },
    fromSlice(s: c.Slice): ClosePoll {
        loadAndCheckPrefix32(s, 0x14160e21, 'ClosePoll');
        return {
            $: 'ClosePoll',
        }
    },
    store(self: ClosePoll, b: c.Builder): void {
        b.storeUint(0x14160e21, 32);
    },
    toCell(self: ClosePoll): c.Cell {
        return makeCellFrom<ClosePoll>(self, ClosePoll.store);
    }
}

// ————————————————————————————————————————————
//    class Poll
//

interface ExtraSendOptions {
    bounce?: boolean                    // default: false
    sendMode?: SendMode                 // default: SendMode.PAY_GAS_SEPARATELY
    extraCurrencies?: c.ExtraCurrency   // default: empty dict
}

interface DeployedAddrOptions {
    workchain?: number                  // default: 0 (basechain)
    toShard?: { fixedPrefixLength: number; closeTo: c.Address }
    overrideContractCode?: c.Cell
}

function calculateDeployedAddress(code: c.Cell, data: c.Cell, options: DeployedAddrOptions): c.Address {
    const stateInitCell = beginCell().store(c.storeStateInit({
        code,
        data,
        splitDepth: options.toShard?.fixedPrefixLength,
        special: null,
        libraries: null,
    })).endCell();

    let addrHash = stateInitCell.hash();
    if (options.toShard) {
        const shardDepth = options.toShard.fixedPrefixLength;
        addrHash = beginCell()
            .storeBits(new c.BitString(options.toShard.closeTo.hash, 0, shardDepth))
            .storeBits(new c.BitString(stateInitCell.hash(), shardDepth, 256 - shardDepth))
            .endCell()
            .beginParse().loadBuffer(32);
    }

    return new c.Address(options.workchain ?? 0, addrHash);
}

export class Poll implements c.Contract {
    static CodeCell = c.Cell.fromBase64('te6ccgECDQEAAbEAART/APSkE/S88sgLAQIBYgIDAfTQ+JGOLtMfMe1E0AHXLCNKa3t08r/XCwcB+kjTH9MfBJGlkwGlAeICyPpSyx/LH87J7VTgINcsI0pre3TjAtcsIKCwcQwxjiow7UTQ+kjWPzD4kiLHBfLgZyHI+lLOz4PJ7VTIz4UI+lJwzwtuyYBg+wDghA8BxwDy9AQCASAFBgHuMe1E0PpI0x/THyDXCgDy0GgE1wsHIJUgwAHDAJF/4vLgZCCSAaSTAqRZ4gPI+lISyx8Syx8SzsntVIj4KPiSAcj6UvpSz4HJggr68IDIz4mIAVMjyM+E0MzM+RbPC/8B+gKBAIzPC3ASzMzPkaU1vbrLB8lx+wAJAgEgBwgAG7yM52omh9JBjpj+uFj8AUG4XgiPgoyPpSEvpSz4HJAcjPhNDMzPkWyM+KAEDL/89QgJAgEgCwwBFP8A9KQT9LzyyAsKAHTT+JGRMOAg1ywjSmt7dDGOITDtRND6SPpI1woA+JIjxwXy4Gby0GUByPpS+lLPg8ntVOCEDwHHAPL0ABG0o72omh9JBhAAHbVZnaiaH0kGOmfmOuFAEA==');

    static Errors = {
        'Errors.InvalidOption': 100,
        'Errors.NotOwner': 103,
        'Errors.PollClosed': 104,
        'Errors.InvalidMessage': 65535,
    }

    readonly address: c.Address
    readonly init: { code: c.Cell, data: c.Cell } | undefined

    protected constructor(address: c.Address, init?: { code: c.Cell, data: c.Cell }) {
        this.address = address;
        this.init = init;
    }

    static fromAddress(address: c.Address) {
        return new Poll(address);
    }

    static fromStorage(emptyStorage: {
        owner: c.Address
        option0: uint32
        option1: uint32
        isClosed: boolean
    }, deployedOptions?: DeployedAddrOptions) {
        const initialState = {
            code: deployedOptions?.overrideContractCode ?? Poll.CodeCell,
            data: PollStorage.toCell(PollStorage.create(emptyStorage)),
        };
        const address = calculateDeployedAddress(initialState.code, initialState.data, deployedOptions ?? {});
        return new Poll(address, initialState);
    }

    static createCellOfVote(body: {
        option: uint8
    }) {
        return Vote.toCell(Vote.create(body));
    }

    static createCellOfClosePoll(body: {
    }) {
        return ClosePoll.toCell(ClosePoll.create());
    }

    async sendDeploy(provider: ContractProvider, via: Sender, msgValue: coins, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: c.Cell.EMPTY,
            ...extraOptions
        });
    }

    async sendVote(provider: ContractProvider, via: Sender, msgValue: coins, body: {
        option: uint8
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: Vote.toCell(Vote.create(body)),
            ...extraOptions
        });
    }

    async sendClosePoll(provider: ContractProvider, via: Sender, msgValue: coins, body: {
    }, extraOptions?: ExtraSendOptions) {
        return provider.internal(via, {
            value: msgValue,
            body: ClosePoll.toCell(ClosePoll.create()),
            ...extraOptions
        });
    }

    async getCalcVoterAddress(provider: ContractProvider, voter: c.Address): Promise<c.Address> {
        const r = StackReader.fromGetMethod(1, await provider.get('calcVoterAddress', [
            { type: 'slice', cell: makeCellFrom<c.Address>(voter,
                (v,b) => b.storeAddress(v)
            ) },
        ]));
        return r.readSlice().loadAddress();
    }

    async getResults(provider: ContractProvider): Promise<[
        uint32,
        uint32,
    ]> {
        const r = StackReader.fromGetMethod(2, await provider.get('results', []));
        return [
            r.readBigInt(),
            r.readBigInt(),
        ];
    }

    async getOwner(provider: ContractProvider): Promise<c.Address> {
        const r = StackReader.fromGetMethod(1, await provider.get('owner', []));
        return r.readSlice().loadAddress();
    }

    async getIsClosed(provider: ContractProvider): Promise<boolean> {
        const r = StackReader.fromGetMethod(1, await provider.get('isClosed', []));
        return r.readBoolean();
    }
}
