import "types"

type AllowedVoterMessage = Vote

contract Voter {
    storage: VoterStorage
    incomingMessages: AllowedVoterMessage
}

fun onInternalMessage(in: InMessage) {
    val msg = lazy AllowedVoterMessage.fromSlice(in.body);

    match (msg) {
        Vote => {
            var storage = lazy VoterStorage.load();
            assert (in.senderAddress == storage.poll) throw Errors.NotFromPoll;
            assert (!storage.hasVoted) throw Errors.AlreadyVoted;
            storage.hasVoted = true;
            storage.save();
        }
        else => {
            assert (in.body.isEmpty()) throw Errors.InvalidMessage;
        }
    }
}

fun onBouncedMessage(_in: InMessageBounced) {}
