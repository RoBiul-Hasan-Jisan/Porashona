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
## Paging in detail
The logical address is split into a page number p and an offset d.
Logical address → p and d → Page table lookup → frame f → f and d → Physical memory
The page table base register points to the table of the running process, and it changes at every context switch.
## Size calculations
- A 32-bit logical space with 4 KB pages: offset is 12 bits, page number 20 bits, so 2²⁰ (about one million) pages.
- With 4-byte entries the table needs 4 MB.
- Two-level paging splits the 20 bits into 10 and 10. The outer table has 1024 entries, and inner tables exist only for regions in use.
## Effective access time with a TLB
If the hit ratio is h, memory takes m and the page table has one level, then time = h × m + (1 − h) × 2m. With h = 0.95 and m = 100 ns the average is 105 ns. A four-level table makes a miss cost five accesses, so a high hit ratio matters even more.
## Sharing and protection
Each entry has permission bits and a valid bit. Ten users running the same editor can share one copy of its read-only code while keeping separate data pages.
## Exam questions to practise
- How many bits are in the offset for 16 KB pages? (Answer: 14.)
- Which fragmentation can paging still have? (Internal.)
- Why must the TLB be flushed, or tagged with an address-space ID, on a context switch?
