# Security and advanced topics

@@ os-security | Security, Authentication and Cryptography | security-intro,security-authentication,security-crypto
## The goals
A system is secure when its resources are used only as intended. Attacks target **confidentiality** (reading), **integrity** (changing), **availability** (denying service) and authenticity. Security must cover the physical machine, the network, the operating system and the applications, and people are part of it.
## Program threats
- Malware: software made to harm; includes trojans, spyware and ransomware.
- Trap door: a hidden way in left by a developer or attacker.
- Code injection: data that ends up being run, often after a **buffer overflow**.
- Virus: attaches to other code and needs it to be run.
- Worm: a program that spreads by itself over a network.
## System and network threats
Attackers scan ports to find services, intercept or modify traffic, impersonate others, replay old messages or flood a target from many machines (distributed denial of service).
## Cryptography
| Tool | Keys | Gives |
| Symmetric encryption (AES) | One shared secret | Fast confidentiality |
| Asymmetric encryption (RSA, elliptic curves) | Public and private pair | Key exchange and signatures |
| Hash (SHA-256) | None | A fingerprint to detect change |
| MAC | Shared secret | Integrity and origin |
| Digital signature | Private signs, public verifies | Origin that others can check |
A **certificate** binds a public key to a name, signed by an authority. TLS uses these to agree on a shared key and then encrypts with a symmetric cipher.
## Authentication
Prove identity by something you know, have or are. Store passwords only as **salted, slow hashes** such as Argon2 or bcrypt. A salt stops one precomputed table from cracking many accounts. One-time codes, hardware keys and passkeys resist password theft; biometrics are convenient but cannot be changed if leaked.
## Defences
- Least privilege and a written security policy.
- Patching, code review and testing.
- Stack canaries, non-executable memory and address space layout randomisation.
- Code signing, sandboxing and system-call filtering.
- Antivirus and intrusion detection, watching for known signatures or unusual behaviour.
- Firewalls, logging, auditing and backups.
No single layer is enough, so use **defence in depth**. Windows, for example, combines access tokens, integrity levels, user account control, disk encryption and code signing.
## Design principles
- Least privilege.
- Economy of mechanism: keep it simple.
- Complete mediation: check every access.
- Fail-safe defaults: deny unless allowed.
- Open design: do not rely on secrecy of the method.
- Separation of privilege, least common mechanism and usability.
The OS matters because every program relies on it.
## Storing passwords
Never store plain text. Store a **salted** hash made with a deliberately slow function such as bcrypt, scrypt or Argon2. The salt stops one precomputed table from cracking many accounts.
## In the OS
Disk encryption protects a stolen device, but not data while the system is unlocked. Key management is usually the hardest part. Do not invent your own cipher.
## Exam focus
Tell a virus from a worm, and symmetric from asymmetric encryption.
Q: What makes a worm different from a virus?
* It spreads on its own
- It is always harmless
- It lives only in hardware
- It cannot use a network
= A virus needs a host program to be run.
Q: Why add a salt to a password hash?
* So identical passwords give different hashes and precomputed tables fail
- So the password can be decrypted
- To make login faster
- To replace the password
= Each account must be attacked separately.
Q: What does address space layout randomisation make harder?
* Guessing where code and data are during an attack
- Writing files
- Creating processes
- Scheduling threads
= Exploits often depend on fixed addresses.
Q: Giving a program only the rights it needs is
* Least privilege
- Open design
- Availability
- Caching
= It limits damage.
Q: Fail-safe default means
* Access is denied unless granted
- Everything is allowed first
- Passwords are public
- Errors are ignored
= Mistakes then err on the safe side.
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
Q: A digital signature is created with the
* Private key
- Public key
- Salt
- File name
= Anyone can verify it with the public key.

@@ os-protection | Protection and Access Control | security-access
## Protection and security
**Security** deals with attackers and the outside world. **Protection** is the internal mechanism that controls which process or user may use which resource, and how.
## Guiding principles
- Least privilege: give only what the task needs.
- Compartmentalisation: isolate parts so one breach stays contained.
- Need to know: access only what is needed right now.
## Rings and domains
Hardware provides privilege levels, or **rings**, with the kernel in the most privileged one and a hypervisor below that where supported. A **protection domain** is a set of (object, rights) pairs. UNIX switches domain by user ID; a setuid program runs with its owner's rights.
## Access matrix
Rows are domains, columns are objects and each cell lists rights.
| Domain | File 1 | File 2 | Printer |
| D1 | read | | print |
| D2 | read, write | read | |
| D3 | | execute | |
Special rights such as copy, owner and control let the matrix itself change in a controlled way.
## Implementing the matrix
The matrix is mostly empty, so it is stored in parts.
| Method | Stored as | Easy | Hard |
| Access control list | Per object (a column) | Revoking access to an object | Listing all a user can do |
| Capability list | Per domain (a row) | Checking what a domain holds | Revocation |
| Global table | One list of triples | Simple idea | Very large |
| Lock and key | Keys match locks | Revoke by changing the lock | Managing keys |
A **capability** is an unforgeable token that both names an object and grants rights, so it must be protected by the kernel, hardware or cryptography.
## Revocation
Access may be removed at once or later, from some or all users, partly or fully, temporarily or for good.
## Role-based and mandatory control
**Role-based access control** gives rights to roles and roles to users. In **discretionary** control the owner decides who has access. In **mandatory** control, such as SELinux, a system-wide policy labels subjects and objects, and even the administrator's programs must obey it.
## Other methods and languages
Modern systems add entitlements signed into applications, sandboxes, system-call filters and protected kernel integrity. Language-based protection lets a compiler or runtime enforce rules, as Java's bytecode verification and Rust's ownership do.
## Who sets the rules
**Discretionary:** the owner decides. **Mandatory:** system policy decides, as in SELinux. **Role based:** rights belong to roles.
## Exam focus
Draw an access matrix and explain how ACLs and capabilities split it.
Q: An access control list corresponds to which part of the access matrix?
* A column, one object
- A row, one domain
- One cell only
- The diagonal
= It lists who may use that object.
Q: In mandatory access control, who has the final say?
* The system-wide policy
- The file's owner
- Any logged-in user
- The program being run
= Owners cannot override it.
Q: What is least privilege?
* Giving only the rights a task needs
- Giving every user full rights
- Removing all permissions
- Using one shared account
= It limits the damage of mistakes and attacks.
Q: A setuid program runs with the rights of
* The file's owner
- Whoever starts it, always
- The group "others"
- No one
= That is how passwd can update a protected file.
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

@@ os-virtualization | Virtual Machines and Containers | vmm-intro
## The parts
A **hypervisor** (virtual machine monitor) runs on a host and gives each **guest** the illusion of its own hardware. Benefits are isolation, consolidation of servers, snapshots, cloning, migration and testing other systems.
## Trap and emulate
The guest kernel runs without real privilege. When it executes a privileged instruction the CPU traps, and the hypervisor performs the effect on the guest's virtual state. This works only if every sensitive instruction traps. Older x86 had some that did not, so hypervisors used **binary translation**, rewriting guest code on the fly, or **paravirtualization**, changing the guest to call the hypervisor.
## Hardware help
Intel VT-x and AMD-V add a guest mode. **Nested page tables** let hardware translate guest virtual to guest physical to host physical, and an IOMMU lets a device be safely given to one guest.
## Types
| Type | Runs on | Examples |
| Type 0 | Firmware built into the machine | IBM LPARs |
| Type 1 | Directly on hardware | ESXi, Hyper-V, Xen |
| Type 2 | As a program on a host OS | VirtualBox, VMware Workstation |
| Paravirtualization | Guest aware of the hypervisor | Xen paravirtual guests |
| Emulation | Simulates a different CPU | QEMU |
| Containers | Share the host kernel | Docker, LXC |
| Language VM | Runs bytecode | JVM, .NET |
KVM turns the Linux kernel itself into a hypervisor.
## How the hypervisor manages resources
It schedules virtual CPUs on real ones, which can disturb a guest's timing. It may **overcommit** memory and reclaim it with a balloon driver inside the guest or by sharing identical pages. Disks are usually files, and network cards are emulated or passed through.
## Live migration
Copy memory while the guest runs → Recopy changed pages → Pause briefly → Resume on target
## Containers against virtual machines
Containers use namespaces to limit what a process sees and control groups to limit what it uses. They start quickly and are light, but isolation is weaker than a separate kernel.
## Memory
There are two mappings: guest virtual to guest physical (by the guest) and guest physical to machine (by the VMM). Hardware support (nested or extended page tables) or shadow tables combine them.
**Paravirtualization** changes the guest to cooperate with the VMM. Containers, by contrast, share one kernel.
## Exam focus
Explain trap and emulate, and compare type 1, type 2 and containers.
Q: What do containers share with the host?
* The kernel
- Nothing at all
- A separate hypervisor per process
- Their own virtual CPU firmware
= That is why they are light.
Q: Which is a type 2 hypervisor?
* VirtualBox
- ESXi
- IBM LPAR firmware
- The JVM
= It runs as an application on a host OS.
Q: Why was binary translation used on older x86?
* Some sensitive instructions did not trap
- There was no memory
- Guests had no kernel
- Disks were too fast
= Plain trap and emulate could not catch them.
Q: What does a balloon driver help with?
* Taking memory back from a guest
- Speeding up the CPU clock
- Encrypting network traffic
- Scheduling the disk arm
= It allocates memory inside the guest so the host can reuse it.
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

@@ os-distributed | Distributed Systems and File Systems | dist-intro,dist-nfs,dist-afs,security-distributed
## Why distribute
A distributed system is a set of computers with no shared memory or clock, connected by a network. It offers resource sharing, speedup, and reliability, since other machines can continue when one fails.
## Network and protocol layers
A **LAN** covers a building; a **WAN** covers wide areas. Communication is layered.
Application → Transport → Network → Link → Physical
**IP** routes packets between hosts and does not promise delivery. **TCP** adds a reliable, ordered byte stream using sequence numbers, acknowledgements and retransmission. **UDP** sends independent datagrams with little overhead. **DNS** turns names into addresses.
## Network OS and distributed OS
In a network operating system users know the machines are separate and log in or copy files. A distributed operating system hides the difference and may move data, computation or the process itself to another node.
## Design goals
- Transparency: location and failure should be hidden where possible.
- Robustness: detect failures, often by heartbeats and timeouts, then reconfigure and recover.
- Scalability: avoid central bottlenecks.
A missed reply cannot tell you whether the machine, the link or only the reply failed.
## Reliable communication
UDP may drop packets. Reliability adds **acknowledgements**, **timeouts** and retries, with sequence numbers so the receiver can discard duplicates.
## Remote procedure call
RPC makes a network request look like a function call. Stubs pack (marshal) arguments and unpack results. It must deal with timeouts, byte order and slow servers.
## End-to-end argument
Guarantees such as integrity must finally be checked by the two ends, whatever lower layers promise.
## Distributed file systems
| Model | Where files live |
| Client–server (NFS, AFS) | A server holds files; clients cache them |
| Cluster (GFS, HDFS) | A metadata server plus data servers holding replicated chunks |
**Naming** should be location transparent. Remote access can use remote procedure calls for each operation, or cache blocks locally. A **write-through** cache is safer; **delayed writes** are faster but can lose data. Consistency can be checked by the client or the server can call back when a file changes.
## Stateless design
In NFSv2 the server keeps no record of open files. Each request carries everything needed: a **file handle**, offset and count.
## Why
A crashed server can restart and continue. Clients simply retry, which is safe because most operations are **idempotent**.
## Caching
Clients cache blocks and attributes. NFS uses **flush on close** and checks attributes on open, so another client sees changes after the writer closes. The server must make writes durable before replying.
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
## Ordering and agreement
Without a common clock, **logical clocks** order events by cause and effect. Replicas that must agree use consensus algorithms such as Paxos or Raft, which need a majority to be alive.
## No shared trusted OS
A remote machine cannot be trusted just because it says who it is. Trust must be established with cryptography.
## Tools
- **Certificates:** a certificate authority signs the link between a name and a public key.
- **TLS:** authenticates the server and encrypts the channel; HTTPS uses it.
- **Passwords or keys** authenticate clients; SSH supports key pairs.
- **Tickets:** Kerberos issues time-limited tickets from a trusted server.
## Dangers
Man-in-the-middle and replay attacks are countered by certificates, fresh numbers (nonces) and expiry times.
## Exam focus
Compare TCP and UDP, stateful and stateless service, and explain why failures are hard to diagnose.
Q: Which protocol gives a reliable ordered byte stream?
* TCP
- IP
- UDP
- DNS
= It numbers, acknowledges and resends.
Q: What is a risk of delayed writes in a client cache?
* Data can be lost if the client crashes first
- Reads become impossible
- The network gets no traffic ever
- Names stop resolving
= The server has not received it yet.
Q: If no acknowledgement arrives in time, the sender
* Retries after a timeout
- Assumes success
- Deletes the data
- Formats the server
= Either the message or the acknowledgement may be lost.
Q: RPC aims to make a remote request look like
* A local function call
- A disk format
- A page fault
- A compiler
= Stubs hide the messaging.
Q: Why is a stateless server helpful?
* Crash recovery is simple
- It never needs disks
- It removes the network
- It blocks all clients
= There is no client state to rebuild.
Q: AFS caches
* Whole files on the client's local disk
- Only inodes on the server
- Nothing
- CPU registers
= Later access is local.
Q: Two clients modify a file; which version remains?
* The one closed last
- The one opened first
- Both merged line by line
- Neither
= Last writer (closer) wins.
Q: Nonces help against
* Replay attacks
- Disk seeks
- Starvation
- Fragmentation
= Old messages cannot be reused.

@@ os-linux | Case Study: Linux | -
## Origins and design
Linus Torvalds started Linux in 1991. It is a UNIX-like, open-source kernel, combined with GNU tools and other software into distributions. It aims at speed, standards compliance and portability.
## Structure
It is a **monolithic** kernel with **loadable modules** for drivers, file systems and protocols. User programs reach it through the C library and system calls.
## Processes and threads
Linux creates both with clone(), whose flags choose what is shared: memory, open files, signal handlers. So a thread is a task that shares more. Namespaces and control groups build containers on top.
## Scheduling
Normal tasks were handled for many years by the **Completely Fair Scheduler**, which gives the CPU to the task with the least weighted virtual runtime, kept in a red-black tree. The nice value changes the weight. Since kernel 6.6 the fair class uses **EEVDF**, which also takes each task's eligibility and virtual deadline into account. Real-time policies (FIFO, round robin, deadline) rank above normal tasks.
## Memory
Physical pages come from a buddy allocator, small objects from slab caches. Each process has virtual areas with demand paging and copy on write. Page reclaim keeps lists of active and inactive pages (newer kernels can use several generations), and an out-of-memory killer ends a process as a last resort.
## Files
The **VFS** supports ext4, XFS, Btrfs and many others. A page cache serves reads and writes. The /proc and /sys trees expose kernel information as files.
## I/O, IPC, networking and security
Devices are block, character or network devices; block requests go through I/O schedulers. IPC includes pipes, signals, shared memory, message queues, semaphores, futexes and sockets. Networking has a socket layer, protocol layers and drivers, with netfilter for filtering. Security uses users and groups, capabilities that split root's power, PAM for login and modules such as SELinux and AppArmor.
## Exam focus
Explain clone(), the idea of fair scheduling and the role of the VFS.
Q: Which call underlies both processes and threads in Linux?
* clone
- mount
- ioctl
- chmod
= Its flags decide what is shared.
Q: In fair scheduling by virtual runtime, a task with higher weight
* Accumulates virtual runtime more slowly and so gets more CPU
- Never runs
- Runs only at boot
- Gets the same share as all others
= Weight scales how fast its clock advances.
Q: What do Linux capabilities do?
* Split root's power into separate permissions
- Compress memory
- Replace the file system
- Schedule disk heads
= A program can get just the one it needs.
Q: What is /proc?
* A virtual file system showing kernel and process information
- A disk partition for backups
- The boot loader
- A compiler
= Its contents are generated by the kernel.

@@ os-windows | Case Study: Windows | -
## Background
Modern Windows descends from **Windows NT**, designed in the late 1980s under Dave Cutler for security, reliability, portability and compatibility with older software. Windows 10 and 11 belong to this family.
## Components
| Layer | Role |
| Hardware abstraction layer | Hides differences between machines |
| Kernel | Thread scheduling, interrupts, synchronization |
| Executive | Objects, processes, memory, I/O, security |
| Drivers | Devices and file systems |
| Subsystems and DLLs | The Windows API seen by programs |
| Hyper-V layer | Virtualization and isolation features |
The **object manager** represents resources as objects reached through handles, so access checks and lifetime are managed in one way.
## Processes and scheduling
A process is a container for threads, and the thread is the unit of scheduling. The dispatcher uses **32 priority levels** with preemption, round robin within a level and temporary boosts, for example after I/O for interactive work.
## Memory
The memory manager uses demand paging with clustering, keeps a **working set** per process, trims it under pressure and compresses memory before writing to the page file.
## File system
**NTFS** keeps every file as records in a master file table, with attributes, access control lists, journaling of metadata, compression and encryption. ReFS adds integrity features for large storage.
## Networking, services and users
Windows supports TCP/IP, file sharing with SMB and remote desktop. Terminal services and fast user switching let several sessions exist. Programmers use the Windows API to create processes, manage memory and communicate.
## Comparing with Linux
| Point | Linux | Windows |
| Source | Open | Closed |
| Kernel style | Monolithic with modules | Hybrid |
| Creating a program | fork then exec | CreateProcess |
| Main file system | ext4 and others | NTFS |
| Permissions | Owner, group, others, plus ACLs | ACLs on objects |
## Exam focus
Know the layers, the priority scheduler and how CreateProcess differs from fork.
Q: What is the unit of scheduling in Windows?
* The thread
- The program file
- The DLL
- The volume
= Processes hold resources; threads run.
Q: What is the job of the hardware abstraction layer?
* To hide hardware differences from the rest of the OS
- To draw windows
- To store passwords
- To compile programs
= The kernel can stay largely the same across machines.
Q: Which file system records files in a master file table?
* NTFS
- ext4
- NFS
- FAT12
= The MFT holds a record per file.
Q: How does Windows usually start a new program?
* With CreateProcess
- With fork followed by exec
- With mount
- With mmap only
= One call creates the process and loads the program.

