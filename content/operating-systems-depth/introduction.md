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
## Exam questions to practise
- Why is the operating system called a resource allocator and a control program?
- What would go wrong if there were no dual mode? Give two examples.
- Explain the path of a system call from the library to the return.
- How do multiprogramming and multitasking differ?
**Short model answer (question 2):** a user program could write into another program's memory or into the kernel, and it could switch off interrupts and keep the CPU for ever.
