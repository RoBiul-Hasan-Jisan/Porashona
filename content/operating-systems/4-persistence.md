# Persistence

@@ os-io-devices | I/O Devices | file-devices
## A simple device
It exposes status, command and data registers. The OS waits until it is ready, writes data and a command, then waits for completion.
## Reducing CPU waste
- **Polling** keeps checking. Fine for very fast devices.
- **Interrupts** let the CPU run something else until the device signals.
- **DMA** moves data between memory and device without the CPU copying it.
## Talking to devices
Special I/O instructions or **memory-mapped I/O**. A **device driver** hides the details behind a common interface; drivers are a large share of OS code.
Q: DMA is useful because
* The CPU does not copy the data itself
- It removes all memory
- It needs no device
- It makes disks volatile
= The DMA engine does the transfer.
Q: Interrupts are better than polling when the device is
* Slow
- Instant
- Missing
- A CPU register
= The CPU can do other work meanwhile.
Q: A device driver
* Hides device details behind a common interface
- Schedules processes
- Compiles programs
- Stores passwords only
= Upper layers stay device independent.

@@ os-hard-disks | Hard Disk Drives | file-disks
## Parts
Platters spin; a head on an arm reads tracks divided into sectors.
## Time for one request
I/O time = seek + rotation + transfer.
At 7200 RPM a rotation is about 8.33 ms, so the average rotational delay is about 4.17 ms. With a 4 ms seek, a random 4 KB read takes a little over 8 ms. Sequential transfer is hundreds of times faster.
## Scheduling
- **SSTF:** nearest track first; can starve far requests.
- **SCAN (elevator):** sweep back and forth.
- **C-SCAN:** sweep in one direction for fairness.
- **SPTF:** considers both seek and rotation.
Q: Average rotational delay at 7200 RPM is about
* 4.17 ms
- 8.33 ms
- 0.12 ms
- 72 ms
= Half of one rotation.
Q: The elevator algorithm is another name for
* SCAN
- SSTF
- FIFO
- LRU
= The head sweeps like a lift.
Q: Which access pattern is far faster on a hard disk?
* Sequential
- Random
- Both are equal
- Alternating ends
= It avoids repeated seek and rotation.

@@ os-raid | Redundant Arrays of Disks (RAID) | file-raid
## Levels, with N disks of B blocks
| Level | Idea | Usable capacity | Failures surely tolerated |
| RAID 0 | Striping | N×B | 0 |
| RAID 1 (10) | Mirroring | N×B/2 | 1 |
| RAID 4 | One parity disk | (N−1)×B | 1 |
| RAID 5 | Rotating parity | (N−1)×B | 1 |
## Parity
Parity is the XOR of the data blocks. A lost block is the XOR of the survivors.
## Small writes
A small write under RAID 4 or 5 needs two reads and two writes. RAID 4's parity disk becomes a bottleneck; RAID 5 spreads that load. RAID is not a backup: it does not protect against deletion.
Q: Usable capacity of RAID 5 with 5 disks of 1 TB?
* 4 TB
- 5 TB
- 2.5 TB
- 1 TB
= One disk's worth holds parity.
Q: Data bits 1, 0, 1. Even parity (XOR) is
* 0
- 1
- 2
- 3
= 1 XOR 0 XOR 1 = 0.
Q: RAID 5 improves on RAID 4 by
* Spreading parity across disks
- Removing redundancy
- Using no parity
- Mirroring three times
= No single parity disk is the bottleneck.

@@ os-files-directories | Files and Directories | file-intro
## Abstractions
A **file** is a byte array with a low-level name, its inode number. A **directory** maps human names to inode numbers, forming a tree.
## Main calls
`open`, `read`, `write`, `lseek`, `fsync`, `rename`, `unlink`, `mkdir`, `stat`.
A **file descriptor** refers to an open file and its current offset.
## Durability
`write` may only reach memory. `fsync` forces data to storage. `rename` is atomic, so programs write a new file and rename it over the old one.
## Links
| Link | Points to | If the original name is removed |
| Hard link | The same inode | Data remains |
| Symbolic link | A path name | Link dangles |
Q: What does unlink() remove?
* A name; data is freed when no links or open handles remain
- The whole disk
- Only the process
- The kernel
= The inode keeps a link count.
Q: Which call forces written data to storage?
* fsync
- lseek
- stat
- open
= write alone may stay buffered.
Q: A symbolic link stores
* A path name
- A copy of the data
- The CPU state
- A page table
= It breaks if the target path disappears.

@@ os-file-system-implementation | File System Implementation | file-implementation
## On-disk layout
Superblock, inode bitmap, data bitmap, inode table and data blocks.
## The inode
It holds size, owner, permissions, times and block pointers. With 4 KB blocks, 4-byte pointers, 12 direct pointers and one single indirect pointer, the largest file is (12 + 1024) × 4 KB = 4144 KB. Double and triple indirect pointers allow more.
## Opening /a/b
Read the root inode, root data, inode of a, its data, then the inode of b.
## Performance
A cache of recently used blocks and **write buffering** greatly reduce I/O, at the risk of losing recent writes in a crash.
Q: Where are a file's permissions stored?
* In the inode
- In the file's name
- In the bitmap
- In the CPU
= The directory only maps name to inode number.
Q: 4 KB blocks and 4-byte pointers: pointers per indirect block?
* 1024
- 512
- 4096
- 12
= 4096 / 4.
Q: A bitmap records
* Which inodes or blocks are free
- File contents
- User passwords
- Process states
= One bit per object.

@@ os-ffs | Fast File System | file-ffs
## The problem
The early UNIX file system scattered inodes and data, causing long seeks and using only a tiny part of disk bandwidth.
## The fix
Divide the disk into **cylinder groups** (block groups), each with its own bitmaps, inodes and data.
- Put a file's data near its inode.
- Put files of one directory in the same group.
- Spread directories across groups.
- Split very large files into chunks so one file cannot fill a group.
FFS also added long file names, symbolic links, atomic rename and sub-blocks for small files. The idea is to be **disk aware** while keeping the same interface.
Q: FFS places a file's data
* Near its inode
- Always on another disk
- In the swap area
- Randomly
= This reduces seeks.
Q: Why split very large files across groups?
* So one file does not fill a group and displace related files
- To encrypt them
- To delete them faster only
- Because inodes cannot exist
= Locality for other files is preserved.
Q: FFS changed which of these?
* On-disk layout, not the file API
- The whole system call interface
- The CPU scheduler
- The network protocol
= Programs kept working.

@@ os-journaling | Crash Consistency and Journaling | file-journaling
## The problem
Appending a block updates data, the inode and the bitmap. A crash between writes can leave them disagreeing.
## fsck
Scan the whole disk after a crash and repair inconsistencies. It is very slow on large disks.
## Journaling
1. Write the changes to a log.
2. Write a commit record.
3. **Checkpoint:** write the changes to their real places.
4. Free the log space.
After a crash, replay committed transactions and ignore incomplete ones.
## Modes
**Data journaling** logs everything. **Ordered** metadata journaling writes data first, then logs only metadata, which is common in ext4. Copy-on-write and soft updates are alternatives.
Q: Recovery replays which transactions?
* Committed ones
- Uncommitted ones only
- None ever
- Every block on disk
= The commit record marks a complete transaction.
Q: In ordered mode, data blocks are written
* Before the metadata commit
- After the log is freed
- Never
- Only to the journal twice
= Metadata then never points to unwritten data.
Q: The main drawback of fsck is
* It takes very long on large disks
- It cannot read disks
- It needs a network
- It encrypts files
= It examines the entire volume.

@@ os-lfs | Log-structured File System | file-lfs
## Idea
Memory caches serve most reads, so optimise writes: buffer updates and write them sequentially in large **segments**, never overwriting in place.
## Finding inodes
Inodes move on each write, so an **inode map** records where each one is. A fixed **checkpoint region** points to the pieces of the map.
## Garbage collection
Old versions become dead. A cleaner reads partly used segments, copies live blocks out and frees whole segments. Segment summaries tell which blocks are live.
The same copy-on-write idea appears in ZFS, btrfs and inside SSDs.
Q: LFS mainly optimises
* Writes, by making them sequential
- CPU scheduling
- Keyboard input
- TLB misses
= Large sequential writes use disk bandwidth well.
Q: What does the inode map record?
* The current location of each inode
- User names
- Free CPUs
- Network routes
= Inodes are not at fixed places.
Q: The LFS cleaner
* Reclaims space held by old versions
- Removes viruses only
- Formats on every boot
- Sorts file names
= It compacts live data.

@@ os-ssd | Flash-based SSDs | file-ssd
## Flash rules
Data is read and programmed in **pages** but erased in much larger **blocks**. A page cannot be reprogrammed without erasing its block, and blocks wear out.
## Flash translation layer
The FTL maps logical blocks to physical pages, writing log-style to fresh pages.
- **Garbage collection** moves live pages and erases blocks.
- **Wear leveling** spreads erases evenly.
- **Write amplification** = flash bytes written / host bytes written.
- TRIM tells the drive which data is no longer needed, and spare capacity (over-provisioning) helps.
SSDs have no seek, so random reads are fast.
Q: The erase unit of flash is
* A block
- A single byte
- A file
- A process
= Erasing is coarse.
Q: Wear leveling aims to
* Spread erases evenly across blocks
- Spin the platters faster
- Compress the CPU
- Remove the FTL
= This extends the drive's life.
Q: Host writes 1 GB and flash writes 3 GB. Write amplification?
* 3
- 1
- 0.33
- 4
= 3 / 1.

@@ os-data-integrity | Data Integrity and Protection | file-integrity
## Partial failures
- **Latent sector errors:** a sector cannot be read.
- **Silent corruption:** wrong data returned with no error.
## Detection
Store a **checksum** with each block and verify on read: XOR, addition, Fletcher or CRC, trading strength for speed. Include the block's physical identity to catch misdirected writes, and keep a separate copy of checksums to catch lost writes.
## Recovery and scrubbing
Recover from a mirror or parity. **Scrubbing** periodically reads all data to find errors before the redundant copy fails too.
Q: A checksum lets the system
* Detect corruption
- Prevent all disk failures
- Speed up the CPU
- Schedule processes
= Recovery needs a second copy.
Q: Disk scrubbing means
* Regularly reading and verifying data
- Physically cleaning platters
- Deleting old files
- Formatting weekly
= It finds latent errors early.
Q: A misdirected write is detected by storing
* The block's intended location with the checksum
- Only the file size
- The user's name
- The CPU speed
= The data is valid but in the wrong place.
