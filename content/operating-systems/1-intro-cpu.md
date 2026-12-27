# Introduction and CPU virtualization

@@ os-introduction | What an Operating System Does | intro
## Three jobs
An operating system sits between programs and hardware. It makes the machine easy to use and shares it fairly and safely.
- **Virtualization:** each program seems to have its own CPU and memory.
- **Concurrency:** many things happen at once without corrupting each other.
- **Persistence:** data survives power loss, on disks and SSDs.
## How programs ask for service
Programs cannot touch hardware directly. They make a **system call**, which switches the CPU into a protected mode where the OS does the work and then returns.
## Design goals
- A simple abstraction that is still fast.
- Protection: one faulty program must not damage others or the OS.
- Reliability, energy efficiency and security.
Q: Which is one of the three central themes of an operating system?
* Persistence
- Compilation
- Rendering
- Indexing
= Virtualization, concurrency and persistence are the three themes.
Q: How does a user program request an OS service?
* With a system call
- By writing to the kernel's memory
- By disabling interrupts
- By restarting the CPU
= A system call enters the kernel in a controlled way.
Q: Why does the OS protect processes from each other?
* So one faulty program cannot damage the rest
- So programs run without memory
- So files are never written
- So only one program can exist
= Isolation keeps a failure contained.

@@ os-processes | The Process | cpu-intro
## Program vs process
A program is instructions stored on disk. A **process** is that program while it runs, together with its state.
## What makes up a process
- Its address space: code, data, heap and stack.
- CPU registers, including the program counter and stack pointer.
- Open files and other I/O information.
## Process states
| State | Meaning |
| Running | Instructions are executing on a CPU |
| Ready | Could run, waiting for a CPU |
| Blocked | Waiting for an event such as disk I/O |
A running process becomes ready when it is preempted, and blocked when it starts an I/O. When the I/O finishes it becomes ready, not running.
## Process control block
The OS keeps one record per process (the PCB) holding its state, saved registers, memory information and process ID. The collection of these is the process list.
Q: A process issues a disk read. Which state does it enter?
* Blocked
- Ready
- Running
- Terminated
= It cannot continue until the read completes.
Q: Where are saved registers kept while a process is not running?
* In its process control block
- In the program file
- In the TLB
- In the boot sector
= The PCB holds everything needed to resume it.
Q: What happens when a blocked process's I/O finishes?
* It becomes ready
- It runs immediately without exception
- It is deleted
- It stays blocked
= The scheduler decides when a ready process runs.

@@ os-process-api | Process API: fork, exec and wait | cpu-api
## Three UNIX calls
- `fork()` creates a child that is almost a copy of the caller.
- `exec()` replaces the current program with another one in the same process.
- `wait()` pauses the parent until a child finishes.
## Example
```c
#include <stdio.h>
#include <stdlib.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    pid_t pid = fork();
    if (pid < 0) exit(1);
    if (pid == 0) {                 /* child */
        execlp("echo", "echo", "hello from child", (char *)NULL);
        exit(1);                    /* reached only if exec fails */
    }
    wait(NULL);                     /* parent waits */
    printf("child finished\n");
    return 0;
}
```
`fork()` returns twice: 0 in the child and the child's ID in the parent.
## Why split fork and exec
Between the two, a shell can change the child's open files. That is how redirection and pipes work without changing the program being run.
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

@@ os-direct-execution | Limited Direct Execution | cpu-mechanisms
## The idea
Run the program directly on the CPU so it is fast, but limit what it can do so the OS stays in control.
## User mode and kernel mode
In **user mode** privileged instructions are forbidden. A **trap** enters **kernel mode** and jumps to a handler listed in the trap table, which the OS sets up at boot. A return-from-trap goes back to user mode.
## Getting the CPU back
- **Cooperative:** wait until the program makes a system call or faults. An endless loop would never give the CPU back.
- **Preemptive:** a hardware **timer interrupt** fires every few milliseconds and hands control to the OS.
## Context switch
To change processes the OS saves the current one's registers and restores the next one's. It costs direct work and also leaves caches cold.
Q: What lets the OS regain control from an endless loop?
* A timer interrupt
- The compiler
- A file system
- The loop itself
= The timer forces a trap into the kernel.
Q: Who sets up the trap table?
* The OS, at boot time, in kernel mode
- Each user program
- The disk controller on every call
- The shell
= Programs must not choose where kernel entry goes.
Q: What is saved and restored in a context switch?
* Register state of the processes
- The whole hard disk
- Only the file names
- The source code
= Registers, program counter and stack pointer define where a process was.

@@ os-scheduling | CPU Scheduling Basics | cpu-sched | scheduling
## Metrics
- **Turnaround time** = completion time − arrival time.
- **Response time** = first run time − arrival time.
## Policies
| Policy | Rule | Weakness |
| FIFO | Run in arrival order | Short jobs wait behind long ones (convoy effect) |
| SJF | Shortest job first | A late short job still waits |
| STCF | Preempt for the shortest remaining time | Needs job lengths |
| Round robin | Each job gets a time slice in turn | Poor turnaround |
## Worked example
Jobs A, B, C arrive together and need 100, 10 and 10 units.
- FIFO order A, B, C finishes at 100, 110, 120. Average turnaround is 110.
- SJF order B, C, A finishes at 10, 20, 120. Average turnaround is 50.
## Trade-off
A small time slice improves response time but spends more time switching. An I/O-bound job should be overlapped: run another job while it waits.
Q: Jobs of 100, 10 and 10 arrive together. Average turnaround under SJF?
* 50
- 110
- 40
- 120
= Completions are 10, 20 and 120; their average is 50.
Q: Which policy is designed for low response time?
* Round robin
- FIFO
- SJF
- STCF without slices
= Every job gets the CPU soon.
Q: What is the convoy effect?
* Short jobs stuck behind a long one
- Too many context switches
- Two processes deadlocking
- A full disk
= It is the classic FIFO problem.

@@ os-mlfq | Multi-Level Feedback Queue | cpu-sched-mlfq | scheduling
## Goal
Get short response times for interactive work and good turnaround, without knowing job lengths in advance.
## Rules
- A higher-priority queue runs first; jobs in the same queue use round robin.
- A new job starts in the highest queue.
- A job that uses up its time allowance at a level moves down.
- After a fixed period, all jobs move back to the top (priority boost).
## Why those rules
Short and interactive jobs finish or block before using their allowance, so they stay high. Long jobs sink. The boost prevents **starvation** and lets a job that has become interactive recover. Counting total time used at a level, not per burst, stops a program from gaming the scheduler by giving up the CPU just before its slice ends.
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

@@ os-lottery | Proportional Share Scheduling | cpu-sched-lottery | scheduling
## Tickets
In lottery scheduling each job holds tickets. The scheduler draws a random ticket and runs its owner, so a job with 75 of 100 tickets gets about 75% of the CPU over time.
## Stride scheduling
A deterministic version. Each job has a stride inversely proportional to its tickets. Run the job with the lowest **pass** value, then add its stride to the pass.
## Linux CFS
The Completely Fair Scheduler tracks each process's **virtual runtime** and runs the one with the smallest. Nice values change how fast virtual runtime grows, and a red-black tree finds the minimum efficiently.
## Limits
Lottery is only fair over long runs, and choosing ticket numbers is hard.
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

@@ os-multicpu | Multiprocessor Scheduling | cpu-sched-multi
## New problems
Each CPU has its own cache. **Cache coherence** hardware keeps copies consistent, but shared data still needs locks. A process runs faster on a CPU that already holds its data: **cache affinity**.
## Two designs
| Design | Idea | Trade-off |
| Single queue (SQMS) | All CPUs share one ready queue | Simple and balanced, but lock contention and weak affinity |
| Multiple queues (MQMS) | One queue per CPU | Scales and keeps affinity, but load can become uneven |
## Load balancing
With multiple queues the OS migrates jobs from busy CPUs to idle ones. In **work stealing**, an underloaded queue occasionally takes work from another. Checking too often costs overhead; too rarely leaves CPUs idle.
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
Q: Work stealing is used to
* Balance load across per-CPU queues
- Encrypt queues
- Free memory
- Order disk blocks
= An idle CPU takes work from a busy one.
