# Distributed systems, security and virtualization

@@ os-distributed-systems | Distributed Systems | dist-intro
## Failure is normal
Machines, disks and networks fail. Messages can be lost, delayed, duplicated or reordered.
## Reliable communication
UDP may drop packets. Reliability adds **acknowledgements**, **timeouts** and retries, with sequence numbers so the receiver can discard duplicates.
## Remote procedure call
RPC makes a network request look like a function call. Stubs pack (marshal) arguments and unpack results. It must deal with timeouts, byte order and slow servers.
## End-to-end argument
Guarantees such as integrity must finally be checked by the two ends, whatever lower layers promise.
Q: If no acknowledgement arrives in time, the sender
* Retries after a timeout
- Assumes success
- Deletes the data
- Formats the server
= Either the message or the acknowledgement may be lost.
Q: Sequence numbers help the receiver
* Discard duplicates
- Encrypt data
- Allocate memory pages
- Cool the CPU
= A retry can deliver the same message twice.
Q: RPC aims to make a remote request look like
* A local function call
- A disk format
- A page fault
- A compiler
= Stubs hide the messaging.

@@ os-nfs | Network File System (NFS) | dist-nfs
## Stateless design
In NFSv2 the server keeps no record of open files. Each request carries everything needed: a **file handle**, offset and count.
## Why
A crashed server can restart and continue. Clients simply retry, which is safe because most operations are **idempotent**.
## Caching
Clients cache blocks and attributes. NFS uses **flush on close** and checks attributes on open, so another client sees changes after the writer closes. The server must make writes durable before replying.
Q: An idempotent operation
* Has the same effect when repeated
- Can never be retried
- Always fails
- Needs server memory of each client
= Retrying is then safe.
Q: Why is a stateless server helpful?
* Crash recovery is simple
- It never needs disks
- It removes the network
- It blocks all clients
= There is no client state to rebuild.
Q: Flush on close means
* A writer's data is sent to the server when the file is closed
- Files are erased on close
- The server restarts
- Caches are never used
= It gives close-to-open consistency.

@@ os-afs | Andrew File System (AFS) | dist-afs
## Goal: scale
Serve many clients per server.
## Whole-file caching
On open the client fetches the whole file to its local disk; reads and writes are local; on close a changed file is sent back.
## Callbacks
The server promises to tell the client if a cached file changes, so clients need not keep asking. This reduces server load but means the server holds state to rebuild after a crash.
When two clients write, the last close wins.
| | NFSv2 | AFS |
| Cache unit | Blocks | Whole files |
| Freshness | Client checks | Server callbacks |
| Server state | Stateless | Tracks callbacks |
Q: AFS caches
* Whole files on the client's local disk
- Only inodes on the server
- Nothing
- CPU registers
= Later access is local.
Q: A callback is
* The server's promise to notify of changes
- A CPU interrupt for disks only
- A client's password
- A backup copy
= Clients avoid repeated checks.
Q: Two clients modify a file; which version remains?
* The one closed last
- The one opened first
- Both merged line by line
- Neither
= Last writer (closer) wins.

@@ os-security-intro | Introduction to OS Security | security-intro
## Three goals
- **Confidentiality:** secrets are not read by others.
- **Integrity:** data is not changed improperly.
- **Availability:** the service can be used.
## Design principles
- Least privilege.
- Economy of mechanism: keep it simple.
- Complete mediation: check every access.
- Fail-safe defaults: deny unless allowed.
- Open design: do not rely on secrecy of the method.
- Separation of privilege, least common mechanism and usability.
The OS matters because every program relies on it.
Q: Giving a program only the rights it needs is
* Least privilege
- Open design
- Availability
- Caching
= It limits damage.
Q: A flood of requests that makes a service unusable attacks
* Availability
- Confidentiality only
- Compilation
- Locality
= Users cannot reach the service.
Q: Fail-safe default means
* Access is denied unless granted
- Everything is allowed first
- Passwords are public
- Errors are ignored
= Mistakes then err on the safe side.

@@ os-authentication | Authentication | security-authentication
## Who are you
Based on something you **know** (password), **have** (token, phone) or **are** (fingerprint). Combining them is **multi-factor authentication**.
## Storing passwords
Never store plain text. Store a **salted** hash made with a deliberately slow function such as bcrypt, scrypt or Argon2. The salt stops one precomputed table from cracking many accounts.
## Biometrics
They have false positives and false negatives, and cannot be changed if copied.
Processes inherit the identity of the user who started them.
Q: A salt is used to
* Make identical passwords hash differently
- Encrypt the disk
- Make login optional
- Shorten passwords
= It defeats precomputed tables.
Q: Which is multi-factor?
* Password plus a code from your phone
- Two passwords
- A longer password
- Username and password
= It combines different kinds of proof.
Q: A password hash function should be
* Deliberately slow
- As fast as possible
- Reversible
- The same as a CRC
= Slowness limits guessing.

@@ os-access-control | Access Control | security-access
## The access matrix
Rows are subjects, columns are objects, cells list rights.
| Form | Stores | Example |
| Access control list | For each object, who may do what | UNIX permissions |
| Capability | For each subject, an unforgeable token | A file descriptor |
## Who sets the rules
**Discretionary:** the owner decides. **Mandatory:** system policy decides, as in SELinux. **Role based:** rights belong to roles.
## UNIX bits
`rwxr-x---` (750) gives the owner everything, the group read and execute, and others nothing.
Q: Mode 640 lets the group
* Read only
- Read and write
- Execute only
- Do nothing
= 4 is the read bit.
Q: An access control list is organised by
* Object
- CPU
- Time slice
- Page frame
= Each object lists its permitted subjects.
Q: SELinux is an example of
* Mandatory access control
- Scheduling
- Paging
- RAID
= Owners cannot override the policy.

@@ os-cryptography | Protecting Data with Cryptography | security-crypto
## Two families
| Type | Keys | Use |
| Symmetric | One shared secret (AES) | Fast bulk encryption |
| Public key | Public and private pair (RSA, elliptic curves) | Key exchange and signatures |
## Hashes and signatures
A cryptographic hash (SHA-256) detects change. A digital signature shows who produced data and that it is unchanged.
## In the OS
Disk encryption protects a stolen device, but not data while the system is unlocked. Key management is usually the hardest part. Do not invent your own cipher.
Q: Which is symmetric encryption?
* AES
- RSA
- SHA-256
- A CRC
= The same key encrypts and decrypts.
Q: A digital signature is created with the
* Private key
- Public key
- Salt
- File name
= Anyone can verify it with the public key.
Q: Full disk encryption mainly protects against
* Theft of a powered-off device
- Malware in a running session
- Deadlock
- Page faults
= While unlocked, programs see plain data.

@@ os-distributed-security | Distributed System Security | security-distributed
## No shared trusted OS
A remote machine cannot be trusted just because it says who it is. Trust must be established with cryptography.
## Tools
- **Certificates:** a certificate authority signs the link between a name and a public key.
- **TLS:** authenticates the server and encrypts the channel; HTTPS uses it.
- **Passwords or keys** authenticate clients; SSH supports key pairs.
- **Tickets:** Kerberos issues time-limited tickets from a trusted server.
## Dangers
Man-in-the-middle and replay attacks are countered by certificates, fresh numbers (nonces) and expiry times.
Q: A certificate binds
* A name to a public key
- A process to a CPU
- A page to a frame
- A file to a track
= A trusted authority signs it.
Q: Nonces help against
* Replay attacks
- Disk seeks
- Starvation
- Fragmentation
= Old messages cannot be reused.
Q: HTTPS relies on
* TLS
- NFS
- RAID
- FIFO
= TLS secures the channel.

@@ os-virtual-machines | Virtual Machine Monitors | vmm-intro
## One machine, many OSes
A **virtual machine monitor** (hypervisor) gives each guest OS the illusion of its own hardware. Uses: server consolidation, testing and isolation.
## Trap and emulate
The guest kernel runs with less privilege. Its privileged operations trap to the VMM, which performs them on the virtual machine.
## Memory
There are two mappings: guest virtual to guest physical (by the guest) and guest physical to machine (by the VMM). Hardware support (nested or extended page tables) or shadow tables combine them.
**Paravirtualization** changes the guest to cooperate with the VMM. Containers, by contrast, share one kernel.
Q: A hypervisor runs
* Several operating systems on one machine
- One thread without a kernel
- Only file systems
- A compiler
= Each guest believes it owns the hardware.
Q: A guest's privileged instruction typically
* Traps to the VMM
- Runs with no checks
- Deletes the host
- Is skipped silently always
= The VMM emulates its effect.
Q: Containers differ from virtual machines because containers
* Share the host kernel
- Each run a full hypervisor
- Need no operating system
- Cannot isolate anything
= They isolate processes, not hardware.

@@ os-monitors | Monitors | threads-monitors
## Idea
A monitor groups shared data with the methods that use it, and allows only one thread inside at a time. The language manages the lock.
## Condition variables
Inside a monitor a thread can `wait` and others `signal`.
- **Hoare semantics:** the woken thread runs at once.
- **Mesa semantics:** signal is only a hint, so recheck in a `while` loop. Most systems use this.
## Java
```java
class Buffer {
    private Integer item;
    synchronized void put(int value) throws InterruptedException {
        while (item != null) wait();
        item = value;
        notifyAll();
    }
    synchronized int take() throws InterruptedException {
        while (item == null) wait();
        int value = item;
        item = null;
        notifyAll();
        return value;
    }
}
```
Q: In a monitor, how many threads execute inside at once?
* One
- Any number
- Exactly two
- One per CPU
= Mutual exclusion is automatic.
Q: Under Mesa semantics a woken thread should
* Check the condition again
- Assume it holds
- Exit at once
- Release the disk
= Others may have run in between.
Q: Which Java keyword gives a method monitor locking?
* synchronized
- volatile
- static
- final
= The object's lock is held during the method.
