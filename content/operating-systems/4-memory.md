# Memory

@@ os-address-spaces | Address Spaces and Segmentation | vm-intro,vm-api,vm-mechanism,vm-segmentation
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
## Hardware translation
The **MMU** translates every memory access. The simplest scheme uses two registers per CPU:
- **Base:** where the address space starts in physical memory.
- **Bounds:** its size, used to reject illegal accesses.
`physical = virtual + base`, allowed only if `virtual < bounds`.
## Example
Base is 32 KB and bounds is 16 KB. Virtual address 1 KB becomes physical 33 KB. Virtual address 17 KB is out of bounds and raises a fault.
## The OS's part
It finds free space for new processes, reclaims it on exit, saves and restores base and bounds on each switch, and handles faults.
## Weakness of base and bounds
The whole address space must be contiguous, so the unused gap between heap and stack is wasted (**internal fragmentation**).
## One pair per segment
Give code, heap and stack each their own base and bounds. Only used parts need physical memory.
## Translation
The top bits of the virtual address can select the segment and the rest form the offset. The stack needs a flag saying it grows downward. Protection bits can make code read-only and shareable.
An access outside its segment causes a **segmentation fault**.
## Weakness of segmentation
Segments have different sizes, so free memory breaks into small holes: **external fragmentation**. Compaction can merge holes but is expensive.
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

@@ memory-allocation | Memory Allocation | vm-freespace | allocation
## মূল ধারণা
Free block গুলোর মধ্যে কোনটিতে process রাখা হবে তা first, best বা worst fit পদ্ধতিতে ঠিক করা হয়।
## Why memory must be managed
The CPU can directly reach only registers and main memory, so a program must be in memory to run. Several programs share it, which raises three needs: protection, efficient use and the ability to place a program anywhere.
## Address binding
| When | Effect |
| Compile time | Absolute addresses; the program cannot move |
| Load time | Addresses fixed when loaded; still cannot move later |
| Execution time | Translated on every access by hardware; can move |
Modern systems use execution-time binding. The **logical address** the program uses is turned into a **physical address** by the MMU. With a relocation register holding 14000, logical address 346 becomes 14346.
## Loading and linking
With **dynamic loading** a routine is loaded only when it is first called. With **dynamic linking** shared libraries (.so or .dll files) are linked while the program runs, so one copy serves many processes and can be updated without rebuilding every program.
## Contiguous allocation: a solved example
Free holes in order are 100 KB, 500 KB, 200 KB, 300 KB and 600 KB. Requests arrive for 212 KB, 417 KB, 112 KB and 426 KB.
| Strategy | 212 goes to | 417 goes to | 112 goes to | 426 goes to |
| First fit | 500 | 600 | 288 left from 500 | Must wait |
| Best fit | 300 | 500 | 200 | 600 |
| Worst fit | 600 | 500 | 388 left from 600 | Must wait |
Best fit wins here, but not always. First fit is usually fast and about as good in memory use. A classic study of first fit found that for every N allocated blocks, about 0.5 N blocks are lost to fragmentation: the **50 percent rule**.
## Internal and external fragmentation
External fragmentation is free space split into pieces that are too small. Internal fragmentation is space given to a process but not used. With 4 KB pages, a process of 10,000 bytes needs 3 pages (12,288 bytes) and wastes 2,288 bytes inside the last one.
## Splitting and coalescing
An allocator keeps a free list. It **splits** a large block to satisfy a small request and **coalesces** neighbouring free blocks when they are returned. A header before each block records its size, so `free` needs only the pointer.
## Other designs
**Segregated lists** keep separate pools for popular sizes (the slab allocator). A **buddy allocator** splits memory in powers of two, which makes coalescing easy but wastes space inside blocks.
## Exam focus
- How many bits are in the offset for 16 KB pages? (Answer: 14.)
- Which fragmentation can paging still have? (Internal.)
- Why must the TLB be flushed, or tagged with an address-space ID, on a context switch?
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

@@ os-paging | Paging and the TLB | vm-tlbs | paging
## Paging in detail
The logical address is split into a page number p and an offset d.
Logical address → p and d → Page table lookup → frame f → f and d → Physical memory
The page table base register points to the table of the running process, and it changes at every context switch.
## Size calculations
- A 32-bit logical space with 4 KB pages: offset is 12 bits, page number 20 bits, so 2²⁰ (about one million) pages.
- With 4-byte entries the table needs 4 MB.
- Two-level paging splits the 20 bits into 10 and 10. The outer table has 1024 entries, and inner tables exist only for regions in use.
## The TLB
A page table in memory doubles the cost of each access, so the hardware caches translations in the **translation lookaside buffer**. With 10 ns memory access, an 80% hit ratio gives 0.8 × 10 + 0.2 × 20 = 12 ns on average; 99% gives 10.1 ns.
## Effective access time with a TLB
If the hit ratio is h, memory takes m and the page table has one level, then time = h × m + (1 − h) × 2m. With h = 0.95 and m = 100 ns the average is 105 ns. A four-level table makes a miss cost five accesses, so a high hit ratio matters even more.
## Locality
Walking a 1024-element array of 4-byte integers on one aligned 4 KB page gives 1 miss and 1023 hits. **Spatial** and **temporal locality** make TLBs effective.
## Who handles a miss
- Hardware-managed: the CPU walks the table itself (x86).
- Software-managed: a trap runs an OS handler.
## Context switches
Old translations belong to another process. Either flush the TLB or tag entries with an **address space identifier**.
## Page table bits
Each entry can hold a valid bit, read, write and execute permissions, a dirty bit and a reference bit. Read-only code pages can be **shared** between processes.
## Keeping page tables small
A 32-bit space with 4 KB pages has 2²⁰ entries; at 4 bytes each that is 4 MB per process.
- Hierarchical paging: page the page table itself, so unused regions need no table.
- Hashed page tables: hash the page number; useful for large sparse spaces.
- Inverted page table: one entry per frame for the whole system; small but slower to search.
## Sharing and protection
Each entry has permission bits and a valid bit. Ten users running the same editor can share one copy of its read-only code while keeping separate data pages.
## Swapping and real hardware
Swapping moves a process or some of its pages to a backing store. Mobile systems usually avoid swapping to flash and instead reclaim memory or end apps, and may compress pages. x86-64 uses four or five levels of tables, and ARMv8 also uses multi-level translation with several page sizes.
## Exam focus
Split addresses into page and offset, count table sizes and compute effective access time.
Q: Which problem does paging remove?
* External fragmentation
- Internal fragmentation
- The need for translation
- All page table overhead
= Any free frame can hold any page.
Q: With 1 KB pages, logical address 3000 has which page and offset?
* Page 2, offset 952
- Page 3, offset 0
- Page 2, offset 0
- Page 1, offset 1976
= 3000 = 2 × 1024 + 952.
Q: Memory takes 100 ns and the TLB hit ratio is 90%. Ignoring TLB lookup time, the average access is
* 110 ns
- 100 ns
- 190 ns
- 90 ns
= 0.9 × 100 + 0.1 × 200.
Q: An inverted page table has one entry for each
* Physical frame
- Virtual page of every process
- Process
- Disk block
= Its size follows physical memory.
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

@@ page-replacement | Virtual Memory and Page Replacement | vm-complete | paging
## মূল ধারণা
দরকারি page RAM-এ না থাকলে page fault হয়। তখন কোনো একটি page সরিয়ে নতুনটি আনতে হয়।
## Why virtual memory works
Programs do not use everything at once. Error handling code may never run, big arrays are often partly used, and at any moment a program works in a small region (**locality**). So only the pages in use need to be in memory.
## Page fault, step by step
1. The CPU touches a page whose entry is invalid and traps to the kernel.
2. The kernel checks that the address belongs to the process. If not, the process is ended.
3. It finds a free frame, replacing a page if there is none.
4. It schedules a disk read and runs another process meanwhile.
5. When the read ends, an interrupt arrives.
6. The page table is updated to valid.
7. The faulting instruction is started again.
The instruction must be restartable, which the hardware has to support.
## Cost of faults
Effective access time = (1 − p) × memory time + p × fault time. With memory at 200 ns and a fault at 8 ms, keeping the slowdown under 10 percent requires 220 > 200 + 7,999,800 × p, so p < 0.0000025. That is fewer than one fault in 400,000 accesses.
## Copy on write
After fork, parent and child share pages marked read-only. A page is copied only when one of them writes to it, which makes process creation cheap.
## Replacement with a solved trace
Reference string 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5.
| Policy | 3 frames | 4 frames |
| FIFO | 9 faults | 10 faults |
| LRU | 10 faults | 8 faults |
| Optimal | 7 faults | 6 faults |
FIFO gets **worse** with more memory here: this is Belady's anomaly. LRU and optimal belong to the **stack algorithms**, whose pages in n frames are always a subset of those in n + 1 frames, so they can never show it.
## Approximating LRU
- Exact LRU needs a time stamp or a moving stack on every access, which is too expensive.
- A reference bit set by hardware shows whether a page was used recently.
- Clock: move a pointer round the frames; clear bit 1 and go on, replace at bit 0.
- Enhanced clock also looks at the dirty bit and prefers a page that is neither used nor changed.
## How many frames
Each process needs a minimum set by the instruction set. Equal allocation gives all the same. Proportional allocation gives in proportion to size: with 62 frames, processes of 10 and 127 pages receive about 4 and 57.
## Thrashing and the working set
When the total need is larger than memory, processes keep stealing pages from each other. The CPU looks idle, and if the system then starts more processes, things get worse. The **working set model** keeps, for each process, the pages used in the last Δ references. If all working sets do not fit, suspend a process. The **page fault frequency** method gives more frames when the rate is too high and takes some away when it is very low.
## Other design points
| Choice | Effect |
| Larger pages | Smaller tables and more TLB reach, more internal waste |
| Prepaging | Fewer faults at start, wasted if pages are unused |
| Program structure | Walking a 2D array row by row can fault far less than column by column |
| Page locking | Keeps a page in place while a device writes into it |
## Kernel memory and other choices
Kernels often need physically contiguous memory. The **buddy system** splits power-of-two blocks and joins free neighbours. **Slab allocation** keeps caches of ready-made objects. Page size, prepaging, TLB reach and even the order in which a program walks an array all change the fault rate. Compressing pages in memory can be faster than swapping them out.
## VAX/VMS
It combined segmentation with paging and used **segmented FIFO** with second-chance lists. It introduced **demand zeroing** (zero a page only when used) and **copy-on-write** (share pages until someone writes).
## Linux
- The kernel is mapped into every address space, protected from user mode.
- Multi-level page tables, with **huge pages** to reduce TLB misses.
- A page cache for files, using a 2Q style replacement.
## Security measures
The NX bit stops execution from data pages, and **ASLR** randomises addresses. Meltdown and Spectre led to kernel page table isolation and other defences.
## Exam focus
- Trace all three policies with 3 frames and check the table above.
- What does the dirty bit save? (Writing an unchanged page back to disk.)
- Explain why adding processes can lower CPU utilisation.
Q: Which policy can suffer Belady's anomaly?
* FIFO
- LRU
- Optimal
- None can
= Adding frames can increase FIFO faults.
Q: What does thrashing look like?
* Constant page faults and low CPU utilisation
- High CPU use with no faults
- A full disk only
- Deadlocked semaphores
= Processes wait for paging instead of computing.
Q: When is a page actually copied under copy on write?
* When one of the sharers writes to it
- At the moment of fork
- When it is read
- Never
= Reading can safely share.
Q: Why does the clock algorithm use a reference bit?
* To give recently used pages a second chance
- To mark pages as dirty
- To count processes
- To store the frame number
= It is a cheap approximation of LRU.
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

