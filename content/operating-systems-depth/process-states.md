## Program, process and thread
A **program** is a passive file on disk. A **process** is that program being executed, with its own memory and CPU state. Running the same program twice gives two processes with the same code but separate data. A **thread** is one line of execution inside a process.
## Memory layout of a process
| Section | Holds | Size |
| Text | Machine code | Fixed |
| Data | Initialised global variables | Fixed |
| BSS | Uninitialised globals | Fixed |
| Heap | malloc or new | Grows and shrinks |
| Stack | Parameters, local variables, return addresses | Grows and shrinks |
The heap and the stack grow towards each other. Too deep recursion causes a stack overflow; forgetting to free memory causes the heap to keep growing (a memory leak).
## The five states
- New: the process is being created.
- Ready: it has everything except a CPU.
- Running: its instructions are executing. One core runs one thread at a time.
- Waiting (blocked): it needs an event, such as the end of I/O or a signal.
- Terminated: it has finished.
| From | To | Cause |
| New | Ready | The OS admits it |
| Ready | Running | The scheduler dispatches it |
| Running | Ready | Timer interrupt or a more urgent process |
| Running | Waiting | It asks for I/O or waits for an event |
| Waiting | Ready | The event happens |
| Running | Terminated | It exits or is killed |
There is **no** direct move from waiting to running and none from ready to waiting. This is a very common exam question.
## The process control block
| Field | Why it is needed |
| Process state | To know which queue it belongs to |
| Program counter | To continue from the right instruction |
| CPU registers | To restore the computation |
| Scheduling information | Priority and queue pointers |
| Memory information | Page tables or base and limit |
| Accounting | CPU time used |
| I/O status | Open files and devices |
## Context switch
Save registers of A → Update PCB of A → Pick B → Load PCB of B → Run B
It happens on a timer interrupt, a blocking system call or when a higher-priority process wakes. Its direct cost is saving and loading registers. The larger hidden cost is that the caches and the TLB are full of the old process's data.
## Schedulers and queues
The **long-term** scheduler (in batch systems) decides which jobs enter memory. The **short-term** scheduler picks the next ready thread and runs very often, so it must be fast. The **medium-term** scheduler swaps processes out and back in to ease memory pressure. A good mix needs both **CPU-bound** and **I/O-bound** processes, so that neither the CPU nor the devices sit idle.
## Creating processes with fork
```c
int x = 5;
pid_t pid = fork();
if (pid == 0) { x += 10; printf("child %d\n", x); }
else { wait(NULL); printf("parent %d\n", x); }
```
This prints child 15 and then parent 5. The child has its own copy of x, so changing it does not affect the parent. The wait() call makes the parent print second.
## Threads compared with processes
| Point | Process | Thread |
| Memory | Separate | Shared within the process |
| Creation | Slower | Faster |
| Switching | Costlier | Cheaper |
| Communication | Needs IPC | Shared variables |
| A crash | Usually stays inside | Can end the whole process |
Each thread keeps its own program counter, registers and stack. Code, global data, heap and open files are shared.
## Exam questions to practise
- Draw the state diagram and label every arrow.
- How many processes exist after two fork() calls in a row? (Answer: 4.)
- Why is a context switch between threads of one process cheaper? (The address space stays the same, so page tables need not change.)
