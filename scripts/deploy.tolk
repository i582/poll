import "@acton/io"
import "@acton/emulation/network"
import "@acton/emulation/scripts"

import "@contracts/types"
import "@wrappers/Poll.gen"

fun main() {
    val deployer = scripts.wallet("deployer");

    val poll = Poll.fromStorage(PollStorage {
        owner: deployer.address,
        option0: 0,
        option1: 0,
        isClosed: false,
    });
    val res = poll.deploy(deployer.address, { value: ton("0.05") });
    println(res.waitForTrace());

    println("Deployed Poll contract to {}", poll.address);
    println("Owner is {}", poll.owner());
}
