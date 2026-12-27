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
## Exam questions to practise
- Trace all three policies with 3 frames and check the table above.
- What does the dirty bit save? (Writing an unchanged page back to disk.)
- Explain why adding processes can lower CPU utilisation.
