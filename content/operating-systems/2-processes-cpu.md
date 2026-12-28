# Processes and CPU

@@ process-states | Processes and Process States | cpu-api
## মূল ধারণা
চলমান program-কে process বলে। CPU না পেলে ready, I/O-র জন্য অপেক্ষা করলে waiting অবস্থায় থাকে।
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
## Three UNIX calls
- `fork()` creates a child that is almost a copy of the caller.
- `exec()` replaces the current program with another one in the same process.
- `wait()` pauses the parent until a child finishes.
## Why split fork and exec
Between the two, a shell can change the child's open files. That is how redirection and pipes work without changing the program being run.
## Creating processes with fork
```c
int x = 5;
pid_t pid = fork();
if (pid == 0) { x += 10; printf("child %d\n", x); }
else { wait(NULL); printf("parent %d\n", x); }
```
This prints child 15 and then parent 5. The child has its own copy of x, so changing it does not affect the parent. The wait() call makes the parent print second.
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
## Exam focus
- Draw the state diagram and label every arrow.
- How many processes exist after two fork() calls in a row? (Answer: 4.)
- Why is a context switch between threads of one process cheaper? (The address space stays the same, so page tables need not change.)
Q: What does fork() return in the child?
* 0
- The parent's ID
- -1 on success
- The child's own ID
= The parent gets the child's ID; the child gets 0.
Q: What happens after a successful exec()?
* The old program is gone and the new one runs in the same process
- A second process is created
- The parent waits automatically
- The call returns 1
= exec transforms the process, so it does not return on success.
Q: Which call lets a parent pause until its child ends?
* wait()
- fork()
- exec()
- open()
= wait() also collects the child's exit status.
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

@@ os-ipc | Interprocess Communication | -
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

@@ os-threads | Threads and Multicore Programming | threads-api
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
## Threads compared with processes
| Point | Process | Thread |
| Memory | Separate | Shared within the process |
| Creation | Slower | Faster |
| Switching | Costlier | Cheaper |
| Communication | Needs IPC | Shared variables |
| A crash | Usually stays inside | Can end the whole process |
Each thread keeps its own program counter, registers and stack. Code, global data, heap and open files are shared.
## POSIX threads
```c
#include <pthread.h>
#include <stdio.h>

static int counter = 0;
static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;

static void *work(void *arg) {
    (void)arg;
    for (int i = 0; i < 100000; i++) {
        pthread_mutex_lock(&lock);
        counter++;
        pthread_mutex_unlock(&lock);
    }
    return NULL;
}

int main(void) {
    pthread_t a, b;
    if (pthread_create(&a, NULL, work, NULL) != 0) return 1;
    if (pthread_create(&b, NULL, work, NULL) != 0) return 1;
    pthread_join(a, NULL);
    pthread_join(b, NULL);
    printf("%d\n", counter);   /* 200000 */
    return 0;
}
```
Compile with `gcc file.c -pthread`.
## Guidelines
Keep critical sections short, initialise locks, check return codes, and never return a pointer to a thread's stack variable.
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
Q: Which call waits for a thread to finish?
* pthread_join
- pthread_create
- pthread_mutex_lock
- fork
= It can also receive the return value.
Q: Why not return a pointer to a local variable from a thread?
* Its stack memory is released when the thread ends
- It is too fast
- The compiler deletes the thread
- Locals are read-only
= The pointer would dangle.
Q: The mutex in the example ensures
* Only one thread updates counter at a time
- Threads run in creation order
- The program uses one CPU
- counter is saved to disk
= That is mutual exclusion.

@@ cpu-scheduling | CPU Scheduling | - | scheduling
## মূল ধারণা
Ready queue-তে থাকা কোন process আগে CPU পাবে তা scheduler ঠিক করে।
## Why schedule
A process runs a short **CPU burst**, then waits for I/O, then runs again. Most bursts are short and a few are long. If the CPU stayed with a waiting process, it would be wasted, so the scheduler gives it to another.
## Preemptive and non-preemptive
In **non-preemptive** scheduling the running process keeps the CPU until it blocks or ends. In **preemptive** scheduling the OS can take it away. Preemption gives better response but needs care: a process may be interrupted while it is halfway through updating shared data.
## The formulas
- Turnaround time = completion time − arrival time.
- Waiting time = turnaround time − burst time.
- Response time = first time on CPU − arrival time.
## What to measure
| Measure | Meaning | Goal |
| CPU utilisation | Share of time the CPU works | High |
| Throughput | Processes finished per unit time | High |
| Turnaround time | Completion minus arrival | Low |
| Waiting time | Time spent in the ready queue | Low |
| Response time | First run minus arrival | Low |
## Solved problem with arrivals
| Process | Arrival | Burst |
| P1 | 0 | 8 |
| P2 | 1 | 4 |
| P3 | 2 | 9 |
| P4 | 3 | 5 |
**FCFS.** Order of execution: P1 (0–8), P2 (8–12), P3 (12–21), P4 (21–26). Waiting times are 0, 7, 10 and 18, so the average is 35 / 4 = **8.75**.
**Non-preemptive SJF.** At time 0 only P1 exists, so it runs to 8. Then the shortest is P2 (8–12), then P4 (12–17), then P3 (17–26). Waiting times are 0, 7, 15 and 9, average **7.75**.
**SRTF (preemptive SJF).** P1 runs 0–1. P2 arrives needing 4, less than P1's remaining 7, so P2 runs 1–5. Then P4 runs 5–10, P1 runs 10–17 and P3 runs 17–26. Waiting times are 9, 0, 15 and 2, average **6.5**.
**Round robin, quantum 4.** A process that arrives during a slice joins the queue before the one that was just preempted. The order is P1 (0–4), P2 (4–8), P3 (8–12), P4 (12–16), P1 (16–20), P3 (20–24), P4 (24–25), P3 (25–26). Waiting times are 12, 3, 15 and 17, average **11.75**.
| Method | Average waiting time |
| FCFS | 8.75 |
| SJF | 7.75 |
| SRTF | 6.5 |
| Round robin (q = 4) | 11.75 |
Round robin waits longer here, but every process gets its first turn quickly, which matters for interactive work.
## Predicting the next burst
SJF needs the future. Systems estimate it: τ(next) = α × t + (1 − α) × τ, where t is the last real burst. With α = 0.5, τ = 10 and bursts 6 then 4, the predictions are 8 and then 6. A large α follows recent behaviour; a small α trusts history.
## Priority and starvation
A number gives each process a priority. A steady stream of important work can leave a low one waiting for ever (**starvation**). **Aging** raises its priority the longer it waits.
## The main algorithms
- FCFS: simple and non-preemptive.
- SJF: gives the minimum average waiting time when all jobs are available together, but the next burst must be guessed.
- SRTF: preemptive SJF; a newly arrived shorter job takes the CPU.
- Round robin: each gets a time quantum in turn. Too large a quantum behaves like FCFS; too small wastes time switching.
- Priority: highest priority first. Low priorities can starve, which **aging** fixes by raising priority over time.
- Multilevel queue: fixed classes, each with its own queue.
- Multilevel feedback queue: processes move between queues according to behaviour.
The next burst is often estimated by exponential averaging: τ(next) = α × last burst + (1 − α) × τ(last).
## Real-time scheduling
Hard real time means a missed deadline is a failure. For a periodic task with execution time t and period p, utilisation is t / p.
- Rate monotonic: fixed priority, shorter period first. All deadlines are guaranteed if total utilisation is at most n(2^(1/n) − 1), about 69% for many tasks.
- Earliest deadline first: dynamic priority. On one CPU it can meet all deadlines up to 100% utilisation.
## Choosing an algorithm
Deterministic modelling runs one fixed workload, as above. Queueing theory uses averages; **Little's law** says n = λ × W, the number waiting equals arrival rate times waiting time. Simulation and real implementation give better answers at higher cost.
## Exam focus
- Why can SJF not be implemented exactly?
- What happens to round robin if the quantum is very small? (Time goes into switching.)
- Repeat the solved problem with quantum 2 and compare.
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

@@ os-advanced-scheduling | Feedback Queues, Fair Share and Multicore | cpu-sched-mlfq,cpu-sched-lottery,cpu-sched-multi | scheduling
## Goal
Get short response times for interactive work and good turnaround, without knowing job lengths in advance.
## Rules
- A higher-priority queue runs first; jobs in the same queue use round robin.
- A new job starts in the highest queue.
- A job that uses up its time allowance at a level moves down.
- After a fixed period, all jobs move back to the top (priority boost).
## Why those rules
Short and interactive jobs finish or block before using their allowance, so they stay high. Long jobs sink. The boost prevents **starvation** and lets a job that has become interactive recover. Counting total time used at a level, not per burst, stops a program from gaming the scheduler by giving up the CPU just before its slice ends.
## Tickets
In lottery scheduling each job holds tickets. The scheduler draws a random ticket and runs its owner, so a job with 75 of 100 tickets gets about 75% of the CPU over time.
## Stride scheduling
A deterministic version. Each job has a stride inversely proportional to its tickets. Run the job with the lowest **pass** value, then add its stride to the pass.
## Linux CFS
The Completely Fair Scheduler tracks each process's **virtual runtime** and runs the one with the smallest. Nice values change how fast virtual runtime grows, and a red-black tree finds the minimum efficiently.
## Limits
Lottery is only fair over long runs, and choosing ticket numbers is hard.
## New problems
Each CPU has its own cache. **Cache coherence** hardware keeps copies consistent, but shared data still needs locks. A process runs faster on a CPU that already holds its data: **cache affinity**.
## Two designs
| Design | Idea | Trade-off |
| Single queue (SQMS) | All CPUs share one ready queue | Simple and balanced, but lock contention and weak affinity |
| Multiple queues (MQMS) | One queue per CPU | Scales and keeps affinity, but load can become uneven |
## Load balancing
With multiple queues the OS migrates jobs from busy CPUs to idle ones. In **work stealing**, an underloaded queue occasionally takes work from another. Checking too often costs overhead; too rarely leaves CPUs idle.
Q: Where does a new job start in MLFQ?
* In the highest priority queue
- In the lowest queue
- In a random queue
- Outside all queues
= MLFQ first assumes a job may be short.
Q: What does the periodic priority boost prevent?
* Starvation of long jobs
- Memory leaks
- Disk failure
- Deadlock between files
= Without it, many short jobs could keep long ones waiting forever.
Q: Why track total CPU time used at a level?
* To stop jobs gaming the scheduler
- To save disk space
- To compute file sizes
- To remove the need for a timer
= Yielding just before the slice ends would otherwise keep priority.
Q: A job holds 25 of 100 tickets. What share should it get over time?
* 25%
- 75%
- 100%
- 4%
= Share is proportional to tickets.
Q: Which process does CFS run next?
* The one with the lowest virtual runtime
- The one with the most memory
- The newest file
- The highest process ID
= This keeps runtimes balanced.
Q: What is stride scheduling's advantage over lottery?
* It is deterministic
- It needs no bookkeeping
- It ignores priorities
- It never switches
= Proportions are exact each cycle, not only on average.
Q: What is cache affinity?
* Preferring the CPU that already caches a process's data
- Sharing one cache between all disks
- Turning caches off
- Locking a file
= Reusing warm caches is faster.
Q: A weakness of a single shared queue is
* Lock contention as CPUs increase
- It cannot hold two jobs
- Jobs never finish
- It needs one disk per CPU
= All CPUs compete for the same lock.

