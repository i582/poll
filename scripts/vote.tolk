import "@acton/io"
import "@acton/prompts"
import "@acton/emulation/network"
import "@acton/emulation/scripts"
import "@wrappers/Poll.gen"

fun main(pollAddress: address, option: uint8) {
    val voter = scripts.wallet(promptWallet("Select voter address"));
    val poll = Poll.fromAddress(pollAddress);
    val res = poll.sendVote(voter.address, option, { value: ton("0.1") });
    println(res.waitForTrace());
    val (option0, option1) = poll.results();
    println("Results: option0={}, option1={}", option0, option1);
}
