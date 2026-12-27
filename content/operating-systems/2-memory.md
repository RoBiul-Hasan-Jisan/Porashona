# Memory virtualization

@@ os-address-spaces | Address Spaces | vm-intro
## The abstraction
Each process sees its own **address space**, starting at address 0, though it actually lives elsewhere in physical memory.
| Region | Holds | Grows |
| Code | Instructions | Fixed |
| Heap | Memory from malloc | Towards higher addresses |
| Stack | Local variables and return addresses | Towards lower addresses |
## Goals
- **Transparency:** the program need not know memory is virtualized.
- **Efficiency:** little time and space overhead, with hardware help.
- **Protection:** a process cannot read or change another's memory.
Every address a user program prints is virtual.
Q: The addresses printed by a user program are
* Virtual
- Physical
- Disk block numbers
- Cache line tags only
= Hardware translates them to physical addresses.
Q: Which region normally grows towards lower addresses?
* Stack
- Heap
- Code
- Global data
= Heap and stack grow towards each other.
Q: Which is a goal of memory virtualization?
* Protection
- Printing
- Compilation
- Networking
= Processes must be isolated.

@@ os-memory-api | The Memory API | vm-api
## Stack and heap
Stack memory is allocated and freed automatically with function calls. Heap memory lasts until you free it.
```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    const char *name = "kernel";
    char *copy = malloc(strlen(name) + 1);  /* +1 for the '\0' */
    if (copy == NULL) return 1;
    strcpy(copy, name);
    printf("%s\n", copy);
    free(copy);
    return 0;
}
```
## Common errors
- Forgetting to allocate, or allocating too little (buffer overflow).
- Using memory before initialising it.
- Forgetting to free (memory leak).
- Using memory after freeing it (dangling pointer), or freeing twice.
`malloc` and `free` are library calls. They get memory from the OS with `brk`/`sbrk` or `mmap`. Tools such as valgrind and AddressSanitizer find these bugs.
Q: Bytes needed to copy a string of length n?
* n + 1
- n
- n - 1
- 2n exactly
= The terminating null byte needs space.
Q: Using a pointer after free() creates
* A dangling pointer bug
- A memory leak only
- A deadlock
- A page table
= The memory may already be reused.
Q: What is a memory leak?
* Allocated memory that is never freed
- Data read from disk
- A full TLB
- A negative address
= Long-running programs slowly run out of memory.

@@ os-address-translation | Address Translation: Base and Bounds | vm-mechanism
## Hardware translation
The **MMU** translates every memory access. The simplest scheme uses two registers per CPU:
- **Base:** where the address space starts in physical memory.
- **Bounds:** its size, used to reject illegal accesses.
`physical = virtual + base`, allowed only if `virtual < bounds`.
## Example
Base is 32 KB and bounds is 16 KB. Virtual address 1 KB becomes physical 33 KB. Virtual address 17 KB is out of bounds and raises a fault.
## The OS's part
It finds free space for new processes, reclaims it on exit, saves and restores base and bounds on each switch, and handles faults.
## Weakness
The whole address space must be contiguous, so the unused gap between heap and stack is wasted (**internal fragmentation**).
Q: Base = 32 KB, virtual address = 1 KB. Physical address?
* 33 KB
- 31 KB
- 1 KB
- 32 KB
= Add the base to the virtual address.
Q: What does the bounds register provide?
* Protection from illegal accesses
- Faster disks
- More physical memory
- A larger cache
= Addresses beyond bounds fault.
Q: Who may change base and bounds?
* Only the OS in kernel mode
- Any user program
- The compiler at run time
- The monitor
= Otherwise protection would be useless.

@@ os-segmentation | Segmentation | vm-segmentation | allocation
## One pair per segment
Give code, heap and stack each their own base and bounds. Only used parts need physical memory.
## Translation
The top bits of the virtual address can select the segment and the rest form the offset. The stack needs a flag saying it grows downward. Protection bits can make code read-only and shareable.
An access outside its segment causes a **segmentation fault**.
## Weakness
Segments have different sizes, so free memory breaks into small holes: **external fragmentation**. Compaction can merge holes but is expensive.
Q: Segmentation mainly causes which problem?
* External fragmentation
- Internal fragmentation only
- TLB shootdown only
- Data corruption
= Variable-sized pieces leave uneven holes.
Q: Why mark the code segment read-only?
* So it can be shared safely and not overwritten
- To make it larger
- To move it to tape
- To stop it running
= Many processes can share one copy.
Q: An access beyond a segment's bounds produces
* A segmentation fault
- A new segment silently
- A disk format
- A context switch only
= The hardware traps to the OS.

@@ os-free-space | Free Space Management | vm-freespace | allocation
## Splitting and coalescing
An allocator keeps a free list. It **splits** a large block to satisfy a small request and **coalesces** neighbouring free blocks when they are returned. A header before each block records its size, so `free` needs only the pointer.
## Strategies
| Strategy | Chooses | Note |
| Best fit | Smallest block that fits | Leaves tiny leftovers, searches the list |
| Worst fit | Largest block | Usually performs poorly |
| First fit | First block that fits | Fast |
| Next fit | First fit from the last position | Spreads searches |
## Other designs
**Segregated lists** keep separate pools for popular sizes (the slab allocator). A **buddy allocator** splits memory in powers of two, which makes coalescing easy but wastes space inside blocks.
Q: Free blocks of 10, 30 and 20; a request for 15. Best fit picks
* 20
- 30
- 10
- None
= 20 is the smallest block that is large enough.
Q: What is coalescing?
* Merging adjacent free blocks
- Splitting a block
- Encrypting a block
- Moving a process to disk
= It rebuilds large free regions.
Q: A buddy allocator hands out blocks whose sizes are
* Powers of two
- Always 1 byte
- Prime numbers
- Exactly the request
= Its buddy is then easy to find.

@@ os-paging | Introduction to Paging | vm-paging | paging
## Fixed-size pieces
Split the address space into **pages** and physical memory into **frames** of the same size. Any page can go in any frame, so there is no external fragmentation.
## Translation
A virtual address is a **virtual page number (VPN)** and an **offset**. The **page table** maps each VPN to a physical frame number (PFN). The offset is unchanged.
A page table entry also has bits for valid, protection, present, dirty and accessed.
## The cost
- Size: a 32-bit space with 4 KB pages has 2^20 pages. At 4 bytes per entry that is 4 MB per process.
- Speed: reading the table adds a memory access to every reference.
Q: With 4 KB pages, how many offset bits are there?
* 12
- 10
- 20
- 4
= 4096 = 2^12.
Q: 32-bit addresses, 4 KB pages, 4-byte entries. Linear page table size?
* 4 MB
- 4 KB
- 1 MB
- 4 GB
= 2^20 entries × 4 bytes.
Q: Paging avoids which problem?
* External fragmentation
- All memory accesses
- The need for hardware
- Page tables
= Every free frame is usable.

@@ os-tlb | Translation Lookaside Buffer | vm-tlbs | paging
## A cache of translations
The **TLB** in the MMU remembers recent VPN to PFN mappings. A **hit** translates quickly. A **miss** requires walking the page table, then the entry is cached.
## Locality
Walking a 1024-element array of 4-byte integers on one aligned 4 KB page gives 1 miss and 1023 hits. **Spatial** and **temporal locality** make TLBs effective.
## Who handles a miss
- Hardware-managed: the CPU walks the table itself (x86).
- Software-managed: a trap runs an OS handler.
## Context switches
Old translations belong to another process. Either flush the TLB or tag entries with an **address space identifier**.
Q: What does a TLB cache?
* Address translations
- File contents
- Network packets
- Source code
= It avoids extra page table reads.
Q: Why use address space identifiers?
* To avoid flushing the TLB on every switch
- To enlarge the disk
- To remove page tables
- To speed compilation
= Entries of different processes can coexist.
Q: Sequential array access has a high TLB hit rate because of
* Spatial locality
- Random access
- Disk caching only
- Deadlock
= Neighbouring elements share a page.

@@ os-small-page-tables | Smaller Page Tables | vm-smalltables | paging
## The problem
Linear tables spend entries on huge unused gaps.
## Options
- **Bigger pages:** fewer entries but more wasted space inside pages.
- **Hybrid:** one page table per segment.
- **Multi-level tables:** cut the table into page-sized pieces and keep a **page directory**. Pieces with no valid entries are not allocated.
- **Inverted tables:** one entry per physical frame, searched with a hash.
## Trade-off
Multi-level tables save space, but a TLB miss now needs one memory read per level. This is a time for space trade-off.
Q: In a multi-level table, what tracks which pieces exist?
* The page directory
- The boot block
- The free list of the disk
- The scheduler
= Invalid directory entries save whole pages of table.
Q: An inverted page table has one entry per
* Physical frame
- Virtual page of each process
- File
- CPU register
= Its size follows physical memory.
Q: The main cost of adding levels is
* More memory reads on a TLB miss
- Losing protection
- Less physical memory for the TLB
- No paging
= Each level must be read.

@@ os-swapping | Swapping: Mechanisms | vm-beyondphys | paging
## More than physical memory
The OS can keep some pages in **swap space** on disk. The **present bit** says whether a page is in memory.
## Page fault
1. The hardware finds the page is not present and traps.
2. The OS finds a free frame, evicting a page if needed.
3. It reads the page from disk. The process is blocked meanwhile.
4. It updates the page table and retries the instruction.
A dirty page must be written back before its frame is reused. OSes keep some frames free in advance with a background daemon, using high and low **watermarks**.
Q: A page fault for a swapped-out page means
* It must be read from disk into memory
- The program is always killed
- The disk is broken
- The TLB is larger
= It is a normal, though slow, event.
Q: Which page must be written back before eviction?
* A dirty page
- A clean page
- A read-only code page
- An invalid page
= Dirty means memory is newer than disk.
Q: What happens after the fault is handled?
* The faulting instruction is retried
- The process restarts from main
- The next program is loaded
- The page table is deleted
= The access now succeeds.

@@ os-page-replacement | Swapping: Replacement Policies | vm-beyondphys-policy | paging
## Average memory access time
AMAT = memory time + miss rate × disk time. With 100 ns memory, 10 ms disk and 10% misses, AMAT is about 1 ms, so even rare misses dominate.
## Policies
| Policy | Evicts |
| Optimal | The page used furthest in the future (a benchmark, not implementable) |
| FIFO | The oldest loaded page |
| Random | Any page |
| LRU | The least recently used page |
## Belady's anomaly
For the trace 1 2 3 4 1 2 5 1 2 3 4 5, FIFO has 9 faults with 3 frames but 10 faults with 4. LRU never gets worse with more memory.
## In practice
Exact LRU is costly, so the **clock algorithm** uses a use bit. When memory demands exceed capacity the system **thrashes**.
Q: FIFO faults for 1 2 3 4 1 2 5 1 2 3 4 5 with 3 frames?
* 9
- 10
- 7
- 12
= With 4 frames it rises to 10.
Q: The clock algorithm approximates
* LRU
- Optimal exactly
- FIFO exactly
- SJF
= The use bit marks recently used pages.
Q: Thrashing means
* The system spends its time paging instead of working
- The CPU is idle because there are no programs
- The disk is formatted
- The TLB is disabled
= Working sets do not fit in memory.

@@ os-complete-vm | Complete Virtual Memory Systems | vm-complete
## VAX/VMS
It combined segmentation with paging and used **segmented FIFO** with second-chance lists. It introduced **demand zeroing** (zero a page only when used) and **copy-on-write** (share pages until someone writes).
## Linux
- The kernel is mapped into every address space, protected from user mode.
- Multi-level page tables, with **huge pages** to reduce TLB misses.
- A page cache for files, using a 2Q style replacement.
## Security measures
The NX bit stops execution from data pages, and **ASLR** randomises addresses. Meltdown and Spectre led to kernel page table isolation and other defences.
Q: Copy-on-write makes fork() cheap because
* Pages are copied only when written
- Nothing is ever shared
- Files are deleted first
- The child has no memory
= Parent and child share pages until then.
Q: Huge pages mainly reduce
* TLB misses
- Disk size
- Process count
- Network delay
= One entry covers much more memory.
Q: ASLR is a defence that
* Randomises memory layout
- Encrypts the CPU
- Removes the kernel
- Disables paging
= Attackers cannot easily guess addresses.
