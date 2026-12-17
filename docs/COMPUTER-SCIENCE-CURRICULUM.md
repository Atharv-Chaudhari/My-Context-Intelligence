# MCI Computer Science Curriculum

The notes library is organized as a growing curriculum, not a claim that every university topic is complete. Each subject folder is represented by the `category` frontmatter field; each note should include objectives, prerequisites, a mechanism-level explanation, examples, trade-offs, exercises and links to related experiments.

## Foundations
- Programming fundamentals and data structures
- Algorithms and complexity
- Discrete mathematics, linear algebra, probability and statistics

## Core systems
- Operating systems: processes, scheduling, virtual memory, filesystems, virtualization
- Computer architecture, parallel computing and storage
- Computer networks, web systems and distributed systems
- Database systems and data engineering

## Software construction
- Software engineering, testing, compiler design and formal methods
- Cybersecurity, applied cryptography and secure architecture

## Intelligent and emerging systems
- Artificial intelligence, machine learning, deep learning and reinforcement learning
- Robotics, autonomous systems, human-computer interaction and computer graphics
- Quantum computing and information theory
- Cloud-native and high-performance computing

## Authoring standard
1. State learning outcomes and prerequisites.
2. Explain the model and mechanism.
3. Include a worked example with intermediate steps.
4. State complexity, assumptions and failure modes where relevant.
5. Add a diagram or interactive experiment when it adds explanatory value.
6. Add questions that test application, not only recall.
7. Link related notes using their content slugs.

## Honest coverage policy
The initial curriculum contains foundational survey notes across the domains above. It is not exhaustive. Advanced subfields (for example distributed transactions, database internals, type theory, compiler optimization, computer vision, NLP, control theory, embedded systems and quantum error correction) should be expanded into dedicated notes as they are authored and reviewed.

## Expanded systems and theory notes

The library also includes focused treatments of concurrency and threads, CPU scheduling, virtual memory and TLBs, TCP/IP routing, database indexes and query plans, transaction isolation, dynamic programming, graph traversal, HTTP caching, compiler intermediate representations, cryptographic primitives, and Bayesian information measures.

## Interactive systems mechanics

The lab includes a 3D systems simulator with four models:

- CPU instruction pipeline: advance clock cycles through a simplified five-stage pipeline.
- Virtual memory: inspect virtual-page to physical-frame mappings and an intentionally unmapped page fault.
- CPU scheduling: compare FCFS, SJF and a simplified first-quantum round-robin illustration.
- TCP connection setup: advance through SYN, SYN-ACK and ACK to the established state.

These are teaching models. Their simplifications are identified in the UI; they are not cycle-accurate hardware simulators or complete kernel/network implementations.
