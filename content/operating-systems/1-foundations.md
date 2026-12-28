# Foundations

@@ introduction | Introduction to Operating Systems | intro
## মূল ধারণা
Operating System hardware আর program-এর মাঝখানে থাকে। CPU, memory ও device ভাগ করে দেয় এবং সুরক্ষা দেয়।
## Where the operating system sits
A computer system has four parts: the **hardware** (CPU, memory, devices), the **operating system**, the **application programs** and the **users**. The hardware gives raw power. Applications decide what work to do. The operating system is the layer between them that controls and coordinates the use of hardware among all the programs.
Think of it like a government. It does no useful work of its own, such as writing your report, but it creates the environment in which others can work safely and fairly.
## Two views of the job
**The user view** depends on the device. On a laptop the goal is ease of use and quick response. On a shared server the goal is to keep many users satisfied at once. On an embedded device, such as a washing machine controller, there may be no user interface at all.
**The system view** sees the OS as a resource manager. CPU time, memory space, storage and devices are all limited, and requests often conflict. The OS must decide who gets what, for how long, and in what order.
| Resource | Question the OS answers | Technique |
| CPU | Which process runs now? | Scheduling |
| Memory | Who gets which part? | Paging, virtual memory |
| Storage | Where does each file live? | File system |
| Devices | Who may use the printer or disk? | Drivers, queues |
## What happens when the computer starts
When power is switched on, the CPU begins running a small program stored in firmware (BIOS or UEFI). It checks the hardware, finds a **boot loader** and the boot loader copies the kernel into memory. The kernel sets up its tables, starts the device drivers and then creates the first user process. From that moment the kernel mostly waits for events.
## User mode and kernel mode
If every program could use every instruction, one mistake could erase the disk or stop the machine. So the CPU has a **mode bit**.
- User mode: ordinary instructions only, and only the program's own memory.
- Kernel mode: all instructions and all memory.
Instructions that can harm the system are **privileged**: managing I/O, setting the timer, changing memory-management registers and turning interrupts off. If a program tries one in user mode, the hardware does not run it; it traps into the OS, which usually ends the program.
## A system call, step by step
Suppose a program calls read(fd, buffer, 100) to read a file.
1. The C library places the system call number and the arguments in registers.
2. It runs a special trap instruction.
3. The CPU switches to kernel mode and jumps to a fixed entry point chosen by the OS, not by the program.
4. The kernel checks the file descriptor and that the buffer really belongs to this process.
5. If the data is not ready, the process is blocked and another one runs.
6. When the data arrives, it is copied into the buffer.
7. The kernel returns to user mode with the number of bytes read.
The important point is step 3: a program can ask to enter the kernel, but it cannot choose which kernel code runs.
## The timer
A program with an endless loop never makes a system call. To regain control, the kernel starts a hardware **timer** before running user code. When it expires, an interrupt moves the CPU back into the kernel, which may then switch to another process.
## The main management jobs
- Process management: create and delete processes, suspend and resume them, and provide synchronization and communication.
- Memory management: track which parts are used and by whom, and allocate and free space.
- File system management: create files and directories and map them onto storage.
- Mass storage management: free space, allocation and disk scheduling.
- I/O management: buffering, caching and a uniform driver interface.
- Protection and security: control who can access what and defend against attack.
## Multiprogramming and multitasking
A program that reads from disk waits millions of CPU cycles. With **multiprogramming** several programs are kept in memory, and when one waits the CPU runs another. **Multitasking** switches so often that the user feels all of them run at once. This creates the need for scheduling, memory protection and synchronization, which are the main topics of this course.
## Where operating systems are used
| Environment | Special concern |
| Desktop and laptop | Response and ease of use |
| Mobile | Battery life and touch interface |
| Server | Throughput and availability |
| Cloud | Virtual machines and isolation |
| Embedded and real time | Meeting deadlines |
## How the hardware drives the OS
A modern OS is **interrupt driven**: when nothing is asking for attention, the kernel is not running. Three kinds of event bring the CPU into it.
| Event | Caused by | Example | Timing |
| Interrupt | A device | Disk finished a read | Asynchronous |
| Trap (system call) | The running program, on purpose | Asking to open a file | Synchronous |
| Exception (fault) | The running program, by accident | Divide by zero, page fault | Synchronous |
On an interrupt the CPU saves where it was, looks up the handler in the **interrupt vector**, runs it in kernel mode, then returns.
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
## Design goals
- A simple abstraction that is still fast.
- Protection: one faulty program must not damage others or the OS.
- Reliability, energy efficiency and security.
## Exam focus
- Why is the operating system called a resource allocator and a control program?
- What would go wrong if there were no dual mode? Give two examples.
- Explain the path of a system call from the library to the return.
- How do multiprogramming and multitasking differ?
**Short model answer (question 2):** a user program could write into another program's memory or into the kernel, and it could switch off interrupts and keep the CPU for ever.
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

@@ os-structures | System Calls and Kernel Design | cpu-mechanisms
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
## The idea
Run the program directly on the CPU so it is fast, but limit what it can do so the OS stays in control.
## Getting the CPU back
- **Cooperative:** wait until the program makes a system call or faults. An endless loop would never give the CPU back.
- **Preemptive:** a hardware **timer interrupt** fires every few milliseconds and hands control to the OS.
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

