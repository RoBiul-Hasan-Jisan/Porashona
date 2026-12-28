# Concurrency and deadlock

@@ os-locks | Race Conditions and Locks | threads-locks,threads-locks-usage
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
## Judging a lock
Mutual exclusion, fairness (no starvation) and performance.
## Spin locks
A thread loops until the lock is free. Simple, but wastes CPU when the holder is not running. A **ticket lock** built on fetch-and-add gives turns in order and prevents starvation.
## Sleeping locks
Instead of spinning, sleep in a queue and be woken on release (Linux **futex**). A two-phase lock spins briefly, then sleeps.
## Start simple
Add one lock around the whole structure. It is correct and often fast enough.
## Scaling up
- **Approximate counter:** each CPU counts locally and adds to the global count now and then. Faster, but reads can be slightly behind.
- **Queue:** separate head and tail locks, with a dummy node, let enqueue and dequeue run together.
- **Hash table:** one lock per bucket gives good concurrency.
- **Linked list:** a lock per node (hand-over-hand) is usually slower because of locking overhead.
## Lesson
More locks do not always mean more speed. Measure before making it complicated, and release locks on every error path.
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
Q: Which lock gives first-come first-served fairness?
* Ticket lock
- Basic test-and-set spin lock
- No lock
- Disabled cache
= Each thread waits for its ticket number.
Q: Spinning is most wasteful when
* The lock holder has been preempted
- The lock is free
- There is one thread
- The critical section is one instruction on another running CPU
= Waiters burn whole time slices.
Q: A hash table scales well with
* One lock per bucket
- One lock for the whole machine
- No synchronisation at all
- One thread per key
= Operations on different buckets proceed together.
Q: An approximate counter trades
* Exactness of reads for speed
- Memory safety for security
- Disk space for network
- Nothing at all
= The global value lags behind local ones.

@@ os-semaphores | Semaphores, Monitors and Condition Variables | threads-sema,threads-cv
## Mutex, spinlock and semaphore
A **mutex** is locked and unlocked by the same owner. A **spinlock** waits by looping, which is sensible only when the wait is shorter than two context switches on a multiprocessor. A **semaphore** is an integer with two atomic operations: wait decreases it and blocks if nothing is available, signal increases it and wakes a waiter.
| Type | Initial value | Use |
| Binary semaphore | 1 | Mutual exclusion |
| Counting semaphore | N | N identical resources |
| Ordering semaphore | 0 | Make B happen after A |
## Definition
A semaphore is an integer with two atomic operations. `sem_wait` decrements and blocks if no unit is available. `sem_post` increments and wakes a waiter.
## The initial value decides the use
| Initial value | Use |
| 1 | Lock (binary semaphore) |
| 0 | Ordering: one thread waits for another |
| N | Allow N users of a resource |
## Monitors
A **monitor** bundles shared data with the procedures that use it, and lets only one thread be active inside. **Condition variables** let a thread wait inside it for something to become true. Under signal-and-continue (used by Java and Pthreads) the woken thread must re-check the condition, so always wait in a while loop.
## Waiting for a condition
`pthread_cond_wait` releases the mutex and sleeps atomically, then reacquires it on waking. `pthread_cond_signal` wakes one waiter; `broadcast` wakes all.
## Rules
- Keep a state variable.
- Hold the lock while checking and signalling.
- Wait inside a `while` loop, not an `if`, because the condition may no longer be true on waking.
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
Q: A parent must wait for a child using a semaphore. Initial value?
* 0
- 1
- 2
- 100
= The parent blocks until the child posts.
Q: In the bounded buffer, taking the mutex before waiting on empty can cause
* Deadlock
- Faster execution
- Cache affinity
- A memory leak only
= The thread sleeps while holding the mutex others need.
Q: Why use while around wait()?
* The condition must be rechecked after waking
- if does not compile
- To spin forever
- To unlock twice
= Another thread may have run first.
Q: What does wait() do with the mutex?
* Releases it while sleeping and reacquires it before returning
- Destroys it
- Keeps it locked while sleeping
- Copies it
= Otherwise nobody could change the condition.

@@ os-classic-problems | Classic Problems and Event-based Concurrency | threads-events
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
## Event loop
One thread waits for events and runs a short handler for each. With a single thread no locks are needed between handlers.
`select()`, `poll()` and `epoll` report which file descriptors are ready.
## The rule
A handler must never block, or everything stops. So use **asynchronous I/O**.
## Difficulties
- State that a thread would keep on its stack must be saved by hand (continuations).
- Page faults can still block.
- Using several CPUs brings locks back.
Used by servers such as nginx and runtimes such as Node.js.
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
Q: Why must an event handler not block?
* The single loop would stop serving all other events
- The disk would break
- It creates threads
- Memory becomes physical
= Nothing else runs until it returns.
Q: Which call reports ready file descriptors?
* select()
- malloc()
- fork()
- free()
= poll and epoll do the same job.
Q: An advantage of a single-threaded event loop is
* No locking between handlers
- Automatic use of all CPUs
- No need for I/O
- No state at all
= Handlers run one at a time.

@@ deadlocks | Deadlocks | threads-bugs | deadlock
## মূল ধারণা
Deadlock-এ process গুলো একে অন্যের resource-এর জন্য অপেক্ষা করতে থাকে, কেউ এগোতে পারে না।
## What a deadlock is
A set of threads is **deadlocked** when each one is waiting for something that only another member of the set can provide. None can move, so none will ever release anything.
## A two-lock example
```c
/* thread 1 */                 /* thread 2 */
lock(A);                       lock(B);
lock(B);                       lock(A);
/* work */                     /* work */
unlock(B); unlock(A);          unlock(A); unlock(B);
```
If thread 1 takes A and thread 2 takes B before either takes its second lock, both wait for ever. The bug appears only for some timings, so testing may miss it. The fix is to make both threads lock A first and then B.
A **livelock** is different: threads keep changing state, for example by both backing off and retrying together, but still make no progress.
## The four conditions and how to break them
| Condition | Way to break it | Cost |
| Mutual exclusion | Use sharable resources, such as read-only files | Not possible for a printer or a lock |
| Hold and wait | Request everything at once | Poor use of resources, possible starvation |
| No preemption | Take resources back if a new request fails | Works only if state can be saved |
| Circular wait | Lock in one fixed order | Programmers must follow the order |
## Resource allocation graph
Draw a request edge from thread to resource and an assignment edge from resource to thread. With one instance of each resource, a cycle means deadlock. With several instances, a cycle means only that deadlock is possible.
## Four responses
- Ignore it: most general-purpose systems leave it to programmers.
- Prevent it: make one of the four conditions impossible.
- Avoid it: grant a request only if the system stays safe.
- Detect and recover: let it happen, then break it.
The most practical prevention is a fixed **global order** for acquiring locks, which removes circular wait.
## Safe, unsafe and deadlocked
Every deadlocked state is unsafe, but an unsafe state is not always deadlocked. Avoidance keeps the system in safe states only.
## Solved example with one resource type
There are 12 tape drives.
| Thread | Maximum need | Holds | Still needs |
| T0 | 10 | 5 | 5 |
| T1 | 4 | 2 | 2 |
| T2 | 9 | 2 | 7 |
Free = 12 − 9 = 3. T1 can finish (needs 2) and returns 4 in all, so free becomes 5. T0 can then finish, so free becomes 10, and T2 can finish. The order T1, T0, T2 is safe.
Now suppose T2 asks for one more and receives it. Free is 2. T1 can finish and free becomes 4, but T0 needs 5 and T2 needs 6. The state is unsafe, so the request should have been refused even though a drive was free.
## Banker's algorithm
For each thread keep Max, Allocation and Need = Max − Allocation, plus the Available vector. The safety test:
1. Work = Available, and every thread is marked unfinished.
2. Find an unfinished thread whose Need is not more than Work.
3. Add its Allocation to Work, mark it finished and repeat.
4. If all finish, the state is safe.
For n threads and m resource types the safety test takes on the order of m × n² steps. It also needs every maximum to be declared in advance and a fixed set of threads, which is why general-purpose systems rarely use it.
Worked example: there are three resource types with totals 10, 5 and 7.
| Thread | Allocation | Max | Need |
| T0 | 0 1 0 | 7 5 3 | 7 4 3 |
| T1 | 2 0 0 | 3 2 2 | 1 2 2 |
| T2 | 3 0 2 | 9 0 2 | 6 0 0 |
| T3 | 2 1 1 | 2 2 2 | 0 1 1 |
| T4 | 0 0 2 | 4 3 3 | 4 3 1 |
Available is 3 3 2. T1's need fits, so it finishes and returns its allocation, giving 5 3 2. Then T3 gives 7 4 3, T4 gives 7 4 5, T0 gives 7 5 5 and T2 gives 10 5 7. The sequence T1, T3, T4, T0, T2 shows the state is safe.
To handle a request, check that it does not exceed Need or Available, pretend to grant it, and run the safety test. Grant only if the result is safe.
## Detection and recovery
A system may instead run a detection algorithm now and then. How often depends on how likely deadlock is and how many threads it would affect. Recovery ends some threads or takes resources away. When choosing a victim consider its priority, how long it has run, how many resources it holds and how often it has already been chosen.
## Real life
Databases detect cycles among transactions and roll one back. Most operating systems leave deadlock prevention to the programmer, helped by tools such as the lock order checker in the Linux kernel.
## Non-deadlock bugs
These are very common: **atomicity violations** (a check and a use are separated) and **order violations** (B runs before A has set things up). Fix with locks or condition variables.
## Exam focus
- Draw a graph with a cycle but no deadlock. (It needs a resource with two instances and a holder outside the cycle.)
- With 3 threads that each need at most 2 units, what is the smallest number of units that guarantees no deadlock? (Answer: 4, so that one thread can always get its second unit.)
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
Q: Taking locks in a fixed global order removes
* Circular wait
- Mutual exclusion
- Preemption entirely
- All bugs
= No cycle of waiting can form.
Q: A thread checks a pointer is not null, then another thread nulls it before use. This is
* An atomicity violation
- A page fault policy
- Starvation only
- External fragmentation
= Check and use must be one atomic section.
Q: How many of the four conditions are needed for deadlock?
* All four
- Any one
- Any two
- Three of them
= Breaking a single one prevents it.

