---
title: "One Week, Four MIT Lectures, and a Better Understanding of Bitcoin"
subtitle: "A journey through transactions, mining, cryptography and the UTXO model."
description: "An exploration of Bitcoin's underlying engineering through four lectures covering digital cash, proof of work, cryptographic signatures and transaction validation. Understanding how these independent mechanisms work together helped me build a clearer picture of Bitcoin."
author: "Vijay Fulwariya"
category: "Bitcoin"
tags:
  - bitcoin
  - mit
  - cryptography
  - blockchain
  - technical learning
  - field notes
coverImage: "/images/writing/bitcoin-poster.jpg"
coverAlt: "Editorial book-cover poster titled One Week, Four MIT Lectures, and a Better Understanding of Bitcoin by Vijay Fulwariya, featuring hand-drawn illustrations of a Bitcoin coin, Merkle tree, blockchain blocks, padlock and key, die, hardware wallet, and notebook."
featured: true
publishedAt: 2026-12-15
draft: false
---

## From learning definitions to understanding the system

You can learn Bitcoin as a glossary. A transaction moves value. A UTXO is an unspent output. Miners produce blocks. A private key signs things. Each definition is correct, and yet a list of them doesn’t explain why Bitcoin works.

The question I wanted to answer was a different one: which problem does each mechanism solve, and how do the mechanisms depend on each other? Hash functions, proof of work, digital signatures and the UTXO model were each designed for a separate problem. Bitcoin is interesting because it combines them so that no single party has to be trusted to keep the ledger honest.

Before working on Bitcoin software I wanted a foundation that goes deeper than vocabulary. This article is the result: my notes, organized around four lectures, with each idea connected back to the problem it solves.

### What these notes are based on

- **Course material.** The structure follows the first four lectures of MIT’s [MAS.S62 Cryptocurrency Engineering and Design](https://ocw.mit.edu/courses/mas-s62-cryptocurrency-engineering-and-design-spring-2018/) (Spring 2018, taught by Neha Narula and Tadge Dryja), which is freely available on MIT OpenCourseWare. Each section names the lecture it follows.
- **Independent reading.** Technical details are checked against primary sources: the Bitcoin whitepaper, the BIPs, the Bitcoin developer documentation, the Bitcoin Core repository and *Mastering Bitcoin*. Links sit next to the claims they support, and the full list is in the [references](#references). Where something changed after 2018, such as Taproot and BIP340 Schnorr signatures, the details come from the specification.
- **Hands-on work.** The code snippets are small illustrations written for this article, not experiments with results to report. Hands-on work is in the [next steps](#next-steps).
- **My conclusions.** The *Takeaway* paragraph at the end of each lecture section is my own summary.

---

## Lecture 1: Why digital cash is difficult

*Follows MIT MAS.S62 Lecture 1, “Signatures, Hashing, Hash Chains, e-cash, and Motivation”.*

### The double-spending problem

A physical coin can only be in one place. Once I hand it to you, I no longer have it. A digital coin is data, and data can be copied perfectly. If a coin is a file, nothing stops me from sending the same file to two different people.

This is the **double-spending problem**. The hard part is not making a coin that can’t be forged. The hard part is proving that a valid coin has not already been spent somewhere else. The [Bitcoin whitepaper](https://bitcoin.org/bitcoin.pdf) (section 2) describes exactly this: the person receiving a coin cannot check whether an earlier owner already spent it, and the usual fix is a trusted central party that sees every transaction.

### Centralized versus decentralized digital cash

A bank solves double spending easily. It keeps one ledger, and every payment updates that ledger. If I try to spend the same balance twice, the bank rejects the second payment.

The price is trust. The bank sees every payment, can block or reverse payments, and is a single point of failure.

A decentralized system has to answer the same question, *“has this already been spent?”*, without a ledger keeper. Everyone must agree on one history of transactions even though participants don’t know or trust each other. Most of Bitcoin’s design follows from that one requirement.

### Chaum’s e-cash: private, but still central

David Chaum’s [blind signatures](https://doi.org/10.1007/978-1-4757-0602-4_18) (published in 1983) were an important early design for digital cash. Simplified, the basic scheme works like this:

1. I create a coin with a random serial number and blind it, so the bank cannot see the serial number.
2. The bank signs the blinded coin and debits my account.
3. I unblind it. I now hold a coin with a valid bank signature, in a form the bank has never seen.
4. When a shop deposits the coin, the bank checks its own signature and compares the serial number against a list of serial numbers that were already spent.

This gives real privacy: the bank cannot link the coin it signed to the coin that comes back. But double spending is still stopped by the bank’s list, so the bank must be online, honest and available. In this design the central party becomes blind. It does not go away.

### Hash functions: fingerprints with guarantees

A cryptographic hash function such as SHA-256 takes input of any length and returns a fixed-size output, 256 bits in this case. Change a single bit of the input and the output changes unpredictably. Bitcoin uses hashing almost everywhere, usually applied twice, which the [developer reference](https://developer.bitcoin.org/reference/block_chain.html) writes as `SHA256(SHA256())`.

Three security properties matter:

| Property | It should be infeasible to… |
| --- | --- |
| Preimage resistance | find any input $x$ with $H(x) = h$, given only the output $h$ |
| Second-preimage resistance | find a different input with the same hash as a given input |
| Collision resistance | find any two different inputs with the same hash |

Collision resistance is the hardest property to provide, because the attacker gets to choose both inputs.

### The birthday paradox

In a room of 23 people, the chance that two of them share a birthday is just over 50%. That feels too high because we imagine comparing one person against everyone else. What actually matters is the number of pairs, and 23 people form 253 pairs.

Hash collisions work the same way. For an $n$-bit hash, an attacker can expect to find a collision after roughly $2^{n/2}$ attempts, not $2^n$. SHA-256 therefore offers about 128 bits of collision resistance, which is still far beyond practical reach. The general rule: collision security is about half the output length.

### Merkle trees and inclusion proofs

A block can contain thousands of transactions, but its 80-byte header has room for only one 32-byte commitment to all of them: the **Merkle root**.

To build it, hash every transaction, then hash those results in pairs, and repeat until a single hash remains. In Bitcoin, when a level has an odd number of hashes, the last hash is paired with a copy of itself ([developer reference](https://developer.bitcoin.org/reference/block_chain.html)).

```text
         Merkle root
         /         \
      H(AB)       H(CD)
      /   \       /   \
   H(A)  H(B)  H(C)  H(D)
    |     |     |     |
   tx A  tx B  tx C  tx D
```

To prove that transaction `C` is in this block, I don’t need the other transactions. I only need two hashes: `H(D)` and `H(AB)`. The verifier computes `H(C)`, then `H(CD)`, then the root, and compares it with the root in the block header. For $N$ transactions, a proof needs about $\log_2 N$ hashes, so around 12 hashes for a block of 4,000 transactions. Section 8 of the [whitepaper](https://bitcoin.org/bitcoin.pdf) builds lightweight payment verification on exactly this idea.

```python
from hashlib import sha256

def dsha256(data: bytes) -> bytes:
    """Bitcoin's double SHA-256."""
    return sha256(sha256(data).digest()).digest()

def merkle_root(leaves: list[bytes]) -> bytes:
    """Toy Merkle root. Real Bitcoin hashes serialized transactions and has
    byte-order conventions that this sketch ignores."""
    level = [dsha256(leaf) for leaf in leaves]
    while len(level) > 1:
        if len(level) % 2 == 1:
            # odd count: pair the last hash with itself
            level.append(level[-1])
        level = [dsha256(level[i] + level[i + 1]) for i in range(0, len(level), 2)]
    return level[0]
```

### Authorizing versus proving integrity

**Key distinction.** A hash proves *integrity*: if you already trust a hash, you can check that some data still matches it. But anyone can compute a hash, so a hash says nothing about who approved anything. A digital signature proves *authorization*: only the holder of a private key could have produced it. A Merkle proof shows that a transaction is in a block. It does not show that the transaction was allowed. Bitcoin needs both.

**Takeaway.** Double spending is a problem of agreeing on history, not of forging coins. Hashes and Merkle trees let anyone check that data hasn’t changed, but they can’t decide which history is the real one. That is the job of the next lecture.

---

## Lecture 2: Mining has no progress bar

*Follows MIT MAS.S62 Lecture 2, “Proof of Work and Mining”.*

### What miners actually hash

Every block starts with an 80-byte header made of six fields ([developer reference](https://developer.bitcoin.org/reference/block_chain.html)):

| Field | Size | Purpose |
| --- | --- | --- |
| Version | 4 bytes | Which block rules the miner follows |
| Previous block hash | 32 bytes | Links this block to its parent |
| Merkle root | 32 bytes | Commits to every transaction in the block |
| Time | 4 bytes | When the miner started hashing, by the miner’s clock |
| nBits | 4 bytes | A compact encoding of the target |
| Nonce | 4 bytes | A number the miner can change freely |

Mining is a loop: change something in the header, hash it with double SHA-256, check the result, repeat. The 4-byte nonce allows $2^{32}$ (about 4.3 billion) values, which modern hardware works through very quickly. Miners then change other data, such as an extra value inside the block’s first (coinbase) transaction. That changes the Merkle root, which gives a completely new header to search.

### Hashing against a numerical target

The header’s hash is read as a 256-bit number. The block is valid only if that number is less than or equal to the target encoded in `nBits`:

$$\text{SHA256}(\text{SHA256}(\text{header})) \le \text{target}$$

A smaller target means fewer winning hashes, so more attempts are needed on average. There is no shortcut. Because hash outputs are unpredictable, the only known strategy is to try header after header.

```python
from hashlib import sha256

def dsha256(data: bytes) -> bytes:
    return sha256(sha256(data).digest()).digest()

# A toy target: roughly 1 in 65,536 hashes is below it.
# Bitcoin's real target is astronomically smaller.
target = 2**240
header_without_nonce = b"toy header: version | prev hash | merkle root | time | bits"

nonce = 0
while True:
    attempt = header_without_nonce + nonce.to_bytes(4, "little")
    # Bitcoin compares the hash as a little-endian 256-bit number.
    if int.from_bytes(dsha256(attempt), "little") <= target:
        break
    nonce += 1
```

### Dice and the ten-minute average

Imagine a game: roll a six-sided die, and you win when it shows a 1. On average it takes six rolls. But every roll is independent. You might win on the first roll, and there is still about an 11% chance that you haven’t won after twelve rolls. Ten failed rolls don’t bring you any closer; the next roll still has a 1 in 6 chance.

Mining is this game with an astronomically large die. Every hash is a fresh roll, so a miner who has searched for nine minutes is no closer to a block than one who has just started. That’s what “mining has no progress bar” means. The technical word for it is **memoryless**.

So the ten-minute block interval is an average, not a schedule. A simple model treats blocks as arriving at random with a ten-minute average (an exponential distribution):

$$P(\text{wait} > t) = e^{-t/10} \quad (t \text{ in minutes})$$

Under that model, about 9.5% of blocks arrive within one minute of the previous block, about 5% take longer than 30 minutes, and about 0.25% take longer than an hour. Real block times are messier, but the model explains why both quick back-to-back blocks and long gaps are normal.

### Mining difficulty

If more miners join, blocks would arrive faster. To keep the average near ten minutes, every 2,016 blocks the network compares how long those blocks actually took with the expected two weeks (2,016 × 10 minutes) and adjusts the target. One adjustment can change it by at most a factor of four in either direction ([developer guide](https://developer.bitcoin.org/devguide/block_chain.html)).

Difficulty expresses the same information in human terms: how many times harder the current target is to hit than the easiest target allowed.

### Sybil resistance and chain selection

Why not let nodes simply vote on the correct history? Because identities are free. One person can run thousands of nodes, which is called a **Sybil attack**. Proof of work replaces “one identity, one vote” with something that can’t be faked cheaply: computation. The [whitepaper](https://bitcoin.org/bitcoin.pdf) (section 4) describes proof of work as essentially one vote per unit of CPU power.

When two valid chains compete, nodes follow the one with the most accumulated proof of work, which the [developer guide](https://developer.bitcoin.org/devguide/block_chain.html) calls the “most difficult chain”. That isn’t always the chain with the most blocks: fewer blocks with harder targets can represent more total work.

### What a majority hash-rate attacker can and cannot do

Suppose an attacker controls more than half of the network’s hash rate. Given time, they can produce a chain with more work than everyone else combined. That lets them:

- **reverse their own recent payments**: pay a merchant, then publish a heavier chain in which the same coins go back to themselves instead (a double spend);
- **censor transactions** by leaving them out of their blocks, and replacing blocks from other miners that include them.

Section 11 of the [whitepaper](https://bitcoin.org/bitcoin.pdf) also explains the limits. The attacker **cannot**:

- spend coins locked to someone else’s keys, because they can’t produce valid signatures;
- create coins beyond what the rules allow;
- change the consensus rules. Full nodes check every block against the rules and reject invalid blocks, no matter how much work they carry.

**Key distinction.** Hash power decides the order of valid histories. It doesn’t decide what valid means. The rules are enforced independently by every full node.

### Header verification versus full block validation

Checking a header’s proof of work is cheap: hash 80 bytes twice and compare the result with the target. That asymmetry is what makes proof of work useful. It is expensive to produce and trivial to verify.

But a valid header only proves that work was done. It says nothing about whether the transactions inside follow the rules. Full validation also checks, among other things, that:

- every input spends an output that exists and is still unspent;
- every script and signature is valid;
- no transaction spends more value than its inputs provide;
- the coinbase transaction claims no more than the block subsidy plus fees;
- the Merkle root matches the transactions, and the block stays within the size limit.

Lightweight clients (“simplified payment verification” in section 8 of the [whitepaper](https://bitcoin.org/bitcoin.pdf)) check headers and Merkle proofs and assume that the chain with the most work contains valid transactions. Full nodes don’t need that assumption.

**Takeaway.** Proof of work does not make Bitcoin correct. It makes rewriting history expensive and gives everyone an objective way to choose one chain. Correctness comes from every node validating the rules for itself.

---

## Lecture 3: Signatures became less mysterious, and more delicate

*Follows MIT MAS.S62 Lecture 3, “Signatures”. BIP340 and Taproot came after the 2018 course, so those details come from the specifications.*

### Private keys and public keys

A signature scheme has three operations:

1. **Key generation** creates a private key and a matching public key.
2. **Signing** uses the private key to produce a signature on a message.
3. **Verification** uses the public key, the message and the signature to check that the signature is valid.

Anyone with the public key can verify. Only the holder of the private key can sign.

### Lamport signatures: signing with only hashes

Leslie Lamport’s 1979 construction ([SRI technical report](https://www.microsoft.com/en-us/research/publication/constructing-digital-signatures-one-way-function/)) needs nothing except a hash function, which makes it a good first example. To sign 256-bit message hashes:

1. Generate 256 pairs of random secrets, one pair for each bit: 512 secrets of 32 bytes each. This is the private key.
2. Hash every secret. The 512 hashes are the public key.
3. To sign, hash the message and look at each of its 256 bits. For bit $i$, reveal the first secret of pair $i$ if the bit is 0, or the second secret if it is 1.
4. To verify, hash each revealed secret and compare it with the matching hash in the public key.

The catch is that every signature reveals half of the secrets. After signing a second, different message, an attacker can mix revealed secrets from both signatures and forge signatures on new messages. A Lamport key can safely sign only once. The sizes are large too: with 32-byte values, the public key is 16 KiB and each signature is 8 KiB.

### RSA signatures

RSA ([Rivest, Shamir and Adleman, 1978](https://doi.org/10.1145/359340.359342)) is built on modular arithmetic. Pick two large primes $p$ and $q$, let $N = pq$, and choose a public exponent $e$ and a private exponent $d$ so that $ed \equiv 1 \pmod{\varphi(N)}$. In textbook form:

$$\text{sign: } s = H(m)^d \bmod N \qquad \text{verify: } s^e \bmod N \stackrel{?}{=} H(m)$$

Security rests on the difficulty of factoring $N$. Unlike Lamport keys, an RSA key can sign many messages, but secure keys are large (2,048 bits or more), and real systems need careful padding. The textbook version above is not safe to use as written. Bitcoin does not use RSA.

### Elliptic-curve cryptography and secp256k1

Bitcoin uses elliptic-curve cryptography on a curve called **secp256k1**, defined in [SEC 2](https://www.secg.org/sec2-v2.pdf):

$$y^2 = x^3 + 7 \pmod p, \quad p = 2^{256} - 2^{32} - 977$$

Points on the curve can be “added” using a geometric rule, and adding a point to itself many times is called scalar multiplication. One point, the generator $G$, is fixed by the standard. A key pair is:

$$A = aG$$

- $a$ is the **private key**: a secret whole number between $1$ and $n - 1$.
- $G$ is the **generator point**, public and the same for everyone.
- $n$ is the **order** of $G$: the number of distinct points you reach by adding $G$ to itself.
- $A$ is the **public key**: the point you get by adding $G$ to itself $a$ times.

Computing $A$ from $a$ is fast, because repeated doubling reaches huge multiples in a few hundred steps. Going backwards, from $A$ and $G$ to $a$, is the elliptic-curve discrete logarithm problem, and no efficient method for solving it is known. Elliptic-curve keys are also far smaller than RSA keys for similar security: SEC 2 lists secp256k1 at a 128-bit security level.

### Schnorr signatures and BIP340

Bitcoin has used ECDSA signatures from the beginning. Since the Taproot upgrade activated at block 709,632 ([BIP341](https://github.com/bitcoin/bips/blob/master/bip-0341.mediawiki)), it also supports Schnorr signatures, specified in [BIP340](https://github.com/bitcoin/bips/blob/master/bip-0340.mediawiki).

A simplified version of signing a message $m$:

1. Choose a secret, random nonce $k$ and compute the point $R = kG$.
2. Compute the challenge $e = H(R \parallel A \parallel m)$, a hash of the nonce point, the public key and the message.
3. Compute the response:

$$s = k + ea \bmod n$$

The signature is the pair $(R, s)$.

| Symbol | Meaning |
| --- | --- |
| $a$ | private key, secret and long-lived |
| $A = aG$ | public key |
| $k$ | signing nonce, secret and used for exactly one signature |
| $R = kG$ | public nonce point, published as part of the signature |
| $e$ | challenge hash that binds the signature to $R$, $A$ and $m$ |
| $n$ | order of the generator $G$; all scalar arithmetic is modulo $n$ |
| $s$ | the signature’s scalar value |

To verify, check that:

$$sG = R + eA$$

This holds because $sG = (k + ea)G = kG + e(aG) = R + eA$. The verifier never learns $k$ or $a$, but the equation can only be satisfied by someone who knew $a$.

BIP340 adds details that this sketch leaves out. Public keys and $R$ are encoded as 32-byte x-coordinates with an implied even y-coordinate. The challenge uses a tagged hash, so it can’t be confused with hashes from other protocols. Signatures are a fixed 64 bytes. The linear form of $s = k + ea$ also matters beyond single signatures: BIP340 points to multi-party signing protocols such as MuSig2 and FROST as applications.

### Signing nonces versus mining nonces

The word *nonce* appears in both mining and signing, and the two have almost nothing in common.

| | Mining nonce | Signing nonce $k$ |
| --- | --- | --- |
| Where it lives | A 4-byte field in the block header | Inside the signature calculation |
| Secret? | No, it is published in the header | Yes, it must never be revealed |
| Reuse | Harmless; miners try values over and over | Dangerous; it can reveal the private key |
| How it is chosen | Any value; miners just iterate | Must be unpredictable to an attacker |

### Why nonce reuse is a vulnerability

Suppose someone signs two different messages with the same private key $a$ and the same nonce $k$. The challenges are different ($e_1 \ne e_2$), so:

$$s_1 = k + e_1 a \bmod n \qquad s_2 = k + e_2 a \bmod n$$

Subtracting one from the other removes $k$ completely:

$$s_1 - s_2 = (e_1 - e_2)a \implies a = (s_1 - s_2)(e_1 - e_2)^{-1} \bmod n$$

Every value on the right side is public, so anyone can compute the private key. The same is true if $k$ is merely predictable: an attacker who knows $k$ gets $a = (s - k)e^{-1} \bmod n$ from a single signature.

```python
# Educational only: this shows the algebra, not a real signature scheme.
n = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141  # order of G on secp256k1
a = 0x3A1F9C2755E044D1  # toy private key
k = 0x77B20E194C3D8F05  # the SAME nonce, used twice (the bug)
e1, e2 = 0x111122223333, 0x444455556666  # two different challenges

s1 = (k + e1 * a) % n
s2 = (k + e2 * a) % n

recovered = (s1 - s2) * pow(e1 - e2, -1, n) % n
assert recovered == a
```

BIP340’s default signing algorithm is designed to prevent this. It derives the nonce by hashing the private key (combined with fresh auxiliary randomness), the public key and the message, and the specification is explicit that the nonce input must be fresh and not even partially predictable for an attacker.

*Educational code only.* The equations and snippets in this article explain ideas. They leave out constant-time arithmetic, encoding rules, input validation and side-channel protection, so they are not production-ready. Real software should use reviewed libraries such as [libsecp256k1](https://github.com/bitcoin-core/secp256k1), the library maintained under the Bitcoin Core project, rather than cryptography written from scratch.

**Takeaway.** Signatures stopped feeling mysterious once I followed the algebra: $s = k + ea$ hides $a$ behind a random $k$. The same algebra explains why they are delicate. Everything depends on $k$ being secret, unpredictable and never reused.

---

## Lecture 4: A balance is made of unspent outputs

*Follows MIT MAS.S62 Lecture 4, “Transactions and the UTXO Model”.*

### Transaction inputs and outputs

A bank stores a balance for each account. Bitcoin doesn’t store balances at all. It stores transaction outputs, and each output has:

- an amount in satoshis ($1\text{ BTC} = 100{,}000{,}000\text{ sats}$), and
- a locking script that states the condition for spending it.

A transaction consumes earlier outputs as its inputs and creates new outputs. An output that hasn’t been spent yet is an **unspent transaction output (UTXO)**. A wallet’s balance is simply the total of the UTXOs that its keys can unlock.

### Transaction IDs and outpoints

A transaction ID (`txid`) is the double SHA-256 hash of the transaction’s data. For SegWit transactions, the signature (witness) data is left out of that hash, which matters later in this section.

Each input names the exact output it spends using an **outpoint**: the `txid` of the earlier transaction plus the index of the output inside it ([developer guide](https://developer.bitcoin.org/devguide/transactions.html)).

```text
outpoint = <txid of the earlier transaction> : <output index>
```

### Change outputs and transaction fees

An output is always spent in full. Suppose a wallet owns one UTXO worth 100,000 sats and wants to pay someone 60,000 sats. It has to spend the whole 100,000 and send the remainder back to itself as change:

| Destination | Amount |
| --- | --- |
| Recipient | 60,000 sats |
| Change (back to the wallet) | 39,000 sats |
| Transaction fee | 1,000 sats |

Only the first two rows are outputs in the transaction. There is no fee output. The fee is whatever is left over:

$$\text{fee} = \sum \text{inputs} - \sum \text{outputs} = 100{,}000 - (60{,}000 + 39{,}000) = 1{,}000 \text{ sats}$$

The miner who includes the transaction claims that difference in the block’s coinbase transaction ([developer guide](https://developer.bitcoin.org/devguide/block_chain.html)). One practical consequence: if a wallet forgot the change output, the whole 40,000 sat remainder would become the fee.

```python
inputs = [100_000]  # sats in the UTXO being spent
outputs = {"recipient": 60_000, "change": 39_000}
fee = sum(inputs) - sum(outputs.values())  # 1,000 sats, and no "fee" entry needed
```

### Bitcoin Script and P2PKH

Locking scripts are written in **Bitcoin Script**, a small stack-based language without loops. The classic pattern is Pay to Public Key Hash (**P2PKH**) ([developer guide](https://developer.bitcoin.org/devguide/transactions.html)):

```text
Locking script (in the output):   OP_DUP OP_HASH160 <pubKeyHash> OP_EQUALVERIFY OP_CHECKSIG
Unlocking script (in the input):  <sig> <pubKey>
```

The spender’s unlocking script runs first and leaves two items on the stack. The locking script then runs on top of them:

| Step | Operation | Stack afterwards (top on the right) |
| --- | --- | --- |
| 1 | push `<sig>` and `<pubKey>` | `sig pubKey` |
| 2 | `OP_DUP` | `sig pubKey pubKey` |
| 3 | `OP_HASH160` | `sig pubKey hash(pubKey)` |
| 4 | push `<pubKeyHash>` | `sig pubKey hash(pubKey) pubKeyHash` |
| 5 | `OP_EQUALVERIFY` | `sig pubKey`, and the script fails unless both hashes match |
| 6 | `OP_CHECKSIG` | `true`, only if the signature is valid for this key and transaction |

`OP_HASH160` is RIPEMD-160 applied to SHA-256. In plain words, the locking script says: *“Show me a public key that hashes to this value, and a valid signature from that key.”* This is where Lecture 1 meets Lecture 3: the hash commits to a key, and the signature proves authorization.

### SegWit witness data

In the original format, signatures sat inside each input’s unlocking script, so they were part of the data hashed into the `txid`. Some signatures can be re-encoded by a third party without becoming invalid, and that changes the `txid` of a transaction before it confirms. This is **transaction malleability**, and it breaks anything that builds on a transaction before it is confirmed.

Segregated Witness ([BIP141](https://github.com/bitcoin/bips/blob/master/bip-0141.mediawiki)) moves signatures into a separate **witness** structure that is not part of the `txid`. BIP141 explains that this removes unintentional malleability and makes it possible to build chains of unconfirmed transactions without trust, which payment channels such as the Lightning Network depend on.

For the SegWit form of P2PKH, called **P2WPKH**, BIP141 gives this layout:

```text
scriptPubKey: 0 <20-byte-key-hash>
scriptSig:    (empty)
witness:      <signature> <pubkey>
```

SegWit also introduced **block weight**, defined as $\text{base size} \times 3 + \text{total size}$. In effect, non-witness bytes count four times and witness bytes count once, with a limit of 4,000,000 weight units per block. Fees are usually measured per virtual byte ($\text{weight} \div 4$), which is why the same payment costs less when its signatures live in the witness.

### The UTXO set

To validate a new transaction, a node doesn’t need to scan the entire history. It needs the set of outputs that exist and are still unspent: the **UTXO set**. Bitcoin Core stores it in a database directory called `chainstate`, which its [documentation](https://github.com/bitcoin/bitcoin/blob/master/doc/files.md) describes as a compact representation of all currently unspent transaction outputs.

With the UTXO set, the checks for a transaction follow naturally:

1. Look up each input’s outpoint in the UTXO set. If it isn’t there, the output never existed or has already been spent. This is the double-spend check.
2. Run each input’s unlocking data against the locking script of the output it spends.
3. Check that the total input value is at least the total output value.
4. When a block containing the transaction is accepted, remove the spent outputs from the set and add the new ones.

That answers the question Lecture 1 started with. *“Has this coin already been spent?”* becomes a lookup in a set that every full node maintains independently.

**Takeaway.** Bitcoin has no balances to update, only outputs to create and consume. Thinking of a transaction as “consume these outpoints, create these outputs, and prove you’re allowed to” turned fees, change and double-spend checks from separate rules into consequences of one model.

---

## What was difficult, and what comes next

No single mechanism was the hardest part. The hardest part was keeping apart ideas that sound alike but do different jobs.

### Distinctions worth keeping straight

| Often confused | The difference |
| --- | --- |
| Hash vs. digital signature | A hash proves data hasn’t changed, and anyone can compute one. A signature proves that a specific key holder authorized something. |
| Transaction ID vs. confirmation count | The `txid` is a hash of the transaction’s data, known before it is ever mined. Confirmations count how deep its block is: one when it is first included, plus one for every block built on top. |
| Private key vs. signing nonce | Both are secret numbers. The private key $a$ lives long and signs many messages. The nonce $k$ must be fresh for every signature, and leaking or reusing it reveals $a$. |
| Header verification vs. full block validation | Checking a header’s proof of work costs two hashes. Full validation checks every transaction, script and amount against the rules and the UTXO set. |
| Mining power vs. authority to change consensus rules | Miners choose the order of valid transactions. Full nodes decide what is valid. More hash power cannot make an invalid block acceptable. |

### Next steps

Reading built the mental model. The next step is to test it with my own hands. My plan:

- Decode a Bitcoin transaction byte by byte: version, inputs and outpoints, outputs and scripts, witness data and locktime. Then compute its `txid` and check it against a block explorer.
- Follow a Bitcoin Script example through the stack, starting with P2PKH and then P2WPKH.
- Construct a Merkle inclusion proof for a transaction in a real block and verify it against that block header’s Merkle root.
- Experiment with payments using `regtest`, Bitcoin Core’s local [regression test mode](https://developer.bitcoin.org/examples/testing.html), where blocks can be created on demand. Watching UTXOs, change outputs and fees appear will show whether these notes hold up in practice.
- Explore established cryptographic libraries such as `libsecp256k1`, rather than implementing elliptic-curve cryptography from scratch.

---

## References

1. Neha Narula and Tadge Dryja, [MAS.S62 Cryptocurrency Engineering and Design](https://ocw.mit.edu/courses/mas-s62-cryptocurrency-engineering-and-design-spring-2018/), MIT OpenCourseWare, Spring 2018. See the [lecture videos](https://ocw.mit.edu/courses/mas-s62-cryptocurrency-engineering-and-design-spring-2018/video_galleries/lecture-videos/) and [lecture notes](https://ocw.mit.edu/courses/mas-s62-cryptocurrency-engineering-and-design-spring-2018/pages/lecture-notes/). Lectures 1 to 4 give this article its structure.
2. Satoshi Nakamoto, [Bitcoin: A Peer-to-Peer Electronic Cash System](https://bitcoin.org/bitcoin.pdf), 2008. Double spending (section 2), proof of work (section 4), simplified payment verification (section 8) and the limits of an attacker (section 11).
3. [Bitcoin Developer Documentation](https://developer.bitcoin.org/): the [block chain guide](https://developer.bitcoin.org/devguide/block_chain.html) (difficulty adjustment, chain selection, fees), the [transactions guide](https://developer.bitcoin.org/devguide/transactions.html) (P2PKH, how inputs reference outputs), the [block chain reference](https://developer.bitcoin.org/reference/block_chain.html) (header format, Merkle trees) and [regtest mode](https://developer.bitcoin.org/examples/testing.html).
4. Pieter Wuille, Jonas Nick and Tim Ruffing, [BIP340: Schnorr Signatures for secp256k1](https://github.com/bitcoin/bips/blob/master/bip-0340.mediawiki). Signing and verification equations, encoding, nonce generation.
5. Pieter Wuille, Jonas Nick and Anthony Towns, [BIP341: Taproot, SegWit version 1 spending rules](https://github.com/bitcoin/bips/blob/master/bip-0341.mediawiki). Deployment and activation height.
6. Eric Lombrozo, Johnson Lau and Pieter Wuille, [BIP141: Segregated Witness (Consensus layer)](https://github.com/bitcoin/bips/blob/master/bip-0141.mediawiki). Witness data, malleability, block weight, P2WPKH.
7. Certicom Research, [SEC 2: Recommended Elliptic Curve Domain Parameters](https://www.secg.org/sec2-v2.pdf), version 2.0. The secp256k1 parameters.
8. [Bitcoin Core](https://github.com/bitcoin/bitcoin), including its [data directory documentation](https://github.com/bitcoin/bitcoin/blob/master/doc/files.md) (the `chainstate` UTXO database), and [libsecp256k1](https://github.com/bitcoin-core/secp256k1).
9. Andreas M. Antonopoulos and David A. Harding, [Mastering Bitcoin](https://github.com/bitcoinbook/bitcoinbook), 3rd edition. Broader background on transactions, Script, signatures and mining.
10. David Chaum, [Blind Signatures for Untraceable Payments](https://doi.org/10.1007/978-1-4757-0602-4_18), Advances in Cryptology (Crypto 82), 1983.
11. Leslie Lamport, [Constructing Digital Signatures from a One Way Function](https://www.microsoft.com/en-us/research/publication/constructing-digital-signatures-one-way-function/), SRI International technical report CSL-98, 1979.
12. Ronald L. Rivest, Adi Shamir and Leonard Adleman, [A Method for Obtaining Digital Signatures and Public-Key Cryptosystems](https://doi.org/10.1145/359340.359342), Communications of the ACM, 1978.

---

### About the author

I’m Vijay Fulwariya, a B.Tech in Artificial Intelligence and Data Science student at IIIT Kota and an open-source contributor. I write these notes to understand systems properly and to share what I learn. See my [open-source work](/open-source) or [read more about me](/about).
