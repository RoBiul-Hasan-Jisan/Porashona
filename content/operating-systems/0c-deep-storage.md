# In depth: storage, I/O and file systems

@@ os-deep-mass-storage | Mass Storage and Disk Scheduling | -
## Disks and flash
A **hard disk** has spinning platters divided into tracks and sectors, with heads on a moving arm. Access time is mainly **seek time** (moving the arm) plus **rotational latency** (waiting for the sector). At 7200 RPM one turn takes 8.33 ms, so the average wait is half of that, about 4.17 ms.
**NVM devices** such as SSDs have no moving parts. Pages can be read or written but not overwritten; a whole block must be erased first. A flash translation layer remaps writes, collects garbage and levels wear. Extra writes it causes are called write amplification.
## Disk scheduling
Suppose the head is at cylinder 53, cylinders run 0 to 199 and the queue is 98, 183, 37, 122, 14, 124, 65, 67. For SCAN and C-SCAN the head is moving as stated.
| Algorithm | Idea | Head movement |
| FCFS | In arrival order | 640 |
| SSTF | Nearest first | 236 |
| SCAN (towards 0 first) | Sweep like a lift, reversing at the end | 236 |
| C-SCAN (towards 199 first) | Sweep one way, jump back, sweep again | 382 |
| LOOK (towards 0 first) | SCAN that stops at the last request | 208 |
The C-SCAN figure includes the return jump from 199 to 0. SSTF can starve far requests. C-SCAN gives more uniform waiting. For SSDs, seek order hardly matters, so systems mostly merge neighbouring requests and serve them simply.
## Detecting and correcting errors
A **parity bit** detects any single flipped bit. A CRC detects many burst errors. An **error-correcting code** can also repair some errors.
## Managing a device
Low-level formatting creates sectors, partitioning divides the device and logical formatting creates a file system. A boot block holds the start-up code. Bad blocks are replaced by spares. **Swap space** may be a raw partition or a file.
## RAID
RAID combines drives for speed, reliability or both.
| Level | Method | Survives | Usable space of n disks |
| 0 | Striping | No failure | n |
| 1 | Mirroring | One per mirrored pair | n / 2 |
| 5 | Distributed parity | Any one disk | n − 1 |
| 6 | Two parity blocks | Any two disks | n − 2 |
| 10 | Stripe of mirrors | One per pair | n / 2 |
Parity is the XOR of the data blocks, so a lost block is the XOR of all the others. A small write in RAID 5 needs two reads and two writes. RAID is not a backup: it does not protect against deletion or software errors.
## Attachment
Storage can be directly attached, reached through a network as files (NAS), reached as blocks over a storage network (SAN) or rented as cloud objects.
## Exam focus
Draw head movement for each algorithm and add up the distances.
Q: On flash storage, what must happen before a page can be rewritten in place?
* Its whole block must be erased
- The platter must rotate
- The head must seek
- Nothing at all
= Flash erases in blocks.
Q: How many disk failures can RAID 6 survive?
* Two
- None
- One
- All but one
= It keeps two independent parity blocks.
Q: Which scheduling method may starve distant requests?
* SSTF
- FCFS
- SCAN
- C-SCAN
= Nearby requests can keep arriving.
Q: What is the average rotational latency of a 6000 RPM disk?
* 5 ms
- 10 ms
- 2.5 ms
- 6 ms
= One turn takes 10 ms, so half is 5 ms.

@@ os-deep-io-systems | I/O Systems | -
## Hardware
A device connects through a port or bus and is run by a **controller** with registers for data, status and commands. The CPU reaches them with special I/O instructions or, more often, **memory-mapped I/O**.
## Three ways to wait
| Method | How | Good when |
| Polling | CPU repeatedly reads the status register | The device is very fast |
| Interrupts | Device signals when ready | Waits are longer or irregular |
| DMA | Controller moves a block, then interrupts | Data is large |
Interrupt controllers support priorities and masking. A handler is often split: a short top half acknowledges the device and a later bottom half does the rest.
## The application interface
Device **drivers** hide differences behind a few classes.
- Block devices: read, write and seek fixed-size blocks, like disks.
- Character devices: a stream of bytes, like keyboards and serial ports.
- Network devices: sockets.
- Clocks and timers: current time and alarms.
A call may be **blocking** (the process sleeps until done), **non-blocking** (returns at once with what is available) or **asynchronous** (returns at once and notifies when the whole operation completes).
## Services of the kernel I/O subsystem
- Scheduling: ordering requests for speed and fairness.
- Buffering: absorbing speed or size differences between producer and consumer.
- Caching: keeping a fast copy. A buffer may hold the only copy; a cache holds an extra one.
- Spooling: queueing output for a device that serves one job at a time, such as a printer.
- Error handling and protection: retries, and making I/O privileged.
## Life of a read
Request → Kernel check → Cache lookup → Driver → Controller → Interrupt → Copy to user
If the data is already cached, the request returns without touching the device.
## STREAMS
UNIX System V STREAMS builds a driver as a chain of modules that pass messages, so processing steps can be added or removed.
## Performance
I/O is costly in context switches, data copies and interrupts. Improve it by reducing switches and copies, using larger transfers, DMA and smarter controllers, and balancing CPU, memory and bus. Very fast devices are now often served by polling and shared queues in memory.
## Exam focus
Compare polling, interrupts and DMA, and distinguish buffering, caching and spooling.
Q: When can polling beat interrupts?
* When the device responds almost immediately
- When the device takes minutes
- When there is no status register
- Never
= The wait is cheaper than handling an interrupt.
Q: Spooling is used for
* Sharing a device that can serve one job at a time
- Erasing flash blocks
- Translating addresses
- Electing a leader
= Jobs queue on disk and print one by one.
Q: Which device is normally a character device?
* A keyboard
- A hard disk
- An SSD
- A RAID volume
= It delivers a stream of bytes.
Q: What is true of asynchronous I/O?
* The call returns at once and completion is reported later
- The call never completes
- The process sleeps until the end
- No buffer is needed
= The program can continue meanwhile.

@@ os-deep-file-interface | File System Interface | -
## Files
A **file** is a named collection of related data on secondary storage. Its attributes include name, identifier, type, location, size, protection, times and owner. The basic operations are create, open, read, write, seek, delete and truncate.
Opening a file gives a handle so the path is not searched on every call. The system keeps a per-process table (with the current position) and a system-wide table (with location and open count). Files may be locked as shared or exclusive.
## Access methods
- Sequential: read in order, the most common.
- Direct (relative): jump to block number n.
- Indexed: look up a key in an index to find the block.
## Directory structures
| Structure | Feature | Limit |
| Single level | One list of files | Names collide |
| Two level | One directory per user | No grouping within a user |
| Tree | Nested directories and paths | No sharing by default |
| Acyclic graph | Shared files through links | Deletion needs care |
| General graph | Allows cycles | Needs garbage collection |
A **hard link** is another name for the same file; the data is freed when the link count reaches zero and nobody has it open. A **symbolic link** stores a path and can dangle if the target is removed.
## Protection
UNIX gives read, write and execute bits to owner, group and others. Mode 754 means rwx for the owner, r-x for the group and r-- for others. **Access control lists** give finer rules for named users. On a directory, execute means permission to pass through it.
## Memory-mapped files
mmap() maps a file into the address space, so it is read and written like an array. Pages load on demand and changes are written back later. Processes mapping the same file can share it.
## Exam focus
Know the difference between hard and symbolic links, and convert permission numbers.
Q: What does permission 640 give the group?
* Read only
- Read and write
- Execute only
- Nothing
= The middle digit 4 is read.
Q: What happens to a symbolic link when its target is deleted?
* It points to nothing
- It becomes a copy of the data
- The target cannot be deleted
- It turns into a hard link
= It only stored the path.
Q: Why does open() return a handle?
* So later calls need not search the directory again
- To encrypt the file
- To create a thread
- To format the disk
= The kernel remembers the file in its open table.
Q: Which access method jumps straight to block n?
* Direct access
- Sequential access
- Spooling
- Polling
= It is also called relative access.

@@ os-deep-file-implementation | File System Implementation | -
## Layers
Application → Logical file system → File organisation → Basic file system → Drivers → Device
On disk there is usually a boot block, a volume control block (superblock), a directory structure and one **file control block** (inode) per file. In memory the kernel keeps mount and open-file tables and caches.
## Directories
A linear list is simple but slow to search. A hash table or a balanced tree makes lookups fast.
## Allocating blocks to files
| Method | How | Good | Bad |
| Contiguous | One run of blocks | Fast sequential and direct access | Fragmentation; growth is hard |
| Linked | Each block points to the next | No external fragmentation | Poor direct access |
| FAT | Links kept in one table | Direct access is practical | Table must be cached |
| Indexed | An index block lists all blocks | Direct access | Index overhead |
UNIX inodes combine them: some direct pointers, then single, double and triple indirect blocks. With 4 KB blocks and 4-byte pointers one block holds 1024 pointers, so 12 direct pointers cover 48 KB, the single indirect adds 4 MB and the double indirect adds 4 GB.
## Free space
A **bitmap** makes it easy to find runs of free blocks. A linked list needs no extra space but is slow to walk. Grouping and counting store many free addresses together.
## Speed
Keep related data close, cache blocks, read ahead for sequential access and delay writes. A **unified buffer cache** avoids caching the same data twice.
## Recovery
A crash between related writes can leave the structure inconsistent. A consistency checker scans everything afterwards. **Journaling** writes the intended changes to a log first and replays it. **Copy-on-write** file systems such as WAFL and ZFS never overwrite live data and switch to the new version at once, which also makes snapshots cheap. Backups are still needed.
## Exam focus
Compare the allocation methods and compute the largest file an inode layout can hold.
Q: With 4 KB blocks and 4-byte pointers, how many pointers fit in one index block?
* 1024
- 512
- 4096
- 256
= 4096 / 4.
Q: Which allocation method suffers external fragmentation?
* Contiguous
- Linked
- Indexed
- FAT
= It needs one continuous run.
Q: What does journaling record before changing the main structures?
* The changes it intends to make
- The passwords of users
- The CPU registers
- The page faults
= The log lets the system finish or discard them after a crash.
Q: Why are snapshots cheap in copy-on-write file systems?
* Old blocks are kept instead of copied
- All data is duplicated at once
- They store nothing at all
- They run only at boot
= Unchanged blocks are shared.

@@ os-deep-file-internals | Mounting, Virtual File Systems and Sharing | -
## Volumes and mounting
A device is divided into partitions or combined into volumes, each holding a file system or raw data. **Mounting** attaches a file system at a directory, the mount point, so users see one tree. The root file system is mounted at boot.
## Virtual file system
A **VFS** layer defines common objects and operations (inode, file, superblock, directory entry in Linux). Each file system implements them, so the same read() works on ext4, FAT or NFS.
read() → VFS → ext4, FAT or NFS → device or network
## Sharing and remote access
Sharing needs owners and groups, with matching user IDs or a central directory across machines. Remote access can copy files by hand, use a distributed file system or go through the web. The client–server model must cope with authentication and server failure.
## Consistency semantics
These rules say when one user's writes become visible to others.
| Semantics | Visibility of writes |
| UNIX | Immediately to everyone with the file open |
| Session (AFS) | After the file is closed, to later opens |
| Immutable shared | A shared file cannot be changed |
## NFS
The Network File System mounts a remote directory using remote procedure calls. Early versions are **stateless**: each request carries everything needed, so a restarted server can simply continue, and many operations are **idempotent** (safe to repeat). Clients cache data for speed, which weakens consistency. Version 4 is stateful and adds better security and locking.
## Exam focus
Explain why a VFS exists and why statelessness simplifies crash recovery.
Q: What is a mount point?
* The directory where a file system is attached
- The first block of a disk
- A kind of lock
- A network port only
= The mounted tree appears under it.
Q: What does the VFS let programs do?
* Use the same calls on different file systems
- Avoid system calls
- Run without files
- Skip permission checks
= It is a common interface.
Q: Under session semantics, when do others see your writes?
* When they open the file after you close it
- At once
- Never
- Only after reboot
= Changes travel at close time.
Q: Why is a stateless server easy to restart?
* It keeps no record of client sessions that could be lost
- It has no disk
- It never fails
- Clients do all the storage
= Clients just resend their requests.
