## Why schedule
A process runs a short **CPU burst**, then waits for I/O, then runs again. Most bursts are short and a few are long. If the CPU stayed with a waiting process, it would be wasted, so the scheduler gives it to another.
## Preemptive and non-preemptive
In **non-preemptive** scheduling the running process keeps the CPU until it blocks or ends. In **preemptive** scheduling the OS can take it away. Preemption gives better response but needs care: a process may be interrupted while it is halfway through updating shared data.
## The formulas
- Turnaround time = completion time − arrival time.
- Waiting time = turnaround time − burst time.
- Response time = first time on CPU − arrival time.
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
## Multilevel feedback queue
- A new process enters the top queue, which has a short quantum.
- If it uses the whole quantum, it moves down to a queue with a longer quantum.
- If it gives up the CPU early for I/O, it stays high.
- From time to time all processes are moved back to the top, so none starve.
The result favours short and interactive jobs without knowing burst times in advance.
## Multicore and real systems
Each core usually has its own queue. **Load balancing** moves work from a busy core to an idle one, while **affinity** tries to keep a thread where its cache is warm. These two goals pull against each other. Linux uses a fair scheduler for normal tasks, and Windows uses priority levels with round robin inside each level.
## Exam questions to practise
- Why can SJF not be implemented exactly?
- What happens to round robin if the quantum is very small? (Time goes into switching.)
- Repeat the solved problem with quantum 2 and compare.
