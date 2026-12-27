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
## Banker's algorithm in words
1. Work = Available, and every thread is marked unfinished.
2. Find an unfinished thread whose Need is not more than Work.
3. Add its Allocation to Work, mark it finished and repeat.
4. If all finish, the state is safe.
For n threads and m resource types the safety test takes on the order of m × n² steps. It also needs every maximum to be declared in advance and a fixed set of threads, which is why general-purpose systems rarely use it.
## Detection and recovery
A system may instead run a detection algorithm now and then. How often depends on how likely deadlock is and how many threads it would affect. Recovery ends some threads or takes resources away. When choosing a victim consider its priority, how long it has run, how many resources it holds and how often it has already been chosen.
## Real life
Databases detect cycles among transactions and roll one back. Most operating systems leave deadlock prevention to the programmer, helped by tools such as the lock order checker in the Linux kernel.
## Exam questions to practise
- Draw a graph with a cycle but no deadlock. (It needs a resource with two instances and a holder outside the cycle.)
- With 3 threads that each need at most 2 units, what is the smallest number of units that guarantees no deadlock? (Answer: 4, so that one thread can always get its second unit.)
