# In depth: synchronization and memory

@@ os-deep-synchronization | Synchronization Theory | -
## Race conditions
When two threads update shared data and the result depends on timing, we have a **race condition**. count++ is really three steps (load, add, store), so two increments can overlap and one is lost.
The code that touches shared data is a **critical section**. A correct solution gives three things.
- Mutual exclusion: only one is inside at a time.
- Progress: if nobody is inside, one of those wanting to enter is chosen without endless delay.
- Bounded waiting: there is a limit on how often others can go first.
## Peterson's solution
This is a software answer for two threads. Each says it is interested, then politely gives the turn to the other.
```c
flag[i] = true;
turn = j;
while (flag[j] && turn == j) ;   /* wait */
/* critical section */
flag[i] = false;
```
It meets all three requirements in theory, but compilers and CPUs may reorder these instructions. Real code needs **memory barriers** or atomic types.
## Hardware support
**test_and_set** reads a value and sets it in one indivisible step. **compare_and_swap** writes a new value only if the current one is what you expected. Locks are built on these.
```c
while (compare_and_swap(&lock, 0, 1) != 0) ;  /* spin */
```
## Mutex, spinlock and semaphore
A **mutex** is locked and unlocked by the same owner. A **spinlock** waits by looping, which is sensible only when the wait is shorter than two context switches on a multiprocessor. A **semaphore** is an integer with two atomic operations: wait decreases it and blocks if nothing is available, signal increases it and wakes a waiter.
| Type | Initial value | Use |
| Binary semaphore | 1 | Mutual exclusion |
| Counting semaphore | N | N identical resources |
| Ordering semaphore | 0 | Make B happen after A |
## Monitors
A **monitor** bundles shared data with the procedures that use it, and lets only one thread be active inside. **Condition variables** let a thread wait inside it for something to become true. Under signal-and-continue (used by Java and Pthreads) the woken thread must re-check the condition, so always wait in a while loop.
## Liveness failures
- Deadlock: each waits for an event only another waiter can cause.
- Starvation: a thread waits without bound.
- Priority inversion: a high-priority task waits for a lock held by a low-priority one that keeps being preempted by a medium one. **Priority inheritance** temporarily raises the holder's priority.
## Which to choose
Atomic instructions are good for single variables with low contention, mutexes for general critical sections, semaphores for counting and ordering, and monitors or language features when you want the compiler to help.
## Exam focus
Check a proposed solution against all three requirements, and look for the interleaving that breaks it.
Q: Which requirement says no thread may be bypassed forever?
* Bounded waiting
- Mutual exclusion
- Progress
- Atomicity
= It limits how many times others may enter first.
Q: When is a spinlock a reasonable choice?
* When locks are held very briefly on a multiprocessor
- When the holder sleeps for seconds
- On one core without preemption
- When waiting for disk input
= Spinning then costs less than switching twice.
Q: A semaphore that makes thread B wait until A finishes starts at
* 0
- 1
- 2
- -1
= B blocks until A signals.
Q: Why wait on a condition variable inside a while loop?
* The condition may be false again when the thread resumes
- The loop creates the lock
- It prevents compilation errors
- Signals are never delivered otherwise
= Another thread may run between the signal and the wake-up.

@@ os-deep-classic-problems | Classic Synchronization Problems | -
## Bounded buffer
Producers add to a buffer of n slots and consumers remove. Use a mutex, a semaphore empty = n and a semaphore full = 0.
```c
/* producer */                     /* consumer */
wait(empty); wait(mutex);          wait(full);  wait(mutex);
add(item);                         item = remove();
signal(mutex); signal(full);       signal(mutex); signal(empty);
```
The order matters. If a producer takes the mutex first and then waits for a free slot while the buffer is full, nobody can ever empty it: deadlock.
## Readers and writers
Many readers may share data, but a writer needs it alone. In the first variation no reader waits unless a writer already holds it, so writers can starve. In the second, a waiting writer goes first, so readers can starve.
```c
/* reader */
wait(mutex); if (++readers == 1) wait(rw); signal(mutex);
read_data();
wait(mutex); if (--readers == 0) signal(rw); signal(mutex);
```
## Dining philosophers
Five philosophers share five chopsticks and need two to eat. If each picks up the left one first, all five can hold one and wait forever.
- Allow at most four at the table.
- Pick up both only when both are free, using a monitor.
- Make odd ones take left first and even ones right first.
- Number the chopsticks and always take the lower number first.
Freedom from deadlock does not by itself mean freedom from starvation.
## Inside real systems
Kernels use several tools: disabling interrupts for very short sections on one CPU, spinlocks on multiprocessors, sleeping mutexes for long sections, reader–writer locks and atomic integers. Linux also uses **read-copy-update**, where readers take no lock and writers publish a new copy, freeing the old one after all current readers are done.
POSIX gives pthread_mutex, semaphores and condition variables. Java gives synchronized methods, wait and notify, reentrant locks and semaphores.
## Other approaches
- Transactional memory: a block runs as a transaction that commits or retries.
- OpenMP critical: a directive marks a critical section.
- Functional languages: immutable data removes many races.
## Exam focus
Be able to write the bounded buffer from memory and explain why swapping two waits deadlocks it.
Q: In the bounded buffer, what does the semaphore full count?
* Slots that hold an item
- Free slots
- Waiting producers
- Mutex owners
= Consumers wait on it for something to take.
Q: In first readers–writers, who can starve?
* Writers
- Readers
- Nobody
- The mutex
= A steady stream of readers keeps the writer out.
Q: Why does ordering the chopsticks prevent deadlock?
* A circular wait becomes impossible
- It gives each two chopsticks at once
- It removes mutual exclusion
- It makes chopsticks shareable
= Everyone requests in increasing order, so no cycle forms.
Q: What is special about readers in read-copy-update?
* They proceed without taking a lock
- They modify data in place
- They block all writers forever
- They must disable all interrupts for seconds
= Writers work on a copy and switch a pointer.

@@ os-deep-deadlocks | Deadlock Theory and the Banker's Algorithm | - | deadlock
## Four necessary conditions
Deadlock is possible only when all four hold together.
- Mutual exclusion: some resource cannot be shared.
- Hold and wait: a thread holds one resource while asking for another.
- No preemption: resources are released only voluntarily.
- Circular wait: T1 waits for T2, T2 for T3 and so on back to T1.
## Resource allocation graph
Draw a request edge from thread to resource and an assignment edge from resource to thread. With one instance of each resource, a cycle means deadlock. With several instances, a cycle means only that deadlock is possible.
## Four responses
- Ignore it: most general-purpose systems leave it to programmers.
- Prevent it: make one of the four conditions impossible.
- Avoid it: grant a request only if the system stays safe.
- Detect and recover: let it happen, then break it.
The most practical prevention is a fixed **global order** for acquiring locks, which removes circular wait.
## Safe states
A state is **safe** if there is some order in which every thread can receive its maximum remaining need and finish. An unsafe state is not yet deadlocked, but the system can no longer guarantee avoiding it.
## Banker's algorithm
For each thread keep Max, Allocation and Need = Max − Allocation, plus the Available vector. There are three resource types with totals 10, 5 and 7.
| Thread | Allocation | Max | Need |
| T0 | 0 1 0 | 7 5 3 | 7 4 3 |
| T1 | 2 0 0 | 3 2 2 | 1 2 2 |
| T2 | 3 0 2 | 9 0 2 | 6 0 0 |
| T3 | 2 1 1 | 2 2 2 | 0 1 1 |
| T4 | 0 0 2 | 4 3 3 | 4 3 1 |
Available is 3 3 2. T1's need fits, so it finishes and returns its allocation, giving 5 3 2. Then T3 gives 7 4 3, T4 gives 7 4 5, T0 gives 7 5 5 and T2 gives 10 5 7. The sequence T1, T3, T4, T0, T2 shows the state is safe.
To handle a request, check that it does not exceed Need or Available, pretend to grant it, and run the safety test. Grant only if the result is safe.
## Detection and recovery
With single instances, search the **wait-for graph** for cycles. With multiple instances, use an algorithm like the safety test with current requests in place of Need. To recover, abort all deadlocked threads or one at a time, or preempt resources and roll a victim back, taking care that the same victim is not always chosen.
## Exam focus
Compute Need first, and show the safe sequence step by step.
Q: Which is not one of the four necessary conditions?
* Starvation
- Mutual exclusion
- Hold and wait
- Circular wait
= The fourth condition is no preemption.
Q: An unsafe state means
* Deadlock may happen but has not necessarily happened
- The system is deadlocked now
- A thread has crashed
- Memory is corrupt
= Unsafe only removes the guarantee.
Q: With several instances per resource type, a cycle in the graph
* Does not by itself prove deadlock
- Always proves deadlock
- Proves the state is safe
- Is impossible
= Another holder of the same type may release an instance.
Q: Max is 7 5 3 and Allocation is 0 1 0. What is Need?
* 7 4 3
- 7 6 3
- 0 1 0
- 7 5 3
= Need is Max minus Allocation.

@@ os-deep-main-memory | Main Memory Management | - | paging
## Addresses
A CPU generates a **logical** (virtual) address and the memory unit sees a **physical** address. The **memory management unit** translates between them while the program runs. Binding can happen at compile time, at load time or at execution time; modern systems use execution time, so a process can be placed anywhere.
## Protection with base and limit
The simplest scheme checks that an address is below the limit register, then adds the base register. Only the kernel may change these registers.
## Contiguous allocation and fragmentation
If each process needs one continuous block, free memory becomes a set of holes. **First fit** takes the first big enough hole, **best fit** the smallest that works and **worst fit** the largest.
- External fragmentation: enough total free memory, but not in one piece. Compaction can fix it if binding is at run time.
- Internal fragmentation: space wasted inside an allocated block.
## Paging
Paging removes external fragmentation by splitting physical memory into **frames** and logical memory into **pages** of the same size. A page table maps page numbers to frames. With page size 2ⁿ, the low n bits of an address are the offset and the rest is the page number.
Example: with 4 KB pages, logical address 20500 is page 5, offset 20. If page 5 is in frame 9, the physical address is 9 × 4096 + 20 = 36884.
## The TLB
A page table in memory doubles the cost of each access, so the hardware caches translations in the **translation lookaside buffer**. With 10 ns memory access, an 80% hit ratio gives 0.8 × 10 + 0.2 × 20 = 12 ns on average; 99% gives 10.1 ns.
## Page table bits
Each entry can hold a valid bit, read, write and execute permissions, a dirty bit and a reference bit. Read-only code pages can be **shared** between processes.
## Keeping page tables small
A 32-bit space with 4 KB pages has 2²⁰ entries; at 4 bytes each that is 4 MB per process.
- Hierarchical paging: page the page table itself, so unused regions need no table.
- Hashed page tables: hash the page number; useful for large sparse spaces.
- Inverted page table: one entry per frame for the whole system; small but slower to search.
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

@@ os-deep-virtual-memory | Virtual Memory and Paging Policies | - | paging
## The idea
A program does not need all of itself in memory at once. **Virtual memory** separates the logical space from physical memory, so programs can be larger than RAM, more of them fit and startup is faster.
## Demand paging
A page is loaded only when used. An entry marked invalid causes a **page fault**.
Fault → Check address → Find frame → Read from disk → Fix table → Restart
If the fault time is F, memory access M and fault probability p, the effective access time is (1 − p) × M + p × F. With M = 200 ns and F = 8 ms, just one fault in 1000 accesses gives about 8.2 µs, roughly 40 times slower.
## Copy on write
After fork, parent and child share pages marked read-only. A page is copied only when one of them writes to it, which makes process creation cheap.
## Page replacement
When no frame is free, choose a victim. A **dirty** page must be written out first. Compare policies on the reference string 7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1 with three frames.
| Policy | Victim | Faults |
| FIFO | Oldest loaded | 15 |
| Optimal | Used farthest in the future | 9 |
| LRU | Not used for the longest time | 12 |
Optimal needs the future, so it serves only as a yardstick. FIFO can fault **more** with more frames, known as Belady's anomaly; LRU and optimal cannot.
True LRU is expensive, so systems approximate it. The **second chance** or clock algorithm skips a page whose reference bit is set, clearing the bit, and replaces the first page with bit 0. An enhanced version also prefers clean pages.
## Sharing out frames
Allocation may be equal or proportional to size. **Global** replacement takes a frame from any process; **local** takes one of the faulting process's own.
## Thrashing
If processes have fewer frames than they actively use, they fault constantly and the CPU sits idle. Adding more processes then makes it worse. The **working set** is the set of pages used in the last Δ references; the sum of working sets should fit in memory. Watching the page fault frequency is a simpler control.
## Kernel memory and other choices
Kernels often need physically contiguous memory. The **buddy system** splits power-of-two blocks and joins free neighbours. **Slab allocation** keeps caches of ready-made objects. Page size, prepaging, TLB reach and even the order in which a program walks an array all change the fault rate. Compressing pages in memory can be faster than swapping them out.
## Exam focus
Trace each replacement policy by hand and count the first loads as faults.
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
