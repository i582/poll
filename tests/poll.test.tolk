import "@acton/emulation/network"
import "@acton/emulation/testing"
import "@acton/testing/expect"

import "@contracts/types"
import "@wrappers/Poll.gen"
import "@wrappers/Voter.gen"

fun setupTest(): (Poll, Treasury, Treasury, Treasury) {
    val owner = testing.treasury("owner");
    val alice = testing.treasury("alice");
    val bob = testing.treasury("bob");

    val poll = Poll.fromStorage(PollStorage {
        owner: owner.address,
        option0: 0,
        option1: 0,
        isClosed: false,
    });
    val res = poll.deploy(owner.address, { value: ton("0.5") });
    expect(res).toHaveSuccessfulDeploy({ to: poll.address });

    return (poll, owner, alice, bob);
}

get fun `test alice votes option 0`() {
    val (poll, _, alice, _) = setupTest();

    val res = poll.sendVote(alice.address, 0, { value: ton("0.1") });
    expect(res).toHaveAllSuccessfulTxs();

    val (opt0, opt1) = poll.results();
    expect(opt0).toEqual(1);
    expect(opt1).toEqual(0);
}

get fun `test alice and bob vote for different options`() {
    val (poll, _, alice, bob) = setupTest();

    val res0 = poll.sendVote(alice.address, 0, { value: ton("0.1") });
    expect(res0).toHaveAllSuccessfulTxs();

    val res1 = poll.sendVote(bob.address, 1, { value: ton("0.1") });
    expect(res1).toHaveAllSuccessfulTxs();

    val (opt0, opt1) = poll.results();
    expect(opt0).toEqual(1);
    expect(opt1).toEqual(1);
}

get fun `test alice cannot vote twice`() {
    val (poll, _, alice, _) = setupTest();

    val res1 = poll.sendVote(alice.address, 0, { value: ton("0.1") });
    expect(res1).toHaveAllSuccessfulTxs();

    // Alice votes a second time.
    val _res2 = poll.sendVote(alice.address, 0, { value: ton("0.1") });

    val (opt0, _) = poll.results();
    expect(opt0).toEqual(1);
}

get fun `test bounce on option 1 vote`() {
    val (poll, _, alice, _) = setupTest();

    val res1 = poll.sendVote(alice.address, 1, { value: ton("0.1") });
    expect(res1).toHaveAllSuccessfulTxs();

    poll.sendVote(alice.address, 1, { value: ton("0.1") });
    val (_, opt1) = poll.results();
    expect(opt1).toEqual(1);
}

get fun `test voter rejects direct vote`() {
    val (poll, _, alice, _) = setupTest();
    val intruder = testing.treasury("intruder");

    // Deploy the Voter by having Alice vote normally first.
    val voteRes = poll.sendVote(alice.address, 0, { value: ton("0.1") });
    expect(voteRes).toHaveAllSuccessfulTxs();

    val voterAddr = poll.calcVoterAddress(alice.address);
    val voter = Voter.fromAddress(voterAddr);

    val directMsg = createMessage({
        bounce: false,
        value: ton("0.05"),
        dest: voter.address,
        body: Vote { option: 0 },
    });
    val res = net.send(intruder.address, directMsg);
    expect(res).toHaveFailedTx({
        from: intruder.address,
        to: voter.address,
        exitCode: Errors.NotFromPoll,
    });
}

get fun `test voter exits with AlreadyVoted on duplicate`() {
    val (poll, _, alice, _) = setupTest();

    // First vote deploys and sets hasVoted = true.
    val res1 = poll.sendVote(alice.address, 0, { value: ton("0.1") });
    expect(res1).toHaveAllSuccessfulTxs();

    val voterAddr = poll.calcVoterAddress(alice.address);
    val voter = Voter.fromAddress(voterAddr);

    val directMsg = createMessage({
        bounce: false,
        value: ton("0.05"),
        dest: voter.address,
        body: Vote { option: 0 },
    });
    val res2 = net.send(poll.address, directMsg);
    expect(res2).toHaveFailedTx({
        from: poll.address,
        to: voter.address,
        exitCode: Errors.AlreadyVoted,
    });
}

get fun `test poll rejects malformed message`() {
    val (poll, _, alice, _) = setupTest();

    val malformedMsg = createMessage({
        bounce: false,
        value: ton("0.05"),
        dest: poll.address,
        body: beginCell().storeUint(0xDEADBEEF, 32).endCell(),
    });
    val res = net.send(alice.address, malformedMsg);
    expect(res).toHaveFailedTx({
        from: alice.address,
        to: poll.address,
        exitCode: Errors.InvalidMessage,
    });
}

get fun `test voter rejects malformed message`() {
    val (poll, _, alice, _) = setupTest();

    val voteRes = poll.sendVote(alice.address, 0, { value: ton("0.1") });
    expect(voteRes).toHaveAllSuccessfulTxs();

    val voterAddr = poll.calcVoterAddress(alice.address);
    val voter = Voter.fromAddress(voterAddr);

    val malformedMsg = createMessage({
        bounce: false,
        value: ton("0.05"),
        dest: voter.address,
        body: beginCell().storeUint(0xDEADBEEF, 32).endCell(),
    });
    val res = net.send(poll.address, malformedMsg);
    expect(res).toHaveFailedTx({
        from: poll.address,
        to: voter.address,
        exitCode: Errors.InvalidMessage,
    });
}

@test.fuzz
get fun `test fuzz vote option boundary`(option: uint8) {
    val (poll, _, alice, _) = setupTest();

    val voteMessage = createMessage({
        bounce: false,
        value: ton("0.1"),
        dest: poll.address,
        body: Vote { option },
    });
    val res = net.send(alice.address, voteMessage);

    if (option == 0 || option == 1) {
        expect(res).toHaveSuccessfulTx({ from: alice.address, to: poll.address });
    } else {
        expect(res).toHaveFailedTx({
            from: alice.address,
            to: poll.address,
            exitCode: Errors.InvalidOption,
        });
    }
}

get fun `test non-owner cannot close poll`() {
    val (poll, _, alice, _) = setupTest();

    val res = poll.sendClosePoll(alice.address, { value: ton("0.05") });
    expect(res).toHaveFailedTx({
        from: alice.address,
        to: poll.address,
        exitCode: Errors.NotOwner,
    });

    expect(poll.isClosed()).toEqual(false);
}

get fun `test owner closes poll`() {
    val (poll, owner, alice, _) = setupTest();

    val voteRes = poll.sendVote(alice.address, 0, { value: ton("0.1") });
    expect(voteRes).toHaveAllSuccessfulTxs();

    val closeRes = poll.sendClosePoll(owner.address, { value: ton("0.05") });
    expect(closeRes).toHaveSuccessfulTx({ from: owner.address, to: poll.address });

    expect(poll.isClosed()).toEqual(true);
}

get fun `test vote rejected after close`() {
    val (poll, owner, alice, _) = setupTest();

    val closeRes = poll.sendClosePoll(owner.address, { value: ton("0.05") });
    expect(closeRes).toHaveSuccessfulTx({ from: owner.address, to: poll.address });

    val voteRes = poll.sendVote(alice.address, 0, { value: ton("0.1") });
    expect(voteRes).toHaveFailedTx({
        from: alice.address,
        to: poll.address,
        exitCode: Errors.PollClosed,
    });
}
