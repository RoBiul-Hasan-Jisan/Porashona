# In depth: foundations, processes and CPU

@@ os-deep-overview | Operating System Foundations in Depth | -
## What the operating system is
An operating system is the software that manages the hardware on behalf of every other program. No single definition fits all systems, so it helps to look at it from two sides. To the user it is what makes the computer convenient. To the machine it is a **resource allocator** that decides who gets the CPU, memory and devices, and a **control program** that stops programs from misusing them.
The part that is always resident and runs with full privilege is the **kernel**. Around it are system programs (shells, daemons, utilities) and then application programs.
## How the hardware drives the OS
A modern OS is **interrupt driven**: when nothing is asking for attention, the kernel is not running. Three kinds of event bring the CPU into it.
| Event | Caused by | Example | Timing |
| Interrupt | A device | Disk finished a read | Asynchronous |
| Trap (system call) | The running program, on purpose | Asking to open a file | Synchronous |
| Exception (fault) | The running program, by accident | Divide by zero, page fault | Synchronous |
On an interrupt the CPU saves where it was, looks up the handler in the **interrupt vector**, runs it in kernel mode, then returns.
## Two tools for protection
- **Dual-mode operation:** a hardware mode bit separates user mode from kernel mode. Privileged instructions such as halting the CPU or changing page tables fault if tried in user mode.
- **Timer:** the kernel sets a countdown before running a program. When it expires an interrupt returns control, so an infinite loop cannot take over the machine.
## Storage hierarchy
Storage is arranged by speed, cost and size. Each level caches the one below it.
Registers → Cache → Main memory → SSD → Hard disk
Caching works because programs show **temporal locality** (recently used data is used again) and **spatial locality** (nearby data is used soon). On multiprocessors the hardware must also keep caches **coherent**, so that all CPUs see the latest value.
## Moving data: DMA
If the CPU copied every byte from a device itself, a fast disk would keep it busy with interrupts. With **direct memory access** the driver sets up the transfer, the controller moves a whole block to memory, and raises one interrupt at the end.
## Kinds of systems
- Multiprogramming: several jobs sit in memory, so the CPU always has something to do while one waits for I/O.
- Time sharing: the CPU switches so often that each user gets a quick response.
- Multiprocessor: several CPUs or cores share memory. Symmetric (SMP) means every core runs the kernel and user code.
- NUMA: each CPU has local memory that is faster for it than another CPU's memory.
- Clustered: separate machines working together, usually for availability or computing power.
- Real time: correct results must also arrive before a deadline.
## Exam focus
Be ready to explain the difference between an interrupt and a trap, why a timer and two modes are both needed, and why multiprogramming raises CPU utilisation.
Q: Which event is asynchronous with respect to the running program?
* A device interrupt
- A system call
- A divide-by-zero fault
- A page fault
= A device finishes on its own schedule, not because of the current instruction.
Q: What does the timer protect against?
* A program that never gives the CPU back
- A program reading another's memory
- Loss of data on power failure
- A slow disk
= The timer interrupt guarantees the kernel regains control.
Q: What is the main benefit of DMA?
* The CPU is not involved in moving each byte
- Files become smaller
- Memory becomes persistent
- Programs run in kernel mode
= The controller transfers the block and interrupts once.
Q: Which statement about symmetric multiprocessing is correct?
* Every processor can run both kernel and user code
- One processor hands all work to the others
- Processors do not share memory
- Only one processor may handle interrupts by design
= In SMP the processors are peers.

@@ os-deep-structures | Services, System Calls and Kernel Design | -
## What the OS offers
Some services help the user: a command line or graphical interface, loading and running programs, I/O, file manipulation, communication between processes and error detection. Others keep the system itself efficient: resource allocation, accounting, protection and security.
## System calls
A system call is the programming interface to the kernel. Programs usually call a library **API** such as POSIX or the Windows API, and the library makes the real call. This keeps programs portable and hides details such as call numbers.
printf() → C library → write() → system call → kernel
Parameters reach the kernel in registers, in a block of memory whose address is in a register, or on the stack. The kernel must check every pointer and value, because user code cannot be trusted.
| Group | Typical calls |
| Process control | fork, exec, exit, wait |
| File management | open, read, write, close |
| Device management | ioctl, read, write |
| Information | getpid, time |
| Communication | pipe, socket, shmget |
| Protection | chmod, chown, umask |
## Policy and mechanism
A **mechanism** says how something is done; a **policy** says what is chosen. The timer is a mechanism; how long each process may run is a policy. Keeping them apart lets the policy change without rewriting the mechanism.
## Kernel structures
| Design | Idea | Strength | Weakness |
| Monolithic | Everything in one address space | Very fast | One bug can crash all |
| Layered | Each layer uses only the one below | Easier to reason about | Hard to define layers, slower |
| Microkernel | Only scheduling, memory and IPC in the kernel | Reliable, portable | Message passing costs time |
| Loadable modules | Core kernel loads parts on demand | Flexible without recompiling | Modules still run with full privilege |
| Hybrid | A mix of the above | Practical | Less clean in theory |
Linux is monolithic with loadable modules. Windows and macOS are usually described as hybrid. seL4 and QNX are microkernels.
## From source to running program
Source → Compiler → Object file → Linker → Executable → Loader
The **linker** joins object files and libraries into one executable. The **loader** places it in memory and fixes addresses. With **dynamic linking** a library is loaded when first needed and one copy of its code can be shared by many processes. Executables are tied to an OS because file formats (ELF on Linux, PE on Windows), system calls and calling conventions differ.
## Booting
Power on → Firmware (BIOS or UEFI) → Boot loader → Kernel → First process
The firmware tests the hardware and finds a boot loader, which loads the kernel. The kernel initialises drivers and memory, then starts the first user process, such as systemd.
## Exam focus
Compare monolithic and microkernel designs, explain why an API is preferred to raw system calls, and give one example of policy against mechanism.
Q: Why do microkernels tend to be slower for some work?
* Services talk through messages that cross protection boundaries
- They cannot use interrupts
- They have no scheduler
- All code is interpreted
= Each request may need several mode switches and copies.
Q: Which is a mechanism rather than a policy?
* A timer that can interrupt a process
- Giving interactive jobs priority
- Allowing 10 ms per time slice
- Preferring small jobs
= The timer is how control is taken; the rest are choices.
Q: What does the loader do?
* Places an executable into memory so it can run
- Translates source code to assembly
- Schedules processes
- Formats the disk
= Linking builds the file; loading brings it to memory.
Q: How are parameters safely passed when there are many of them?
* In a memory block whose address is given in a register
- By writing them into kernel memory directly
- Through the timer
- They cannot be passed
= The kernel copies and checks the block.

@@ os-deep-processes | Processes and Communication Between Them | -
## Anatomy of a process
A process is a program in execution. Its memory has a **text** section (code), **data** (initialised globals), **BSS** (globals that start as zero), a **heap** that grows with dynamic allocation and a **stack** holding function frames.
New → Ready → Running → Terminated
A running process can also go to **waiting** when it needs an event, and returns to ready when the event happens. An interrupt moves it from running straight back to ready.
## Keeping track
The kernel stores a **process control block** for each process: state, program counter, registers, scheduling data, memory maps, accounting and open files. Ready processes wait in the ready queue; blocked ones wait in the queue of the device or event.
A **context switch** saves one PCB and loads another. It is pure overhead: no user work happens, and caches and the TLB lose their usefulness for a while.
## Creating and ending processes
In UNIX, fork() makes a child that is a copy of the parent, exec() replaces its program, and wait() lets the parent collect the exit status. fork() returns 0 in the child and the child's process ID in the parent.
```c
pid_t pid = fork();
if (pid == 0) execlp("ls", "ls", NULL);   /* child */
else if (pid > 0) wait(NULL);             /* parent */
else perror("fork");
```
- **Zombie:** a finished child whose parent has not yet called wait. Only its table entry remains.
- **Orphan:** a child whose parent ended first. It is adopted by a system process that reaps it.
## Interprocess communication
Cooperating processes share information, speed up work or keep parts of a system separate. There are two basic models.
| Model | How | Speed | Difficulty |
| Shared memory | Both map the same region | Fast after setup | You must synchronise |
| Message passing | send and receive through the kernel | Copies and system calls | Simpler, works across machines |
Message passing can be **direct** (name the receiver) or **indirect** (through a mailbox or port). A send or receive can block or not block. When both block, the two meet in a **rendezvous**.
## Producer and consumer
With a shared circular buffer of size N, the producer waits while (in + 1) % N equals out, and the consumer waits while in equals out. This simple version holds only N − 1 items.
## Client and server tools
A **socket** is an endpoint named by an IP address and port. A **pipe** carries bytes one way; an ordinary pipe links related processes, while a named pipe (FIFO) exists in the file system. A **remote procedure call** makes a network request look like a function call: stubs pack (marshal) the arguments, send them and unpack the reply.
## Exam focus
Trace fork() programs: n consecutive fork() calls with no other branching give 2ⁿ processes. Draw the state diagram and say what causes each arrow.
Q: A program calls fork() three times in a row. How many processes exist in total?
* 8
- 3
- 4
- 6
= Each fork doubles the number: 2 × 2 × 2.
Q: What is a zombie process?
* A terminated child not yet collected by wait
- A process that uses all the CPU
- A child whose parent has ended
- A process waiting for disk
= Its exit status is kept until the parent reads it.
Q: Which IPC model needs the programmer to handle synchronization of data access?
* Shared memory
- Message passing
- Blocking send
- Remote procedure call
= The kernel does not mediate reads and writes of shared memory.
Q: What is true of a context switch?
* It is overhead during which no user work is done
- It changes the program's code
- It happens only when a process ends
- It needs no register saving
= The time is spent saving and restoring state.

@@ os-deep-threads | Threads and Multicore Programming | -
## Why threads
A thread is one path of execution inside a process. It has its own program counter, registers and stack, and shares the code, data and open files with the other threads of that process. Threads give responsiveness, cheap sharing, lower cost than processes and use of several cores.
## Concurrency is not parallelism
**Concurrency** means several tasks make progress over the same period, possibly by taking turns. **Parallelism** means they run at the same instant on different cores. **Data parallelism** splits the data; **task parallelism** splits the jobs.
## Amdahl's law
If a fraction S of a program must run serially, the speedup on N cores is at most 1 / (S + (1 − S) / N). With S = 0.25 and N = 4 the speedup is 1 / (0.25 + 0.1875) = 2.29. However many cores you add, it can never pass 1 / S = 4.
## Threading models
| Model | Mapping | Result |
| Many-to-one | Many user threads on one kernel thread | One blocking call stops all; no parallelism |
| One-to-one | Each user thread is a kernel thread | Parallel; creating threads costs more |
| Many-to-many | Many user threads over a smaller or equal set of kernel threads | Flexible but complex |
Linux and Windows use one-to-one.
## Libraries and implicit threading
POSIX Pthreads, Windows threads and Java threads are the common libraries. Because managing many threads by hand is error prone, **implicit threading** lets the runtime do it: thread pools reuse a fixed set of workers, fork-join splits work and waits for it, and OpenMP or similar tools parallelise marked loops.
```c
void *work(void *arg) { printf("hello from thread\n"); return NULL; }
int main(void) {
    pthread_t t;
    pthread_create(&t, NULL, work, NULL);
    pthread_join(t, NULL);
}
```
## Difficult questions
- fork in a multithreaded process: on POSIX only the calling thread is copied to the child.
- Signals: they must be delivered to one thread, some threads or all, depending on the signal.
- Cancellation: asynchronous cancellation stops a thread at once and may leave data broken; deferred cancellation lets it stop at safe points.
- Thread-local storage: data that looks global but has one copy per thread.
## Exam focus
Know what threads share and what they do not, apply Amdahl's law, and compare the three models.
Q: Which item does each thread have for itself?
* A stack
- The heap
- Global variables
- Open files
= Every thread needs its own call frames.
Q: With half the program serial, what is the limit of speedup?
* 2
- 4
- 8
- There is no limit
= The limit is 1 / S = 1 / 0.5.
Q: Why is many-to-one weak on multicore machines?
* Only one of the process's threads can be in the kernel and running at a time
- It cannot create threads
- It needs special hardware
- It forbids shared memory
= The kernel sees a single thread.
Q: What does a thread pool avoid?
* The cost of creating a new thread for every request
- The need for any synchronization
- All context switches
- The use of memory
= Workers are created once and reused.

@@ os-deep-scheduling | CPU Scheduling Theory and Worked Problems | - | scheduling
## The idea
A process alternates between **CPU bursts** and **I/O waits**. When the CPU becomes free, the short-term scheduler picks a ready process and the **dispatcher** performs the switch; the time it takes is dispatch latency. Scheduling is **preemptive** if the CPU can be taken away, and non-preemptive if a process keeps it until it blocks or ends.
## What to measure
| Measure | Meaning | Goal |
| CPU utilisation | Share of time the CPU works | High |
| Throughput | Processes finished per unit time | High |
| Turnaround time | Completion minus arrival | Low |
| Waiting time | Time spent in the ready queue | Low |
| Response time | First run minus arrival | Low |
## Worked example
Three processes arrive at time 0 in the order P1, P2, P3 with bursts of 24, 3 and 3.
| Method | Order | Average waiting time |
| FCFS | P1, P2, P3 | (0 + 24 + 27) / 3 = 17 |
| SJF | P2, P3, P1 | (0 + 3 + 6) / 3 = 3 |
| Round robin, quantum 4 | P1, P2, P3, then P1 | (6 + 4 + 7) / 3 = 5.67 |
FCFS suffers the **convoy effect**: short jobs queue behind one long job.
## The main algorithms
- FCFS: simple and non-preemptive.
- SJF: gives the minimum average waiting time when all jobs are available together, but the next burst must be guessed.
- SRTF: preemptive SJF; a newly arrived shorter job takes the CPU.
- Round robin: each gets a time quantum in turn. Too large a quantum behaves like FCFS; too small wastes time switching.
- Priority: highest priority first. Low priorities can starve, which **aging** fixes by raising priority over time.
- Multilevel queue: fixed classes, each with its own queue.
- Multilevel feedback queue: processes move between queues according to behaviour.
The next burst is often estimated by exponential averaging: τ(next) = α × last burst + (1 − α) × τ(last).
## Multiple processors
Cores may share one ready queue or have their own. Separate queues need **load balancing** by pushing or pulling work. **Processor affinity** keeps a process on the same core to reuse its warm cache. On hardware multithreaded cores, one thread runs while another stalls on memory.
## Real-time scheduling
Hard real time means a missed deadline is a failure. For a periodic task with execution time t and period p, utilisation is t / p.
- Rate monotonic: fixed priority, shorter period first. All deadlines are guaranteed if total utilisation is at most n(2^(1/n) − 1), about 69% for many tasks.
- Earliest deadline first: dynamic priority. On one CPU it can meet all deadlines up to 100% utilisation.
## Choosing an algorithm
Deterministic modelling runs one fixed workload, as above. Queueing theory uses averages; **Little's law** says n = λ × W, the number waiting equals arrival rate times waiting time. Simulation and real implementation give better answers at higher cost.
## Exam focus
Draw Gantt charts carefully, and compute waiting time as turnaround minus burst.
Q: Which algorithm can starve low-priority processes?
* Priority scheduling without aging
- FCFS
- Round robin
- FCFS with a timer
= Higher priority work may keep arriving.
Q: What happens to round robin when the quantum is very large?
* It behaves like FCFS
- It behaves like SJF
- It stops preempting and starves all
- It becomes rate monotonic
= Every burst ends before the quantum does.
Q: If 7 processes arrive per second and each waits 2 seconds, how many are waiting on average?
* 14
- 3.5
- 9
- 5
= Little's law: 7 × 2.
Q: A periodic task needs 20 ms every 50 ms. What is its CPU utilisation?
* 40%
- 20%
- 50%
- 250%
= Utilisation is 20 / 50.
