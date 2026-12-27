# Concurrency

@@ os-threads | Concurrency and Threads | threads-intro
## Threads
Threads of one process share its address space but each has its own registers and stack. They give parallelism on many CPUs and let one thread wait for I/O while others work.
## Race condition
`counter = counter + 1` is several instructions: load, add, store. If two threads interleave them, one update is lost.
## Terms
- **Critical section:** code that touches shared data.
- **Race condition:** the result depends on timing.
- **Mutual exclusion:** only one thread in the critical section.
- **Atomic:** happens as one indivisible step.
Q: Threads of one process share
* The address space
- The stack of each thread
- The program counter
- Nothing
= Each has its own registers and stack.
Q: counter is 50 and two threads each do counter++ without a lock. Which result is possible?
* 51
- 50 only
- 53
- 0
= One increment can overwrite the other; 52 is the intended result.
Q: A critical section is
* Code that accesses shared resources
- A disk partition
- The boot code
- Any loop
= It needs mutual exclusion.

@@ os-thread-api | The Thread API | threads-api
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

@@ os-locks | Locks | threads-locks
## Judging a lock
Mutual exclusion, fairness (no starvation) and performance.
## Building one
- Disabling interrupts works only for trusted code on one CPU.
- A plain flag variable fails: two threads can both see it free.
- Hardware atomics solve it: **test-and-set**, **compare-and-swap**, **load-linked/store-conditional**, **fetch-and-add**.
## Spin locks
A thread loops until the lock is free. Simple, but wastes CPU when the holder is not running. A **ticket lock** built on fetch-and-add gives turns in order and prevents starvation.
## Sleeping locks
Instead of spinning, sleep in a queue and be woken on release (Linux **futex**). A two-phase lock spins briefly, then sleeps.
Q: Why does a simple flag lock fail?
* Checking and setting the flag are not atomic
- Flags cannot store values
- It is too secure
- It needs a disk
= Two threads can pass the check together.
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

@@ os-lock-data-structures | Lock-based Concurrent Data Structures | threads-locks-usage
## Start simple
Add one lock around the whole structure. It is correct and often fast enough.
## Scaling up
- **Approximate counter:** each CPU counts locally and adds to the global count now and then. Faster, but reads can be slightly behind.
- **Queue:** separate head and tail locks, with a dummy node, let enqueue and dequeue run together.
- **Hash table:** one lock per bucket gives good concurrency.
- **Linked list:** a lock per node (hand-over-hand) is usually slower because of locking overhead.
## Lesson
More locks do not always mean more speed. Measure before making it complicated, and release locks on every error path.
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
Q: A queue uses two locks so that
* Enqueue and dequeue can run concurrently
- It can hold two items only
- Deadlock is required
- Items are sorted
= They work on opposite ends.

@@ os-condition-variables | Condition Variables | threads-cv
## Waiting for a condition
`pthread_cond_wait` releases the mutex and sleeps atomically, then reacquires it on waking. `pthread_cond_signal` wakes one waiter; `broadcast` wakes all.
## Rules
- Keep a state variable.
- Hold the lock while checking and signalling.
- Wait inside a `while` loop, not an `if`, because the condition may no longer be true on waking.
## Producer and consumer
```c
/* producer */
pthread_mutex_lock(&m);
while (count == MAX) pthread_cond_wait(&not_full, &m);
put(item);
pthread_cond_signal(&not_empty);
pthread_mutex_unlock(&m);
```
The consumer mirrors this with `while (count == 0)`. Two condition variables stop a consumer from waking another consumer by mistake.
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
Q: To wake all waiters, use
* pthread_cond_broadcast
- pthread_cond_signal
- pthread_join
- pthread_exit
= broadcast wakes every waiter.

@@ os-semaphores | Semaphores | threads-sema
## Definition
A semaphore is an integer with two atomic operations. `sem_wait` decrements and blocks if no unit is available. `sem_post` increments and wakes a waiter.
## The initial value decides the use
| Initial value | Use |
| 1 | Lock (binary semaphore) |
| 0 | Ordering: one thread waits for another |
| N | Allow N users of a resource |
## Classic problems
- **Bounded buffer:** semaphores for empty and full slots, plus a mutex taken inside them. Taking the mutex first can deadlock.
- **Readers and writers:** many readers or one writer; writers can starve.
- **Dining philosophers:** deadlock if everyone takes the left fork first; make one philosopher take the right first.
Q: Which initial value makes a semaphore act as a mutex?
* 1
- 0
- N greater than 1
- -5
= Only one thread may pass.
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

@@ os-concurrency-bugs | Concurrency Bugs | threads-bugs | deadlock
## Non-deadlock bugs
These are very common: **atomicity violations** (a check and a use are separated) and **order violations** (B runs before A has set things up). Fix with locks or condition variables.
## Deadlock
All four conditions must hold:
1. Mutual exclusion
2. Hold and wait
3. No preemption
4. Circular wait
## Prevention
Break one condition: acquire locks in one global order, take all locks at once, use try-lock and back off (watch for **livelock**), or use lock-free atomics.
## Other approaches
**Avoidance** schedules using knowledge of future lock needs (Banker's algorithm). **Detection and recovery** looks for cycles and restarts, as databases do.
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

@@ os-event-based | Event-based Concurrency | threads-events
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
