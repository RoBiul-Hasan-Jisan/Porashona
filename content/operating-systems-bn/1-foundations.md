# ভিত্তি

@@ introduction
## মূল ধারণা
Operating System hardware আর program-এর মাঝখানে থাকে। CPU, memory ও device ভাগ করে দেয় এবং সুরক্ষা দেয়।
## Operating system কোথায় থাকে
একটি computer system-এর চারটি অংশ: **hardware** (CPU, memory, device), **operating system**, **application program** এবং **user**। Hardware শুধু কাজ করার ক্ষমতা দেয়। কী কাজ হবে তা application ঠিক করে। Operating system এই দুইয়ের মাঝের স্তর, যা সব program-এর মধ্যে hardware-এর ব্যবহার নিয়ন্ত্রণ ও সমন্বয় করে।
একে সরকারের মতো ভাবতে পারেন। আপনার report লেখার মতো কাজ সে নিজে করে না, কিন্তু এমন পরিবেশ তৈরি করে যেখানে অন্যরা নিরাপদে ও ন্যায্যভাবে কাজ করতে পারে।
## কাজটিকে দেখার দুটি দিক
**User-এর দিক** device অনুযায়ী বদলায়। Laptop-এ লক্ষ্য হলো সহজ ব্যবহার ও দ্রুত সাড়া। Shared server-এ লক্ষ্য একসাথে অনেক user-কে সন্তুষ্ট রাখা। Washing machine-এর controller-এর মতো embedded device-এ হয়তো কোনো user interface-ই থাকে না।
**System-এর দিক** থেকে OS হলো resource manager। CPU-র সময়, memory, storage ও device সবই সীমিত, আর চাহিদাগুলো প্রায়ই একে অন্যের সাথে সংঘর্ষ করে। কে কী পাবে, কতক্ষণ পাবে এবং কোন ক্রমে পাবে, তা OS-কে ঠিক করতে হয়।
| Resource | OS যে প্রশ্নের উত্তর দেয় | কৌশল |
| CPU | এখন কোন process চলবে? | Scheduling |
| Memory | কে কোন অংশ পাবে? | Paging, virtual memory |
| Storage | কোন file কোথায় থাকবে? | File system |
| Device | কে printer বা disk ব্যবহার করবে? | Driver, queue |
## Computer চালু হলে কী ঘটে
Power দিলে CPU প্রথমে firmware-এ (BIOS বা UEFI) রাখা একটি ছোট program চালায়। সেটি hardware পরীক্ষা করে, একটি **boot loader** খুঁজে নেয়, আর boot loader kernel-কে memory-তে তোলে। Kernel তার table-গুলো সাজায়, device driver চালু করে, তারপর প্রথম user process তৈরি করে। এরপর থেকে kernel মূলত কোনো ঘটনার (event) জন্য অপেক্ষা করে।
## User mode ও kernel mode
প্রতিটি program যদি সব instruction চালাতে পারত, তাহলে একটি ভুলেই disk মুছে যেতে বা computer বন্ধ হয়ে যেতে পারত। তাই CPU-তে একটি **mode bit** থাকে।
- User mode: শুধু সাধারণ instruction, আর শুধু program-এর নিজের memory।
- Kernel mode: সব instruction ও সব memory।
যেসব instruction system-এর ক্ষতি করতে পারে সেগুলো **privileged**: I/O পরিচালনা, timer সেট করা, memory management register বদলানো এবং interrupt বন্ধ করা। কোনো program user mode-এ এগুলো চালাতে চাইলে hardware তা চালায় না; বরং OS-এ trap করে, এবং OS সাধারণত program-টি বন্ধ করে দেয়।
## ধাপে ধাপে একটি system call
ধরুন একটি program file পড়ার জন্য read(fd, buffer, 100) ডাকল।
1. C library system call-এর নম্বর ও argument-গুলো register-এ রাখে।
2. একটি বিশেষ trap instruction চালায়।
3. CPU kernel mode-এ যায় এবং OS-এর ঠিক করা নির্দিষ্ট entry point-এ চলে যায়, program-এর পছন্দমতো জায়গায় নয়।
4. Kernel যাচাই করে file descriptor ঠিক আছে কি না এবং buffer সত্যিই এই process-এর কি না।
5. Data তৈরি না থাকলে process-টি blocked হয় এবং অন্য process চলে।
6. Data এলে তা buffer-এ copy করা হয়।
7. Kernel কত byte পড়া হলো তা জানিয়ে user mode-এ ফিরে আসে।
সবচেয়ে গুরুত্বপূর্ণ হলো ৩ নম্বর ধাপ: program kernel-এ ঢোকার অনুরোধ করতে পারে, কিন্তু kernel-এর কোন code চলবে তা বেছে নিতে পারে না।
## Timer
অসীম loop-এ থাকা program কখনো system call করে না। নিয়ন্ত্রণ ফিরে পেতে kernel user code চালানোর আগে একটি hardware **timer** চালু করে। সময় শেষ হলে interrupt CPU-কে kernel-এ ফিরিয়ে আনে, তখন kernel চাইলে অন্য process চালাতে পারে।
## প্রধান ব্যবস্থাপনার কাজ
- Process management: process তৈরি ও মুছে ফেলা, থামানো ও আবার চালানো, synchronization ও communication-এর ব্যবস্থা করা।
- Memory management: কোন অংশ কে ব্যবহার করছে তার হিসাব রাখা, জায়গা বরাদ্দ ও ফেরত নেওয়া।
- File system management: file ও directory তৈরি করা এবং সেগুলো storage-এ বসানো।
- Mass storage management: ফাঁকা জায়গা, allocation ও disk scheduling।
- I/O management: buffering, caching এবং সব driver-এর জন্য একই রকম interface।
- Protection ও security: কে কী ব্যবহার করতে পারবে তা নিয়ন্ত্রণ করা এবং আক্রমণ ঠেকানো।
## Multiprogramming ও multitasking
Disk থেকে পড়ার সময় একটি program লক্ষ লক্ষ CPU cycle বসে থাকে। **Multiprogramming**-এ কয়েকটি program memory-তে রাখা হয়, আর একটি অপেক্ষা করলে CPU অন্যটি চালায়। **Multitasking** এত ঘন ঘন বদল করে যে user-এর মনে হয় সবগুলো একসাথে চলছে। এ থেকেই scheduling, memory protection ও synchronization-এর প্রয়োজন হয়, যা এই course-এর প্রধান বিষয়।
## Operating system কোথায় ব্যবহৃত হয়
| পরিবেশ | বিশেষ গুরুত্ব |
| Desktop ও laptop | দ্রুত সাড়া ও সহজ ব্যবহার |
| Mobile | Battery ও touch interface |
| Server | Throughput ও সবসময় সচল থাকা |
| Cloud | Virtual machine ও isolation |
| Embedded ও real time | সময়সীমার মধ্যে কাজ শেষ করা |
## Hardware কীভাবে OS-কে চালায়
আধুনিক OS **interrupt driven**: কেউ মনোযোগ না চাইলে kernel চলে না। তিন ধরনের ঘটনা CPU-কে kernel-এ নিয়ে আসে।
| ঘটনা | কে ঘটায় | উদাহরণ | সময় |
| Interrupt | কোনো device | Disk পড়া শেষ করল | Asynchronous |
| Trap (system call) | চলমান program, ইচ্ছা করে | File খোলার অনুরোধ | Synchronous |
| Exception (fault) | চলমান program, ভুল করে | শূন্য দিয়ে ভাগ, page fault | Synchronous |
Interrupt এলে CPU কোথায় ছিল তা সংরক্ষণ করে, **interrupt vector** থেকে handler খুঁজে kernel mode-এ চালায়, তারপর ফিরে আসে।
## Storage-এর স্তরবিন্যাস
Storage গতি, দাম ও আকার অনুযায়ী সাজানো। প্রতিটি স্তর তার নিচের স্তরের cache হিসেবে কাজ করে।
Registers → Cache → Main memory → SSD → Hard disk
Caching কাজ করে কারণ program-এ **temporal locality** (সদ্য ব্যবহৃত data আবার ব্যবহার হয়) ও **spatial locality** (কাছের data শিগগিরই ব্যবহার হয়) দেখা যায়। Multiprocessor-এ hardware-কে cache-গুলো **coherent**-ও রাখতে হয়, যাতে সব CPU সর্বশেষ মানটি দেখে।
## Data সরানো: DMA
CPU যদি device থেকে প্রতিটি byte নিজে copy করত, তাহলে একটি দ্রুত disk তাকে interrupt দিয়েই ব্যস্ত রাখত। **Direct memory access**-এ driver transfer-এর ব্যবস্থা করে দেয়, controller পুরো একটি block memory-তে নিয়ে যায় এবং শেষে একটি মাত্র interrupt দেয়।
## বিভিন্ন ধরনের system
- Multiprogramming: কয়েকটি job memory-তে থাকে, তাই একটি I/O-র জন্য অপেক্ষা করলেও CPU-র হাতে কাজ থাকে।
- Time sharing: CPU এত ঘন ঘন বদলায় যে প্রত্যেক user দ্রুত সাড়া পায়।
- Multiprocessor: কয়েকটি CPU বা core একই memory ব্যবহার করে। Symmetric (SMP) মানে প্রতিটি core kernel ও user code দুটোই চালায়।
- NUMA: প্রতিটি CPU-র নিজস্ব memory থাকে, যা অন্য CPU-র memory-র চেয়ে তার জন্য দ্রুত।
- Clustered: আলাদা আলাদা computer একসাথে কাজ করে, সাধারণত সবসময় সচল থাকা বা বেশি ক্ষমতার জন্য।
- Real time: ফল শুধু সঠিক হলেই হবে না, সময়সীমার আগে আসতে হবে।
## Design-এর লক্ষ্য
- সহজ abstraction, যা তবুও দ্রুত।
- Protection: একটি ত্রুটিপূর্ণ program যেন অন্য program বা OS-এর ক্ষতি না করে।
- Reliability, শক্তি সাশ্রয় ও security।
## পরীক্ষার জন্য
- Operating system-কে কেন resource allocator ও control program বলা হয়?
- Dual mode না থাকলে কী সমস্যা হতো? দুটি উদাহরণ দিন।
- Library থেকে শুরু করে ফিরে আসা পর্যন্ত একটি system call-এর পথ ব্যাখ্যা করুন।
- Multiprogramming ও multitasking-এর পার্থক্য কী?
**সংক্ষিপ্ত নমুনা উত্তর (প্রশ্ন ২):** একটি user program অন্য program-এর বা kernel-এর memory-তে লিখতে পারত, আর interrupt বন্ধ করে চিরকাল CPU দখল করে রাখতে পারত।
Q: চলমান program-এর সাপেক্ষে কোন ঘটনাটি asynchronous?
* Device interrupt
- System call
- শূন্য দিয়ে ভাগের fault
- Page fault
= Device নিজের সময়মতো কাজ শেষ করে, বর্তমান instruction-এর কারণে নয়।
Q: Timer কী থেকে রক্ষা করে?
* যে program কখনো CPU ছাড়ে না
- অন্যের memory পড়া program
- Power চলে গেলে data হারানো
- ধীর disk
= Timer interrupt নিশ্চিত করে যে kernel নিয়ন্ত্রণ ফিরে পাবে।
Q: DMA-র প্রধান সুবিধা কী?
* প্রতিটি byte সরাতে CPU লাগে না
- File ছোট হয়ে যায়
- Memory স্থায়ী হয়ে যায়
- Program kernel mode-এ চলে
= Controller পুরো block সরিয়ে একবার interrupt দেয়।
Q: Symmetric multiprocessing সম্পর্কে কোনটি সঠিক?
* প্রতিটি processor kernel ও user code দুটোই চালাতে পারে
- একটি processor অন্যদের সব কাজ ভাগ করে দেয়
- Processor-গুলোর কোনো shared memory নেই
- নিয়ম অনুযায়ী শুধু একটি processor interrupt সামলাতে পারে
= SMP-তে সব processor সমান মর্যাদার।
Q: Operating system-এর তিনটি মূল বিষয়ের একটি কোনটি?
* Persistence
- Compilation
- Rendering
- Indexing
= Virtualization, concurrency ও persistence হলো তিনটি মূল বিষয়।
Q: User program কীভাবে OS-এর service চায়?
* System call দিয়ে
- Kernel-এর memory-তে লিখে
- Interrupt বন্ধ করে
- CPU আবার চালু করে
= System call নিয়ন্ত্রিতভাবে kernel-এ প্রবেশ করায়।
Q: OS কেন process-গুলোকে একে অন্যের থেকে সুরক্ষিত রাখে?
* যাতে একটি ত্রুটিপূর্ণ program বাকিদের ক্ষতি না করে
- যাতে program memory ছাড়া চলে
- যাতে কখনো file লেখা না হয়
- যাতে শুধু একটি program থাকতে পারে
= Isolation সমস্যাকে এক জায়গায় আটকে রাখে।

@@ os-structures
## OS কী কী সেবা দেয়
কিছু সেবা user-কে সাহায্য করে: command line বা graphical interface, program load ও চালানো, I/O, file নিয়ে কাজ, process-এর মধ্যে যোগাযোগ এবং ভুল ধরা। অন্যগুলো system-কে দক্ষ রাখে: resource বরাদ্দ, হিসাব রাখা, protection ও security।
## System call
System call হলো kernel-এর programming interface। Program সাধারণত POSIX বা Windows API-র মতো library **API** ডাকে, আর library আসল call-টি করে। এতে program সহজে অন্য system-এ নেওয়া যায় এবং call number-এর মতো খুঁটিনাটি আড়ালে থাকে।
printf() → C library → write() → system call → kernel
Parameter kernel-এ পৌঁছায় register-এ, অথবা memory-র একটি block-এ যার address register-এ থাকে, অথবা stack-এ। Kernel-কে প্রতিটি pointer ও মান যাচাই করতে হয়, কারণ user code-কে বিশ্বাস করা যায় না।
| ভাগ | সাধারণ call |
| Process control | fork, exec, exit, wait |
| File management | open, read, write, close |
| Device management | ioctl, read, write |
| Information | getpid, time |
| Communication | pipe, socket, shmget |
| Protection | chmod, chown, umask |
## Policy ও mechanism
**Mechanism** বলে কাজটি কীভাবে হবে; **policy** বলে কোনটি বেছে নেওয়া হবে। Timer হলো mechanism; প্রতিটি process কতক্ষণ চলবে তা policy। দুটি আলাদা রাখলে mechanism নতুন করে না লিখেই policy বদলানো যায়।
## Kernel-এর গঠন
| Design | ধারণা | শক্তি | দুর্বলতা |
| Monolithic | সবকিছু একই address space-এ | খুব দ্রুত | একটি bug সব অচল করতে পারে |
| Layered | প্রতিটি স্তর শুধু নিচেরটি ব্যবহার করে | বোঝা সহজ | স্তর ভাগ করা কঠিন, ধীর |
| Microkernel | Kernel-এ শুধু scheduling, memory ও IPC | নির্ভরযোগ্য, সহজে স্থানান্তরযোগ্য | Message passing-এ সময় লাগে |
| Loadable module | মূল kernel দরকারমতো অংশ load করে | Compile না করেই নমনীয় | Module-ও পূর্ণ ক্ষমতায় চলে |
| Hybrid | উপরেরগুলোর মিশ্রণ | বাস্তবসম্মত | তত্ত্বে ততটা পরিচ্ছন্ন নয় |
Linux হলো loadable module-সহ monolithic। Windows ও macOS-কে সাধারণত hybrid বলা হয়। seL4 ও QNX হলো microkernel।
## Source থেকে চলমান program
Source → Compiler → Object file → Linker → Executable → Loader
**Linker** object file ও library জুড়ে একটি executable বানায়। **Loader** সেটিকে memory-তে বসায় ও address ঠিক করে। **Dynamic linking**-এ library প্রথম দরকার হলে load হয়, এবং তার code-এর একটি copy অনেক process ভাগ করে নিতে পারে। Executable নির্দিষ্ট OS-এর সাথে বাঁধা, কারণ file format (Linux-এ ELF, Windows-এ PE), system call ও calling convention আলাদা।
## মূল কৌশল
দ্রুততার জন্য program সরাসরি CPU-তে চালানো হয়, কিন্তু তার ক্ষমতা সীমিত রাখা হয় যাতে নিয়ন্ত্রণ OS-এর হাতে থাকে।
## CPU ফিরে পাওয়া
- **Cooperative:** program system call বা fault না করা পর্যন্ত অপেক্ষা। অসীম loop কখনো CPU ফেরত দেবে না।
- **Preemptive:** hardware **timer interrupt** কয়েক millisecond পরপর বাজে এবং নিয়ন্ত্রণ OS-কে দেয়।
## পরীক্ষার জন্য
Monolithic ও microkernel design-এর তুলনা করুন, raw system call-এর বদলে কেন API ভালো তা ব্যাখ্যা করুন, এবং policy বনাম mechanism-এর একটি উদাহরণ দিন।
Q: কিছু কাজে microkernel কেন ধীর হয়?
* Service-গুলো protection সীমা পেরিয়ে message দিয়ে কথা বলে
- তারা interrupt ব্যবহার করতে পারে না
- তাদের কোনো scheduler নেই
- সব code interpret করা হয়
= প্রতিটি অনুরোধে কয়েকবার mode বদল ও copy লাগতে পারে।
Q: কোনটি policy নয়, mechanism?
* একটি timer যা process-কে interrupt করতে পারে
- Interactive job-কে অগ্রাধিকার দেওয়া
- প্রতি time slice-এ ১০ ms দেওয়া
- ছোট job-কে আগে নেওয়া
= Timer হলো নিয়ন্ত্রণ নেওয়ার উপায়; বাকিগুলো সিদ্ধান্ত।
Q: Loader কী করে?
* Executable-কে চালানোর জন্য memory-তে বসায়
- Source code-কে assembly-তে অনুবাদ করে
- Process schedule করে
- Disk format করে
= Linking file তৈরি করে; loading সেটিকে memory-তে আনে।
Q: অনেক parameter থাকলে কীভাবে নিরাপদে পাঠানো হয়?
* একটি memory block-এ, যার address register-এ দেওয়া হয়
- সরাসরি kernel memory-তে লিখে
- Timer-এর মাধ্যমে
- পাঠানো যায় না
= Kernel block-টি copy করে যাচাই করে।
Q: অসীম loop থেকে OS কীভাবে নিয়ন্ত্রণ ফিরে পায়?
* Timer interrupt দিয়ে
- Compiler দিয়ে
- File system দিয়ে
- Loop নিজেই ফিরিয়ে দেয়
= Timer জোর করে kernel-এ trap ঘটায়।
Q: Trap table কে সাজায়?
* OS, boot-এর সময়, kernel mode-এ
- প্রতিটি user program
- Disk controller, প্রতিটি call-এ
- Shell
= Kernel-এ প্রবেশ কোথায় হবে তা program-কে বেছে নিতে দেওয়া যায় না।
Q: Context switch-এ কী সংরক্ষণ ও পুনরুদ্ধার করা হয়?
* Process-গুলোর register-এর অবস্থা
- পুরো hard disk
- শুধু file-এর নাম
- Source code
= Register, program counter ও stack pointer থেকে বোঝা যায় process কোথায় ছিল।
