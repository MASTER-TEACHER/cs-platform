import type { BankQuestion } from "./bankUtilities";

/**
 * CS Master Batch 9: unit coverage. Original OCR-style questions that bring
 * every J277 and H446 specification section to at least 10 questions
 * (J277 1.1, 1.5, 2.5; H446 1.5, 2.1). No OCR question text is reproduced.
 */
export const batch9Questions: BankQuestion[] = [
  {
    "key": "catalogue-batch9-0001",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "GCSE",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0001",
      "questionNumber": 1,
      "topic": "CPU architecture",
      "questionType": "state-identify",
      "commandWord": "state",
      "question": "State the purpose of the CPU.",
      "context": "",
      "marks": 1,
      "difficulty": "foundation",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0001-point-1",
          "description": "Processes data and instructions / carries out the fetch-execute cycle",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The CPU fetches, decodes and executes instructions to process data.",
      "examinerGuidance": [
        "Accept 'processes instructions' or 'executes programs'.",
        "Do not accept 'stores data' or 'the brain of the computer' alone."
      ],
      "commonMisconceptions": [
        "Confusing the CPU with main memory."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0002",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "GCSE",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0002",
      "questionNumber": 2,
      "topic": "CPU architecture",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe the role of the program counter (PC) in the fetch-execute cycle.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0002-point-1",
          "description": "Holds the address of the next instruction to be fetched",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0002-point-2",
          "description": "Is incremented (by 1) after the instruction is fetched / during the cycle",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The PC holds the address of the next instruction to be fetched. It is incremented after each fetch so it points to the following instruction.",
      "examinerGuidance": [
        "'Stores the next instruction' is not enough: it stores the ADDRESS.",
        "Accept 'changed to the jump address on a branch' for the second mark."
      ],
      "commonMisconceptions": [
        "Saying the PC holds the instruction itself rather than its address."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0003",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "GCSE",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0003",
      "questionNumber": 3,
      "topic": "CPU architecture",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "A CPU has a cache. Explain how cache memory improves the performance of the CPU.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0003-point-1",
          "description": "Cache stores frequently used / recently used instructions or data",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0003-point-2",
          "description": "Cache is faster to access than RAM / closer to the CPU, so fewer slower RAM accesses are needed",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Frequently used instructions and data are kept in cache, which is much faster to access than RAM, so the CPU spends less time waiting for data.",
      "examinerGuidance": [
        "Award 1 for what cache stores and 1 for why that is faster.",
        "Do not accept 'cache is bigger'."
      ],
      "commonMisconceptions": [
        "Thinking more cache always means more storage space for files."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0004",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "GCSE",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0004",
      "questionNumber": 4,
      "topic": "CPU architecture",
      "questionType": "compare",
      "commandWord": "compare",
      "question": "Computer A has a 4-core 2.8 GHz processor. Computer B has a 2-core 3.4 GHz processor. Explain why Computer A may NOT always run a program faster than Computer B.",
      "context": "",
      "marks": 3,
      "difficulty": "higher",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch9-0004-point-1",
          "description": "Program may not be written to use multiple cores / cannot be split into parallel tasks",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0004-point-2",
          "description": "If only one core is used, B's higher clock speed processes more instructions per second",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0004-point-3",
          "description": "Some tasks depend on the result of earlier tasks so must run in sequence",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Extra cores only help if the program can be split into tasks that run at the same time. A single-threaded program only uses one core, so B's faster 3.4 GHz clock would execute it faster. Some tasks also depend on previous results and cannot run in parallel.",
      "examinerGuidance": [
        "Maximum 3. Accept other valid points such as cache size differences for 1 mark."
      ],
      "commonMisconceptions": [
        "Assuming 4 cores means exactly 4 times faster."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0005",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "GCSE",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0005",
      "questionNumber": 5,
      "topic": "CPU architecture",
      "questionType": "state-identify",
      "commandWord": "identify",
      "question": "Give two examples of embedded systems and state one characteristic of an embedded system.",
      "context": "",
      "marks": 3,
      "difficulty": "foundation",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0005-point-1",
          "description": "Example 1 e.g. washing machine / microwave / car engine management",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0005-point-2",
          "description": "Example 2 (different)",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0005-point-3",
          "description": "Characteristic: dedicated to a single / specific task OR part of a larger device OR low power / small / limited user interface",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "A washing machine and a car's engine management system are embedded systems. An embedded system is built in to a larger device and carries out one dedicated function.",
      "examinerGuidance": [
        "Do not accept general-purpose computers (laptop, PC, smartphone) as examples."
      ],
      "commonMisconceptions": [
        "Calling a smartphone an embedded system."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0006",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "GCSE",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0006",
      "questionNumber": 6,
      "topic": "CPU architecture",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe what happens during the decode stage of the fetch-execute cycle.",
      "context": "",
      "marks": 2,
      "difficulty": "higher",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0006-point-1",
          "description": "The instruction in the CIR is interpreted / decoded by the control unit",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0006-point-2",
          "description": "The CPU works out what operation is required and prepares any data/address needed (e.g. operand loaded into MAR)",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The control unit decodes the instruction held in the CIR to work out what it needs to do, and prepares for execution, for example by copying the operand's address to the MAR.",
      "examinerGuidance": [
        "CIR = current instruction register; accept 'instruction register'."
      ],
      "commonMisconceptions": [
        "Mixing up decode with execute."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0007",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "GCSE",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0007",
      "questionNumber": 7,
      "topic": "Systems software",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe how an operating system manages memory.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0007-point-1",
          "description": "Transfers programs/data between storage and RAM when needed",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0007-point-2",
          "description": "Allocates RAM to programs / processes",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0007-point-3",
          "description": "Keeps programs in separate areas so they do not overwrite each other",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0007-point-4",
          "description": "Uses virtual memory when RAM is full",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The OS allocates RAM to each running program, keeps each program in its own area so they do not overwrite each other, moves data between storage and RAM, and uses virtual memory if RAM fills up.",
      "examinerGuidance": [
        "Any three points, 1 mark each."
      ],
      "commonMisconceptions": [
        "Saying the OS 'stores memory'."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0008",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "GCSE",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0008",
      "questionNumber": 8,
      "topic": "Systems software",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain why a user would run a defragmentation utility on a magnetic hard disk but not on a solid state drive.",
      "context": "",
      "marks": 3,
      "difficulty": "higher",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch9-0008-point-1",
          "description": "Defragmentation moves parts of files so they are stored contiguously / together",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0008-point-2",
          "description": "On a magnetic disk this reduces read-head movement so files load faster",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0008-point-3",
          "description": "An SSD has no moving parts so access time is the same wherever data is stored / extra writes would reduce the SSD's lifespan",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Defragmentation rearranges file fragments so each file is stored together. On a magnetic disk this reduces head movement and speeds up access. An SSD has no moving parts, so fragmentation does not slow it down, and the extra writes would shorten its life.",
      "examinerGuidance": [
        "One mark per point."
      ],
      "commonMisconceptions": [
        "Thinking defragmentation frees up more space."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0009",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "GCSE",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0009",
      "questionNumber": 9,
      "topic": "Systems software",
      "questionType": "state-identify",
      "commandWord": "state",
      "question": "State three functions of an operating system, other than memory management.",
      "context": "",
      "marks": 3,
      "difficulty": "foundation",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0009-point-1",
          "description": "User interface",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0009-point-2",
          "description": "Peripheral / device management (drivers)",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0009-point-3",
          "description": "User management (accounts, access rights)",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0009-point-4",
          "description": "File management",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0009-point-5",
          "description": "Multitasking / processor scheduling",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Providing a user interface, managing peripherals using drivers, and file management.",
      "examinerGuidance": [
        "Any three, 1 mark each."
      ],
      "commonMisconceptions": [
        "Listing utility software (e.g. antivirus) as an OS function."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0010",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "GCSE",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0010",
      "questionNumber": 10,
      "topic": "Systems software",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain the purpose of a device driver.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0010-point-1",
          "description": "Software that allows the operating system to communicate with / control a hardware device",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0010-point-2",
          "description": "Translates OS instructions into commands the specific device understands",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "A device driver lets the operating system communicate with a particular piece of hardware by translating the OS's general instructions into commands for that device.",
      "examinerGuidance": [
        "Do not accept 'makes the device work' alone."
      ],
      "commonMisconceptions": [
        "Thinking drivers are hardware."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0011",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "GCSE",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0011",
      "questionNumber": 11,
      "topic": "Programming languages and IDEs",
      "questionType": "state-identify",
      "commandWord": "state",
      "question": "State two differences between a high-level language and a low-level language.",
      "context": "",
      "marks": 2,
      "difficulty": "foundation",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0011-point-1",
          "description": "High-level uses English-like keywords; low-level uses mnemonics/binary",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0011-point-2",
          "description": "High-level must be translated by a compiler/interpreter; low-level (assembly) by an assembler or not at all (machine code)",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0011-point-3",
          "description": "High-level is portable across processors; low-level is processor-specific",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0011-point-4",
          "description": "Low-level gives direct control of hardware/memory",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "High-level code uses English-like statements and can run on different processors once translated; low-level code is specific to one processor and gives direct control over hardware.",
      "examinerGuidance": [
        "Any two differences, 1 mark each. Each must be a comparison."
      ],
      "commonMisconceptions": [
        "Saying low-level languages are 'easier'."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0012",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "GCSE",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0012",
      "questionNumber": 12,
      "topic": "Programming languages and IDEs",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "A programmer is developing a game. Explain one advantage of using a compiler rather than an interpreter to translate the final version.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch9-0012-point-1",
          "description": "Compiler produces an executable file",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0012-point-2",
          "description": "The game can be distributed / run without the source code or translator, and runs faster because it is already translated",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "A compiler produces an executable, so the finished game can be given to players without the source code and runs quickly because no translation happens at run time.",
      "examinerGuidance": [
        "1 for the advantage, 1 for the explanation linked to the game."
      ],
      "commonMisconceptions": [
        "Saying a compiler finds all errors 'so the program has no bugs'."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0013",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "GCSE",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0013",
      "questionNumber": 13,
      "topic": "Programming languages and IDEs",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe how an interpreter translates a program.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0013-point-1",
          "description": "Translates and executes the code one line/statement at a time",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0013-point-2",
          "description": "Stops when it reaches an error / reports the error at that line; no executable is produced",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "An interpreter translates and runs one line at a time, stopping at the first error it finds. It does not create an executable file.",
      "examinerGuidance": [
        "One mark per valid point.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": [
        "Thinking an interpreter produces an executable."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0014",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "GCSE",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0014",
      "questionNumber": 14,
      "topic": "Programming languages and IDEs",
      "questionType": "state-identify",
      "commandWord": "identify",
      "question": "Identify three features of an IDE and explain how each helps a programmer.",
      "context": "",
      "marks": 6,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0014-point-1",
          "description": "Editor feature named e.g. syntax highlighting / auto-indent / auto-complete",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0014-point-2",
          "description": "Explanation: makes code easier to read / fewer typing errors",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0014-point-3",
          "description": "Error diagnostics / debugger feature e.g. breakpoints, stepping, watch window",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0014-point-4",
          "description": "Explanation: helps locate and fix errors",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0014-point-5",
          "description": "Run-time environment / translator",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0014-point-6",
          "description": "Explanation: code can be run and tested inside the IDE",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Syntax highlighting colours keywords so errors are easier to spot. Breakpoints pause the program so variable values can be checked. A built-in translator and run-time environment lets the programmer run and test the code without leaving the IDE.",
      "examinerGuidance": [
        "1 mark per feature, 1 per matching explanation. Three different features required."
      ],
      "commonMisconceptions": [
        "Naming the same feature twice in different words."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0015",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "GCSE",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0015",
      "questionNumber": 15,
      "topic": "Programming languages and IDEs",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain why an assembler is needed for programs written in assembly language.",
      "context": "",
      "marks": 2,
      "difficulty": "higher",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0015-point-1",
          "description": "The processor can only execute machine code (binary)",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0015-point-2",
          "description": "The assembler translates assembly mnemonics into machine code",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The CPU can only execute binary machine code, so an assembler converts each assembly mnemonic into its machine code equivalent.",
      "examinerGuidance": [
        "One mark per valid point.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": [
        "Saying an assembler 'compiles' high-level code."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0016",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "GCSE",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0016",
      "questionNumber": 16,
      "topic": "Programming languages and IDEs",
      "questionType": "compare",
      "commandWord": "compare",
      "question": "A student says: 'An interpreter is better when writing and testing a program.' Give two reasons to support this.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch9-0016-point-1",
          "description": "Errors are reported as soon as the line is reached so are easier to locate",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0016-point-2",
          "description": "Code can be run / tested without waiting for the whole program to compile / partial programs can be tested",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Errors are reported at the line they occur, making them easy to find, and the program can be tested immediately without compiling the whole thing.",
      "examinerGuidance": [
        "Any two valid reasons."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch9-0017",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "GCSE",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0017",
      "questionNumber": 17,
      "topic": "Programming languages and IDEs",
      "questionType": "state-identify",
      "commandWord": "state",
      "question": "State what is meant by 'machine code'.",
      "context": "",
      "marks": 1,
      "difficulty": "foundation",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0017-point-1",
          "description": "Binary instructions that the CPU can execute directly",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Machine code is binary instructions that the processor executes directly.",
      "examinerGuidance": [
        "One mark per valid point.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch9-0018",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "GCSE",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0018",
      "questionNumber": 18,
      "topic": "Programming languages and IDEs",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain why a program compiled for one type of processor may not run on a different type of processor.",
      "context": "",
      "marks": 2,
      "difficulty": "higher",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch9-0018-point-1",
          "description": "Machine code is specific to a processor's instruction set",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0018-point-2",
          "description": "Different processors have different instruction sets so the executable must be recompiled for the new processor",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "A compiled program is machine code for one instruction set. A processor with a different instruction set won't understand those instructions, so the source code must be recompiled for it.",
      "examinerGuidance": [
        "One mark per valid point.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": [
        "Thinking the operating system alone decides compatibility."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0019",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "A Level",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0019",
      "questionNumber": 19,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe two offences under the Computer Misuse Act 1990.",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0019-point-1",
          "description": "Unauthorised access to computer material",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0019-point-2",
          "description": "Example/description e.g. logging in with someone else's password",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0019-point-3",
          "description": "Unauthorised access with intent to commit or facilitate further offences / unauthorised modification of computer material",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0019-point-4",
          "description": "Description e.g. accessing an account to commit fraud / deleting or planting malware",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Unauthorised access to computer material, such as using another person's password. Unauthorised modification of computer material, such as spreading a virus that deletes files.",
      "examinerGuidance": [
        "1 mark for each offence, 1 for each description."
      ],
      "commonMisconceptions": [
        "Confusing the CMA with the Data Protection Act."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0020",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "A Level",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0020",
      "questionNumber": 20,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "A retailer uses customers' purchase history to build profiles for targeted advertising. Explain two ways the retailer must comply with data protection law (UK GDPR / Data Protection Act 2018).",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch9-0020-point-1",
          "description": "Must have a lawful basis / consent to process the data for advertising",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0020-point-2",
          "description": "Expansion e.g. customers told how data used, can opt out of direct marketing",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0020-point-3",
          "description": "Data must be kept secure / accurate / not kept longer than necessary / used only for the stated purpose",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0020-point-4",
          "description": "Expansion linked to profiles e.g. delete profiles of inactive customers, protect against breaches",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The retailer needs a lawful basis such as consent and must tell customers how their data is used, letting them opt out of marketing. It must also keep the profiles secure and up to date and delete them when no longer needed.",
      "examinerGuidance": [
        "Two principles, each with a linked expansion."
      ],
      "commonMisconceptions": [
        "Listing principles without applying them to the scenario."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0021",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "A Level",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0021",
      "questionNumber": 21,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "discuss",
      "commandWord": "discuss",
      "question": "Discuss the impact of automated decision-making (for example, AI deciding loan applications) on individuals and society. You should consider moral, ethical and legal issues.",
      "context": "",
      "marks": 9,
      "difficulty": "higher",
      "assessmentObjective": "AO3",
      "markScheme": [
        {
          "id": "catalogue-batch9-0021-point-1",
          "description": "Marked using the levels of response. Indicative content (not exhaustive): Speed and consistency of decisions; Bias in training data leading to unfair outcomes for some groups; Lack of transparency / explainability of decisions; Right to human review under data protection law; Accountability: who is responsible for a wrong decision; Job losses / changes for staff; Reduced cost / wider access to services; Balanced conclusion",
          "marks": 9
        }
      ],
      "levelDescriptors": [
        {
          "level": 3,
          "markRange": "7-9",
          "description": "Thorough knowledge; balanced discussion of moral, ethical and legal issues; well-supported conclusion."
        },
        {
          "level": 2,
          "markRange": "4-6",
          "description": "Reasonable knowledge; discussion with some balance; conclusion may be partly supported."
        },
        {
          "level": 1,
          "markRange": "1-3",
          "description": "Basic knowledge; limited discussion; mostly descriptive."
        }
      ],
      "modelAnswer": "A strong answer weighs benefits (speed, consistency, lower cost) against risks (biased data, opaque decisions, unclear accountability), refers to the right not to be subject to solely automated decisions, and reaches a justified conclusion.",
      "examinerGuidance": [
        "Levels of response. Level 3 (7-9): thorough, balanced discussion with clear conclusion. Level 2 (4-6): some discussion of both sides. Level 1 (1-3): limited points, mostly descriptive."
      ],
      "commonMisconceptions": [
        "Only describing what AI is."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0022",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "A Level",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0022",
      "questionNumber": 22,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain one environmental benefit and one environmental drawback of moving a company's servers to a large cloud data centre.",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch9-0022-point-1",
          "description": "Benefit: shared, efficiently cooled hardware / higher utilisation uses less energy overall",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0022-point-2",
          "description": "Expansion",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0022-point-3",
          "description": "Drawback: data centres consume large amounts of electricity / water for cooling",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0022-point-4",
          "description": "Expansion e.g. if powered by non-renewable sources increases emissions",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Cloud providers share hardware between many customers and run it at high utilisation with efficient cooling, so less energy is wasted than in many small server rooms. However, data centres still use huge amounts of electricity and water, which increases emissions if not from renewable sources.",
      "examinerGuidance": [
        "One mark per valid point.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch9-0023",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "A Level",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0023",
      "questionNumber": 23,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe what is meant by the 'digital divide' and give one way it can be reduced.",
      "context": "",
      "marks": 3,
      "difficulty": "foundation",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0023-point-1",
          "description": "Gap between those who have access to technology/internet and those who do not",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0023-point-2",
          "description": "Linked to income / location / age / education",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0023-point-3",
          "description": "Way to reduce e.g. subsidised devices or broadband, public access points, digital skills training",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The digital divide is the gap between people with good access to technology and the internet and those without, often due to income or location. Schemes giving low-cost devices and broadband can reduce it.",
      "examinerGuidance": [
        "One mark per valid point.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch9-0024",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "A Level",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0024",
      "questionNumber": 24,
      "topic": "Computational thinking",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain what is meant by abstraction and give one example of how it is used when designing a route-planning app.",
      "context": "",
      "marks": 3,
      "difficulty": "foundation",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch9-0024-point-1",
          "description": "Removing unnecessary detail / keeping only what is needed to solve the problem",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0024-point-2",
          "description": "Example of detail removed e.g. buildings, scenery, road surface",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0024-point-3",
          "description": "Example of detail kept/represented e.g. roads as edges with distances, junctions as nodes",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Abstraction removes details that are not needed. A route planner ignores buildings and scenery and models junctions as nodes and roads as weighted edges.",
      "examinerGuidance": [
        "One mark per valid point.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": [
        "Confusing abstraction with decomposition."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0025",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "A Level",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0025",
      "questionNumber": 25,
      "topic": "Computational thinking",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain how 'thinking ahead' can be applied when writing a function that searches a list.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch9-0025-point-1",
          "description": "Identify inputs needed e.g. the list and the search item",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0025-point-2",
          "description": "Identify outputs e.g. index found or -1 / False",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0025-point-3",
          "description": "Identify preconditions e.g. list must be sorted for binary search / list not empty",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Before writing it, the programmer decides the inputs (the list and target), the output (the index, or -1 if not found) and any preconditions, such as the list being sorted for a binary search.",
      "examinerGuidance": [
        "One mark per valid point.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch9-0026",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "A Level",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0026",
      "questionNumber": 26,
      "topic": "Computational thinking",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe what is meant by caching and give one drawback of using it.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0026-point-1",
          "description": "Storing instructions/data/results that have been used so they can be reused quickly",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0026-point-2",
          "description": "Example e.g. web browser stores pages / prefetching",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0026-point-3",
          "description": "Drawback: cached data may be out of date / extra memory / complex to implement",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Caching keeps recently used data, such as a web page, so it can be fetched quickly next time. A drawback is the cached copy might be out of date.",
      "examinerGuidance": [
        "One mark per valid point.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch9-0027",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "A Level",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0027",
      "questionNumber": 27,
      "topic": "Computational thinking",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain the purpose of preconditions in a subroutine and one benefit of stating them.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0027-point-1",
          "description": "Preconditions are requirements that must be true before the subroutine is called",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0027-point-2",
          "description": "e.g. a parameter must be a positive integer",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0027-point-3",
          "description": "Benefit: subroutine does not need extra checks / easier to reuse / documents how to use it correctly",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Preconditions state what must be true before a subroutine is called, such as a list being non-empty. Stating them means the subroutine can rely on them, keeping it shorter and making it easier to reuse safely.",
      "examinerGuidance": [
        "One mark per valid point.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch9-0028",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "A Level",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0028",
      "questionNumber": 28,
      "topic": "Computational thinking",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe how decomposition would be used to design a program that runs a school's online library system.",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch9-0028-point-1",
          "description": "Breaking the problem into smaller sub-problems",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0028-point-2",
          "description": "Sub-problem e.g. user login / account management",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0028-point-3",
          "description": "Sub-problem e.g. search catalogue / borrowing and returns",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0028-point-4",
          "description": "Each sub-problem can be developed and tested separately / by different programmers",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The system would be broken into parts such as logging in, searching the catalogue, borrowing and returning books, and fines. Each part can be coded and tested separately, possibly by different team members.",
      "examinerGuidance": [
        "1 for definition, up to 2 for relevant sub-problems, 1 for benefit."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch9-0029",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "A Level",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0029",
      "questionNumber": 29,
      "topic": "Computational thinking",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain the difference between thinking procedurally and thinking logically.",
      "context": "",
      "marks": 4,
      "difficulty": "higher",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0029-point-1",
          "description": "Thinking procedurally: identifying the steps / components and the order they must happen in",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0029-point-2",
          "description": "Expansion e.g. sub-procedures that make up the solution",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0029-point-3",
          "description": "Thinking logically: identifying the points where decisions are made",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0029-point-4",
          "description": "Expansion e.g. the conditions that affect the outcome / which branch is taken",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Thinking procedurally means breaking the solution into steps and putting them in order. Thinking logically means identifying the decision points and the conditions that decide which path the program takes.",
      "examinerGuidance": [
        "One mark per valid point.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch9-0030",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "A Level",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0030",
      "questionNumber": 30,
      "topic": "Computational thinking",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain what is meant by concurrent processing and give one reason it may not speed up a program.",
      "context": "",
      "marks": 3,
      "difficulty": "higher",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0030-point-1",
          "description": "More than one task is being processed / making progress at the same time (overlapping)",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0030-point-2",
          "description": "e.g. multiple threads or processors",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0030-point-3",
          "description": "Reason: tasks depend on each other's results / shared resource causes waiting / overhead of coordinating",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Concurrent processing means several tasks are in progress at the same time, for example on different threads. It may not help if tasks depend on each other's results or must wait for a shared resource.",
      "examinerGuidance": [
        "One mark per valid point.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": [
        "Treating concurrent and parallel as always identical."
      ]
    }
  },
  {
    "key": "catalogue-batch9-0031",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "A Level",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0031",
      "questionNumber": 31,
      "topic": "Computational thinking",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "A program for a game must reuse a pre-built physics engine. Describe two advantages of using reusable program components.",
      "context": "",
      "marks": 4,
      "difficulty": "foundation",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch9-0031-point-1",
          "description": "Saves development time",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0031-point-2",
          "description": "Expansion e.g. no need to write physics code from scratch",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0031-point-3",
          "description": "Components are already tested so are more reliable",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0031-point-4",
          "description": "Expansion e.g. fewer bugs in the game's physics",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Reusing the physics engine saves time because the code doesn't need writing again, and it is already tested so is likely to be more reliable than new code.",
      "examinerGuidance": [
        "One mark per valid point.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch9-0032",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "A Level",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0032",
      "questionNumber": 32,
      "topic": "Computational thinking",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain how abstraction is used when a programmer uses a queue data structure provided by a library.",
      "context": "",
      "marks": 2,
      "difficulty": "higher",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch9-0032-point-1",
          "description": "The programmer uses operations such as enqueue/dequeue without knowing how they are implemented",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0032-point-2",
          "description": "Implementation details (e.g. array or linked list, pointers) are hidden",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The programmer only needs the queue's interface (enqueue, dequeue, isEmpty). How it is implemented, for example as a circular array with pointers, is hidden.",
      "examinerGuidance": [
        "One mark per valid point.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch9-0033",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "A Level",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0033",
      "questionNumber": 33,
      "topic": "Computational thinking",
      "questionType": "state-identify",
      "commandWord": "identify",
      "question": "A satnav system is being designed. Identify two inputs and one output the system needs, and one precondition for calculating a route.",
      "context": "",
      "marks": 4,
      "difficulty": "foundation",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch9-0033-point-1",
          "description": "Input e.g. destination",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0033-point-2",
          "description": "Input e.g. current GPS location / map data / route preferences",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0033-point-3",
          "description": "Output e.g. route / directions / estimated arrival time",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0033-point-4",
          "description": "Precondition e.g. GPS signal available / destination exists on map",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Inputs: destination and current GPS location. Output: turn-by-turn directions. Precondition: a GPS signal must be available.",
      "examinerGuidance": [
        "One mark per valid point.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch9-0034",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "A Level",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0034",
      "questionNumber": 34,
      "topic": "Computational thinking",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe what is meant by backtracking as a problem-solving strategy, using an example.",
      "context": "",
      "marks": 3,
      "difficulty": "higher",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0034-point-1",
          "description": "Methodically trying a path / sequence of choices",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0034-point-2",
          "description": "When a path fails / reaches a dead end, return to the last decision point and try another option",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0034-point-3",
          "description": "Example e.g. solving a maze / depth-first search / sudoku solver",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Backtracking explores one path of choices; if it fails it goes back to the most recent decision point and tries a different option, as when solving a maze.",
      "examinerGuidance": [
        "One mark per valid point.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch9-0035",
    "sourceId": "cs-master-batch9",
    "sourceTitle": "CS Master unit coverage batch",
    "qualification": "A Level",
    "examBoard": "OCR",
    "question": {
      "id": "catalogue-batch9-0035",
      "questionNumber": 35,
      "topic": "Computational thinking",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain the difference between visualisation and abstraction, with an example of visualisation.",
      "context": "",
      "marks": 3,
      "difficulty": "higher",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch9-0035-point-1",
          "description": "Visualisation: presenting data/a problem visually to make it easier to understand",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0035-point-2",
          "description": "Example e.g. a graph/tree diagram/flowchart",
          "marks": 1
        },
        {
          "id": "catalogue-batch9-0035-point-3",
          "description": "Abstraction removes detail, visualisation changes how it is represented",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Visualisation presents information visually so it is easier to understand, such as drawing a binary tree, whereas abstraction removes unnecessary detail.",
      "examinerGuidance": [
        "One mark per valid point.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  }
];
