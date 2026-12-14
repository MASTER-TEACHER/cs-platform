import type { BankQuestion } from "./bankUtilities";

/**
 * CS Master Batch 10: all-boards unit coverage. Original exam-style questions
 * that bring every AQA (8525, 7517) and Edexcel (1CP2, International A Level
 * YCP01) unit to at least 10 questions. No exam board question text is
 * reproduced.
 */
export const batch10Questions: BankQuestion[] = [
  {
    "key": "catalogue-batch10-0001",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0001",
      "questionNumber": 1,
      "topic": "Computer networks",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain one advantage and one disadvantage of a wired network compared with a wireless network.",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0001-point-1",
          "description": "Advantage: faster / more reliable / less interference",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0001-point-2",
          "description": "Expansion e.g. suited to large file transfers",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0001-point-3",
          "description": "Disadvantage: devices are less mobile / cabling is expensive or disruptive to install",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0001-point-4",
          "description": "Expansion e.g. users cannot move between rooms",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Wired networks are usually faster and suffer less interference, which suits large transfers. However, cables cost more to install and devices cannot move around freely.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0002",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0002",
      "questionNumber": 2,
      "topic": "Computer networks",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe the purpose of the TCP/IP model's transport layer.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0002-point-1",
          "description": "Splits data into packets / segments and reassembles them",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0002-point-2",
          "description": "Ensures reliable delivery e.g. error checking, resending lost packets / manages ports",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The transport layer splits data into segments, numbers them so they can be reassembled, and checks they all arrive, requesting any that are lost.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0003",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0003",
      "questionNumber": 3,
      "topic": "Computer networks",
      "questionType": "state-identify",
      "commandWord": "state",
      "question": "State the protocol used to (a) send email to a mail server and (b) securely transfer web pages.",
      "context": "",
      "marks": 2,
      "difficulty": "foundation",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0003-point-1",
          "description": "SMTP",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0003-point-2",
          "description": "HTTPS",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "(a) SMTP (b) HTTPS",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0004",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0004",
      "questionNumber": 4,
      "topic": "Cybersecurity",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe what is meant by social engineering and give one example.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0004-point-1",
          "description": "Manipulating / tricking people into giving away information or access",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0004-point-2",
          "description": "Exploits human weakness rather than technical weakness",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0004-point-3",
          "description": "Example e.g. phishing email, blagging phone call, shouldering",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Social engineering tricks people into revealing information or giving access, targeting human trust rather than software flaws, for example a phishing email pretending to be a bank.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0005",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0005",
      "questionNumber": 5,
      "topic": "Cybersecurity",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain how penetration testing helps protect an organisation's network.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0005-point-1",
          "description": "Authorised attempt to attack / find weaknesses in a system",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0005-point-2",
          "description": "Identifies vulnerabilities before criminals exploit them",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0005-point-3",
          "description": "Results are used to fix / patch the weaknesses",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Penetration testers are authorised to attack the system to find weaknesses. The organisation can then fix those vulnerabilities before real attackers find them.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0006",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0006",
      "questionNumber": 6,
      "topic": "Cybersecurity",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain why biometric authentication may be more secure than a password.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0006-point-1",
          "description": "Biometric data is unique to the person / cannot be guessed",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0006-point-2",
          "description": "Cannot easily be shared, forgotten or stolen like a password",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Biometrics such as fingerprints are unique and cannot be guessed, shared or forgotten in the way passwords can.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0007",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0007",
      "questionNumber": 7,
      "topic": "Cybersecurity",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe two ways an organisation can reduce the risk of malware infection.",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0007-point-1",
          "description": "Install and update anti-malware software",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0007-point-2",
          "description": "Expansion: detects/quarantines known malware",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0007-point-3",
          "description": "Keep the operating system and software patched / updated",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0007-point-4",
          "description": "Expansion: removes vulnerabilities malware exploits (or: staff training / restrict downloads, with expansion)",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Use anti-malware software, kept up to date, to detect and remove threats. Install software updates promptly so known vulnerabilities are closed.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0008",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0008",
      "questionNumber": 8,
      "topic": "Databases and SQL",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain what is meant by a primary key and why each table needs one.",
      "context": "",
      "marks": 2,
      "difficulty": "foundation",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0008-point-1",
          "description": "A field that uniquely identifies each record",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0008-point-2",
          "description": "Allows records to be found / linked without ambiguity / no duplicates",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "A primary key is a field whose value is unique for every record, so each record can be identified and linked to other tables.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0009",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0009",
      "questionNumber": 9,
      "topic": "Databases and SQL",
      "questionType": "code-completion",
      "commandWord": "write",
      "question": "A table Pupils has fields PupilID, Surname, Form and Age. Write an SQL query to show the Surname of every pupil in form 10B, in alphabetical order.",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch10-0009-point-1",
          "description": "SELECT Surname",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0009-point-2",
          "description": "FROM Pupils",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0009-point-3",
          "description": "WHERE Form = '10B'",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0009-point-4",
          "description": "ORDER BY Surname (ASC)",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "SELECT Surname FROM Pupils WHERE Form = '10B' ORDER BY Surname ASC",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0010",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0010",
      "questionNumber": 10,
      "topic": "Databases and SQL",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain what a foreign key is, using an example.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0010-point-1",
          "description": "A field in one table that is the primary key in another table",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0010-point-2",
          "description": "Example e.g. TeacherID in a Classes table linking to Teachers",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "A foreign key is a field in one table that matches the primary key of another table, such as TeacherID in Classes linking to the Teachers table.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0011",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0011",
      "questionNumber": 11,
      "topic": "Databases and SQL",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain one problem caused by data redundancy in a flat-file database and how a relational database avoids it.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0011-point-1",
          "description": "Same data stored many times / repeated",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0011-point-2",
          "description": "Leads to inconsistency when one copy is updated and others are not / wastes storage",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0011-point-3",
          "description": "Relational database stores data once in separate linked tables",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Storing the same data repeatedly wastes space and can lead to inconsistencies if only one copy is changed. A relational database stores each fact once in its own table and links tables with keys.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0012",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0012",
      "questionNumber": 12,
      "topic": "Databases and SQL",
      "questionType": "code-completion",
      "commandWord": "write",
      "question": "Write an SQL statement to change the Age of the pupil with PupilID 1042 to 15 in the table Pupils.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch10-0012-point-1",
          "description": "UPDATE Pupils",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0012-point-2",
          "description": "SET Age = 15",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0012-point-3",
          "description": "WHERE PupilID = 1042",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "UPDATE Pupils SET Age = 15 WHERE PupilID = 1042",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0013",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0013",
      "questionNumber": 13,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe two environmental impacts of the manufacture and disposal of digital devices.",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0013-point-1",
          "description": "Mining raw materials / rare metals damages habitats / uses energy",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0013-point-2",
          "description": "Expansion",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0013-point-3",
          "description": "E-waste may be dumped / toxic substances leak into soil and water",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0013-point-4",
          "description": "Expansion e.g. shipped to countries without safe recycling",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Mining the metals used in devices damages landscapes and uses lots of energy. Discarded devices become e-waste that can release toxic chemicals if not recycled safely.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0014",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0014",
      "questionNumber": 14,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain one way the Data Protection Act 2018 protects people whose personal data is held by an organisation.",
      "context": "",
      "marks": 2,
      "difficulty": "foundation",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0014-point-1",
          "description": "Named principle/right e.g. data must be kept secure / accurate / used only for stated purpose / right to see data",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0014-point-2",
          "description": "Explanation of how this protects the individual",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Organisations must keep personal data secure, which reduces the risk of it being stolen and misused.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0015",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0015",
      "questionNumber": 15,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "A shop installs CCTV with facial recognition. Explain one ethical concern this raises.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0015-point-1",
          "description": "Concern e.g. invasion of privacy / consent / bias or misidentification",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0015-point-2",
          "description": "Explanation linked to customers",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Customers are identified without having agreed to it, which is an invasion of privacy, and the system may wrongly identify innocent people.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0016",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0016",
      "questionNumber": 16,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "discuss",
      "commandWord": "discuss",
      "question": "Discuss the impact of self-driving cars on society. Consider ethical, legal and environmental issues.",
      "context": "",
      "marks": 6,
      "difficulty": "higher",
      "assessmentObjective": "AO3",
      "markScheme": [
        {
          "id": "catalogue-batch10-0016-point-1",
          "description": "Marked using the levels of response. Indicative content (not exhaustive): Safety: fewer accidents caused by human error vs software failure; Legal: who is liable in a crash; Ethical: decisions in unavoidable accidents; Jobs: drivers may lose work; Environmental: smoother driving reduces fuel use / more car use could increase emissions; Accessibility for people who cannot drive; Balanced conclusion",
          "marks": 6
        }
      ],
      "levelDescriptors": [
        {
          "level": 3,
          "markRange": "5-6",
          "description": "Thorough knowledge applied to the context; balanced discussion with a well-supported conclusion."
        },
        {
          "level": 2,
          "markRange": "3-4",
          "description": "Reasonable knowledge; some discussion of both sides; conclusion partly supported."
        },
        {
          "level": 1,
          "markRange": "1-2",
          "description": "Basic knowledge; limited, mostly descriptive points."
        }
      ],
      "modelAnswer": "A strong answer weighs safety and accessibility benefits against liability, ethics of crash decisions, job losses and mixed environmental effects, then reaches a conclusion.",
      "examinerGuidance": [
        "Use the levels of response; credit any valid indicative content."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0017",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0017",
      "questionNumber": 17,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "state-identify",
      "commandWord": "state",
      "question": "State what the Computer Misuse Act 1990 makes illegal. Give two offences.",
      "context": "",
      "marks": 2,
      "difficulty": "foundation",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0017-point-1",
          "description": "Unauthorised access to computer material",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0017-point-2",
          "description": "Unauthorised access with intent to commit further offences / unauthorised modification of material",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Unauthorised access to computer material; unauthorised modification of computer material.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0018",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0018",
      "questionNumber": 18,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain why copyright law is important for software developers.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0018-point-1",
          "description": "Protects their work from being copied / distributed without permission",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0018-point-2",
          "description": "So they can earn money / be credited for their work",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Copyright stops others copying or selling the software without permission, so developers can be paid for their work.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0019",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0019",
      "questionNumber": 19,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain how wearable technology that records location raises privacy issues.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0019-point-1",
          "description": "Location data reveals personal routines / where someone lives",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0019-point-2",
          "description": "Data may be shared with third parties / hacked without the user's knowledge",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Location records reveal where someone lives and goes, and this data could be sold, shared or stolen without the user realising.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0020",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0020",
      "questionNumber": 20,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe two ways cloud storage can affect the environment.",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0020-point-1",
          "description": "Data centres use large amounts of electricity",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0020-point-2",
          "description": "Expansion e.g. for servers and cooling, emissions if non-renewable",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0020-point-3",
          "description": "Shared servers can be more efficient than many local servers",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0020-point-4",
          "description": "Expansion e.g. fewer devices manufactured / higher utilisation",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Data centres use a lot of electricity for servers and cooling. However, sharing efficient servers can use less energy overall than many organisations running their own.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0021",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0021",
      "questionNumber": 21,
      "topic": "Algorithms",
      "questionType": "state-identify",
      "commandWord": "state",
      "question": "State the time complexity of a binary search and explain why.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0021-point-1",
          "description": "O(log n)",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0021-point-2",
          "description": "Each comparison halves the remaining search space",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0021-point-3",
          "description": "So the number of comparisons grows with log2 of n",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "O(log n): each step halves the data still to be searched.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0022",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0022",
      "questionNumber": 22,
      "topic": "Algorithms",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe how a merge sort sorts a list.",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0022-point-1",
          "description": "List repeatedly split into halves until each sub-list has one item",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0022-point-2",
          "description": "Pairs of sub-lists are merged",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0022-point-3",
          "description": "Merging compares the front items and takes the smaller each time",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0022-point-4",
          "description": "Repeated until one sorted list remains",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The list is split until each part has one item. Neighbouring lists are merged by repeatedly taking the smaller front item, until one sorted list remains.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0023",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0023",
      "questionNumber": 23,
      "topic": "Algorithms",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain why Dijkstra's algorithm cannot be used reliably on a graph with negative edge weights.",
      "context": "",
      "marks": 2,
      "difficulty": "higher",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0023-point-1",
          "description": "Dijkstra's assumes once a node is visited its shortest distance is final",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0023-point-2",
          "description": "A negative edge found later could reduce that distance, giving a wrong result",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Dijkstra's fixes a node's distance when it is visited; a later negative edge could have produced a shorter path, so results may be wrong.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0024",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0024",
      "questionNumber": 24,
      "topic": "Algorithms",
      "questionType": "compare",
      "commandWord": "compare",
      "question": "Compare depth-first and breadth-first traversal of a graph, including the data structure each uses.",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch10-0024-point-1",
          "description": "Depth-first explores as far as possible along a branch before backtracking",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0024-point-2",
          "description": "Depth-first uses a stack / recursion",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0024-point-3",
          "description": "Breadth-first visits all neighbours of a node before moving further away",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0024-point-4",
          "description": "Breadth-first uses a queue",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Depth-first goes deep along one branch then backtracks, using a stack. Breadth-first visits all neighbours level by level, using a queue.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0025",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0025",
      "questionNumber": 25,
      "topic": "Algorithms",
      "questionType": "state-identify",
      "commandWord": "state",
      "question": "State the order nodes are visited in an in-order traversal of a binary search tree and what this produces.",
      "context": "",
      "marks": 2,
      "difficulty": "foundation",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0025-point-1",
          "description": "Left subtree, root, right subtree",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0025-point-2",
          "description": "Produces the items in ascending / sorted order",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Left, root, right; it outputs the values in ascending order.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0026",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0026",
      "questionNumber": 26,
      "topic": "Algorithms",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain the purpose of the heuristic in the A* algorithm.",
      "context": "",
      "marks": 2,
      "difficulty": "higher",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0026-point-1",
          "description": "Estimates the cost from a node to the goal",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0026-point-2",
          "description": "Guides search towards the goal so fewer nodes are explored than Dijkstra's",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The heuristic estimates the remaining distance to the goal, so A* explores the most promising nodes first and usually examines fewer nodes.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0027",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0027",
      "questionNumber": 27,
      "topic": "Data representation",
      "questionType": "calculation",
      "commandWord": "calculate",
      "question": "Represent -45 as an 8-bit two's complement binary integer.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch10-0027-point-1",
          "description": "45 = 00101101 (or correct method)",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0027-point-2",
          "description": "11010011",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "45 = 00101101; invert to 11010010 and add 1: 11010011.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0028",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0028",
      "questionNumber": 28,
      "topic": "Data representation",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain why a floating-point number is normalised.",
      "context": "",
      "marks": 2,
      "difficulty": "higher",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0028-point-1",
          "description": "Maximises precision for a given number of mantissa bits",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0028-point-2",
          "description": "Gives each number a unique representation",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Normalising removes leading redundant bits so the mantissa holds as many significant bits as possible, and each value has one representation.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0029",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0029",
      "questionNumber": 29,
      "topic": "Data representation",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe how a parity bit is used to detect errors in transmission.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0029-point-1",
          "description": "An extra bit is added so the number of 1s is even (or odd)",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0029-point-2",
          "description": "The receiver counts the 1s",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0029-point-3",
          "description": "If the parity does not match an error is detected (cannot detect two-bit errors)",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "An extra bit makes the count of 1s even (even parity). The receiver recounts; an odd count shows an error occurred.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0030",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0030",
      "questionNumber": 30,
      "topic": "Data representation",
      "questionType": "calculation",
      "commandWord": "calculate",
      "question": "Calculate the file size, in kilobytes, of a 30-second mono sound recording sampled at 8 000 Hz with 16-bit resolution. Show your working.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch10-0030-point-1",
          "description": "8000 x 16 x 30 = 3 840 000 bits",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0030-point-2",
          "description": "/ 8 = 480 000 bytes",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0030-point-3",
          "description": "/ 1000 = 480 kB",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "8000 x 16 x 30 = 3 840 000 bits = 480 000 bytes = 480 kB.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0031",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0031",
      "questionNumber": 31,
      "topic": "Data representation",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain how a Vernam cipher achieves perfect security.",
      "context": "",
      "marks": 3,
      "difficulty": "higher",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0031-point-1",
          "description": "The key is truly random",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0031-point-2",
          "description": "The key is at least as long as the message and used only once",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0031-point-3",
          "description": "Each character is XORed with the key so ciphertext gives no information about plaintext / any plaintext is equally likely",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "A one-time pad uses a truly random key as long as the message, used once. XORing gives ciphertext from which every plaintext is equally likely.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0032",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0032",
      "questionNumber": 32,
      "topic": "Operating systems",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain the role of the operating system in hiding the complexities of the hardware from the user.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0032-point-1",
          "description": "Provides an interface / abstraction over the hardware",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0032-point-2",
          "description": "Manages resources (processor, memory, I/O) so users/programs need not control hardware directly",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The OS provides an abstraction layer, managing the processor, memory and devices so programs can use them without controlling hardware directly.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0033",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0033",
      "questionNumber": 33,
      "topic": "Operating systems",
      "questionType": "compare",
      "commandWord": "compare",
      "question": "Describe the differences between a compiler, an interpreter and an assembler.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch10-0033-point-1",
          "description": "Compiler translates whole high-level program into object code before running",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0033-point-2",
          "description": "Interpreter translates and executes high-level code line by line",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0033-point-3",
          "description": "Assembler translates assembly language into machine code (one-to-one)",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "A compiler translates the whole program first; an interpreter translates and runs it a line at a time; an assembler converts assembly mnemonics to machine code.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0034",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0034",
      "questionNumber": 34,
      "topic": "Operating systems",
      "questionType": "calculation",
      "commandWord": "calculate",
      "question": "Simplify the Boolean expression A.B + A.NOT B.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch10-0034-point-1",
          "description": "Factorise: A.(B + NOT B)",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0034-point-2",
          "description": "= A",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "A.B + A.¬B = A.(B + ¬B) = A.1 = A",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0035",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0035",
      "questionNumber": 35,
      "topic": "Operating systems",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe the purpose of a D-type flip-flop.",
      "context": "",
      "marks": 2,
      "difficulty": "higher",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0035-point-1",
          "description": "Stores one bit / acts as a memory unit",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0035-point-2",
          "description": "Output takes the value of the D input on the clock edge and holds it until the next edge",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "A D-type flip-flop stores one bit: on each clock edge the output copies D and holds it until the next edge.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0036",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0036",
      "questionNumber": 36,
      "topic": "Computer organisation",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe the role of the address bus and the data bus in a computer system.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0036-point-1",
          "description": "Address bus carries memory addresses from the processor (one direction)",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0036-point-2",
          "description": "Data bus carries data between processor, memory and I/O (two directions)",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The address bus carries addresses from the CPU to memory; the data bus carries data both ways between CPU, memory and I/O.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0037",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0037",
      "questionNumber": 37,
      "topic": "Computer organisation",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain how increasing the width of the data bus can improve performance.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0037-point-1",
          "description": "More bits transferred in one operation",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0037-point-2",
          "description": "Fewer transfers needed / larger word size processed at once",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "A wider data bus moves more bits per transfer, so fewer transfers are needed.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0038",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0038",
      "questionNumber": 38,
      "topic": "Computer organisation",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe the stored program concept.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0038-point-1",
          "description": "Program instructions and data are stored together in main memory",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0038-point-2",
          "description": "Instructions are fetched and executed serially by the processor",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Instructions and data are held in main memory and the processor fetches and executes the instructions one after another.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0039",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0039",
      "questionNumber": 39,
      "topic": "Computer organisation",
      "questionType": "compare",
      "commandWord": "compare",
      "question": "Compare Von Neumann and Harvard architectures.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch10-0039-point-1",
          "description": "Von Neumann uses shared memory / bus for instructions and data",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0039-point-2",
          "description": "Harvard has separate memories / buses for instructions and data",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0039-point-3",
          "description": "Harvard allows simultaneous fetch of instruction and data, so used in embedded/DSP systems",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Von Neumann shares one memory and bus for instructions and data. Harvard separates them so an instruction and data can be fetched at the same time, useful in embedded systems.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0040",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0040",
      "questionNumber": 40,
      "topic": "Computer organisation",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain what an interrupt is and what the processor does when it receives one.",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0040-point-1",
          "description": "A signal that a device/program needs attention",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0040-point-2",
          "description": "At the end of the current fetch-execute cycle the processor checks for interrupts",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0040-point-3",
          "description": "Current register contents saved (on the stack)",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0040-point-4",
          "description": "Interrupt service routine runs, then registers restored and original program resumes",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "An interrupt is a signal needing attention. After the current instruction the CPU saves its registers, runs the interrupt service routine, then restores the registers and resumes.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0041",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0041",
      "questionNumber": 41,
      "topic": "Computer organisation",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain the difference between immediate and direct addressing, using LDR R0, #5 and LDR R0, 5 as examples.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0041-point-1",
          "description": "Immediate: the operand is the value itself, so R0 = 5",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0041-point-2",
          "description": "Direct: the operand is a memory address, so R0 = contents of address 5",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "#5 loads the value 5; 5 loads the contents of memory location 5.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0042",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0042",
      "questionNumber": 42,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain how the Regulation of Investigatory Powers Act 2000 affects internet service providers.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0042-point-1",
          "description": "ISPs can be required to provide access to customers' communications / data to authorised bodies",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0042-point-2",
          "description": "Must help with interception / install equipment / keep this secret",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "RIPA lets authorised bodies require ISPs to hand over or help intercept communications, and the ISP must not reveal this.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0043",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0043",
      "questionNumber": 43,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "discuss",
      "commandWord": "discuss",
      "question": "Discuss the moral and ethical issues raised when software engineers build systems that collect large amounts of personal data.",
      "context": "",
      "marks": 9,
      "difficulty": "higher",
      "assessmentObjective": "AO3",
      "markScheme": [
        {
          "id": "catalogue-batch10-0043-point-1",
          "description": "Marked using the levels of response. Indicative content (not exhaustive): Engineers' power and responsibility over what is collected; Consent and transparency; Risk of breaches / security; Profiling and discrimination / bias; Benefits e.g. better services, health research; Legal compliance (DPA/GDPR); Who should decide: engineers, companies, governments; Balanced conclusion",
          "marks": 9
        }
      ],
      "levelDescriptors": [
        {
          "level": 3,
          "markRange": "7-9",
          "description": "Thorough knowledge applied to the context; balanced discussion with a well-supported conclusion."
        },
        {
          "level": 2,
          "markRange": "4-6",
          "description": "Reasonable knowledge; some discussion of both sides; conclusion partly supported."
        },
        {
          "level": 1,
          "markRange": "1-3",
          "description": "Basic knowledge; limited, mostly descriptive points."
        }
      ],
      "modelAnswer": "Strong answers weigh the power engineers hold against users' privacy, consider consent, misuse and bias, recognise real benefits, and conclude on where responsibility lies.",
      "examinerGuidance": [
        "Use the levels of response; credit any valid indicative content."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0044",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0044",
      "questionNumber": 44,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain why it is difficult to legislate effectively for new computing technologies.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0044-point-1",
          "description": "Technology changes faster than laws can be passed",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0044-point-2",
          "description": "Internet crosses borders / different countries' laws",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0044-point-3",
          "description": "Lawmakers may lack technical understanding / unforeseen uses",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Technology moves faster than legislation, operates across borders with different laws, and is often poorly understood by lawmakers.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0045",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0045",
      "questionNumber": 45,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Describe one benefit and one risk of using algorithms to make decisions about job applications.",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0045-point-1",
          "description": "Benefit: fast / consistent / can process many applications",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0045-point-2",
          "description": "Expansion",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0045-point-3",
          "description": "Risk: bias in training data leads to unfair decisions",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0045-point-4",
          "description": "Expansion e.g. hard to explain or challenge decision",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Algorithms can screen many applications quickly and consistently, but if trained on biased past decisions they may discriminate in ways that are hard to challenge.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0046",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0046",
      "questionNumber": 46,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain what is meant by the term 'digital divide' and one consequence of it.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0046-point-1",
          "description": "Gap between those with and without access to digital technology / skills",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0046-point-2",
          "description": "Consequence e.g. reduced access to education, jobs or services",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The digital divide is unequal access to technology and skills; those without can miss out on education, jobs and services.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0047",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0047",
      "questionNumber": 47,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain one way that the ability to store and search large amounts of personal data has changed how organisations behave.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0047-point-1",
          "description": "E.g. targeted advertising / profiling customers",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0047-point-2",
          "description": "Explanation e.g. data used to predict and influence behaviour",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Organisations profile customers from their data to target adverts and predict behaviour.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0048",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0048",
      "questionNumber": 48,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain the purpose of the Copyright, Designs and Patents Act 1988 in relation to software.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0048-point-1",
          "description": "Software is protected as a literary work / creator owns the rights",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0048-point-2",
          "description": "Illegal to copy, distribute or modify without permission",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "It gives the creator rights over their software, making unauthorised copying or distribution illegal.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0049",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0049",
      "questionNumber": 49,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Describe two ways computing can have a positive environmental impact.",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0049-point-1",
          "description": "Smart systems reduce energy use e.g. smart heating",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0049-point-2",
          "description": "Expansion",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0049-point-3",
          "description": "Modelling / monitoring climate or pollution",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0049-point-4",
          "description": "Expansion e.g. better decisions / video conferencing reduces travel",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Smart heating and lighting reduce energy waste, and video conferencing cuts travel emissions.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0050",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0050",
      "questionNumber": 50,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain why encryption that cannot be broken by governments is controversial.",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0050-point-1",
          "description": "Protects privacy and security of individuals / businesses",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0050-point-2",
          "description": "Prevents criminals / hackers reading data",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0050-point-3",
          "description": "Criminals and terrorists can also communicate without detection",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0050-point-4",
          "description": "Governments argue they need lawful access; backdoors would weaken security for all",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Strong encryption protects everyone's privacy and security, but also hides criminal communications; adding government access would weaken security for everyone.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0051",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0051",
      "questionNumber": 51,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain one way automation and artificial intelligence may change employment.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0051-point-1",
          "description": "Some jobs replaced e.g. routine tasks",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0051-point-2",
          "description": "New jobs created / skills needed change",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Routine jobs may be automated away while new roles needing technical skills are created.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0052",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0052",
      "questionNumber": 52,
      "topic": "Networking",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain how a subnet mask is used to decide whether a destination is on the same network.",
      "context": "",
      "marks": 3,
      "difficulty": "higher",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0052-point-1",
          "description": "Subnet mask is ANDed with the source and destination IP addresses",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0052-point-2",
          "description": "This gives the network identifier of each",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0052-point-3",
          "description": "If the network IDs match the destination is local; otherwise the packet goes to the router / gateway",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The host ANDs both IP addresses with the subnet mask; equal results mean the same network, otherwise the packet is sent to the gateway.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0053",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0053",
      "questionNumber": 53,
      "topic": "Networking",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe how CSMA/CA with RTS/CTS reduces collisions on a wireless network.",
      "context": "",
      "marks": 4,
      "difficulty": "higher",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0053-point-1",
          "description": "Device listens to check the channel is idle before sending",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0053-point-2",
          "description": "If busy waits a random time",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0053-point-3",
          "description": "Sends Request To Send; access point replies Clear To Send",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0053-point-4",
          "description": "Other devices hear CTS and wait, so only one transmits",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "A node checks the channel is free, waiting a random time if not. It sends RTS; the access point replies CTS, telling other nodes to wait.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0054",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0054",
      "questionNumber": 54,
      "topic": "Networking",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain the role of a digital certificate in secure web communication.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0054-point-1",
          "description": "Issued by a certificate authority",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0054-point-2",
          "description": "Verifies the server's identity / binds its public key to its identity",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0054-point-3",
          "description": "Browser uses the public key to set up encrypted connection, preventing impersonation",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "A certificate authority signs a certificate binding the site's public key to its identity, so the browser can trust the key used to set up encryption.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0055",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0055",
      "questionNumber": 55,
      "topic": "Databases",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain what it means for a database to be in third normal form.",
      "context": "",
      "marks": 3,
      "difficulty": "higher",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0055-point-1",
          "description": "It is in second normal form (no partial dependencies, atomic data)",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0055-point-2",
          "description": "No non-key attribute depends on another non-key attribute / no transitive dependencies",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0055-point-3",
          "description": "Every non-key attribute depends on the key, the whole key and nothing but the key",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "3NF: in 2NF and with no transitive dependencies, so every non-key attribute depends only on the whole key.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0056",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0056",
      "questionNumber": 56,
      "topic": "Databases",
      "questionType": "code-completion",
      "commandWord": "write",
      "question": "Tables Customer(CustomerID, Name) and Order(OrderID, CustomerID, Total). Write an SQL query to list each customer's Name with the Total of each of their orders over 50.",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch10-0056-point-1",
          "description": "SELECT Customer.Name, Order.Total",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0056-point-2",
          "description": "FROM Customer, Order / JOIN",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0056-point-3",
          "description": "WHERE Customer.CustomerID = Order.CustomerID (or ON ...)",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0056-point-4",
          "description": "AND Order.Total > 50",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "SELECT Customer.Name, Order.Total FROM Customer JOIN Order ON Customer.CustomerID = Order.CustomerID WHERE Order.Total > 50",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0057",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0057",
      "questionNumber": 57,
      "topic": "Databases",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain how record locking prevents a problem when two users edit the same record.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0057-point-1",
          "description": "Problem: lost update - both read the record and one change overwrites the other",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0057-point-2",
          "description": "When one user accesses the record it is locked",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0057-point-3",
          "description": "Others cannot edit until it is released",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Without locking, two simultaneous edits cause a lost update. Locking the record while one user edits it stops others changing it until released.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0058",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0058",
      "questionNumber": 58,
      "topic": "Databases",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe what is meant by referential integrity.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0058-point-1",
          "description": "Every foreign key value must match an existing primary key value",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0058-point-2",
          "description": "So records cannot be deleted/changed in a way that leaves orphaned records",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Referential integrity ensures foreign keys always refer to existing records, preventing orphaned records.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0059",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0059",
      "questionNumber": 59,
      "topic": "Databases",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain one advantage of a client-server database over each user having their own copy.",
      "context": "",
      "marks": 2,
      "difficulty": "foundation",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0059-point-1",
          "description": "Single shared copy so data is consistent / up to date",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0059-point-2",
          "description": "Server controls access, security and concurrent updates",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Everyone uses one central copy, so data stays consistent and the server can manage security and simultaneous updates.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0060",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0060",
      "questionNumber": 60,
      "topic": "Big data",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "State the three features often used to describe Big Data.",
      "context": "",
      "marks": 3,
      "difficulty": "foundation",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0060-point-1",
          "description": "Volume",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0060-point-2",
          "description": "Velocity",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0060-point-3",
          "description": "Variety",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Volume, velocity and variety.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0061",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0061",
      "questionNumber": 61,
      "topic": "Big data",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain why data that does not fit into rows and columns is difficult to process with a relational database.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0061-point-1",
          "description": "Relational databases need a fixed schema / structured tables",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0061-point-2",
          "description": "Unstructured data (video, text, sensor streams) does not fit tables, so cannot be queried easily",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Relational databases expect a fixed table structure; unstructured data like video or free text does not fit it.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0062",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0062",
      "questionNumber": 62,
      "topic": "Big data",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain why Big Data is often processed across many machines.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0062-point-1",
          "description": "Volume too large for one machine's storage / memory",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0062-point-2",
          "description": "Processing in parallel across machines is faster",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The data is too large for a single machine, and distributing it lets parts be processed in parallel.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0063",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0063",
      "questionNumber": 63,
      "topic": "Big data",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain why functional programming is well suited to processing Big Data across distributed servers.",
      "context": "",
      "marks": 3,
      "difficulty": "higher",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0063-point-1",
          "description": "Functions have no side effects / immutable data",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0063-point-2",
          "description": "So operations can run in parallel on different servers safely",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0063-point-3",
          "description": "Higher-order functions such as map/reduce/filter suit distributed processing",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Functional code has no side effects and uses immutable data, so map and reduce steps can run safely in parallel across many servers.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0064",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0064",
      "questionNumber": 64,
      "topic": "Big data",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Describe how a fact-based model represents data.",
      "context": "",
      "marks": 2,
      "difficulty": "higher",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0064-point-1",
          "description": "Each fact records a single piece of information",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0064-point-2",
          "description": "Facts are immutable and timestamped / never overwritten",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Each fact holds one piece of information with a timestamp, and facts are never changed, only added.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0065",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0065",
      "questionNumber": 65,
      "topic": "Big data",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain why a graph schema can be useful for representing Big Data.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0065-point-1",
          "description": "Nodes represent entities",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0065-point-2",
          "description": "Edges represent relationships between them",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0065-point-3",
          "description": "Properties stored on nodes/edges; relationships easy to traverse without fixed tables",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Nodes represent entities, edges their relationships, with properties attached, so connected data is flexible to store and traverse.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0066",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0066",
      "questionNumber": 66,
      "topic": "Big data",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Give two examples of sources that generate Big Data and explain why the data arrives at high velocity.",
      "context": "",
      "marks": 3,
      "difficulty": "foundation",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0066-point-1",
          "description": "Example e.g. social media posts",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0066-point-2",
          "description": "Example e.g. sensors / IoT devices / card transactions",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0066-point-3",
          "description": "Data generated continuously by many users/devices at once",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Social media and IoT sensors produce data continuously from millions of users and devices, so it arrives at high speed.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0067",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0067",
      "questionNumber": 67,
      "topic": "Big data",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain one way a retailer could use Big Data analysis.",
      "context": "",
      "marks": 2,
      "difficulty": "foundation",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0067-point-1",
          "description": "Use e.g. analyse purchases to recommend products / forecast demand",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0067-point-2",
          "description": "Explanation of the benefit",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Analysing purchase histories lets the retailer predict demand and recommend products, increasing sales.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0068",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0068",
      "questionNumber": 68,
      "topic": "Big data",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Describe one ethical concern about the collection of Big Data from smart devices.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0068-point-1",
          "description": "Concern e.g. users unaware of what is collected / consent",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0068-point-2",
          "description": "Data can reveal sensitive patterns / be shared or sold",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Users may not know what their devices record, and the data can reveal private routines that may be shared.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0069",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0069",
      "questionNumber": 69,
      "topic": "Big data",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain the purpose of the map and reduce stages when processing a large data set.",
      "context": "",
      "marks": 4,
      "difficulty": "higher",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0069-point-1",
          "description": "Map: a function applied to each item / chunk independently",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0069-point-2",
          "description": "Produces intermediate key-value results in parallel",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0069-point-3",
          "description": "Reduce: combines the intermediate results",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0069-point-4",
          "description": "into a single / summarised output e.g. totals",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Map applies a function to each chunk in parallel, producing key-value pairs; reduce combines these into summary results such as totals.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0070",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0070",
      "questionNumber": 70,
      "topic": "Functional programming",
      "questionType": "state-identify",
      "commandWord": "state",
      "question": "Given map (*2) [1, 2, 3], state the result and describe what map does.",
      "context": "",
      "marks": 2,
      "difficulty": "foundation",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0070-point-1",
          "description": "[2, 4, 6]",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0070-point-2",
          "description": "Applies a function to every element of a list, returning a new list",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "[2,4,6]; map applies the function to each element.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0071",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0071",
      "questionNumber": 71,
      "topic": "Functional programming",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain what is meant by a first-class object in functional programming.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0071-point-1",
          "description": "Can be passed as an argument / returned from a function",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0071-point-2",
          "description": "Can be assigned to a variable / stored in data structures",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "A function is first-class when it can be passed as an argument, returned, or assigned like any value.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0072",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0072",
      "questionNumber": 72,
      "topic": "Functional programming",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain what partial function application means, using add x y = x + y as an example.",
      "context": "",
      "marks": 2,
      "difficulty": "higher",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0072-point-1",
          "description": "Fixing some arguments to create a new function",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0072-point-2",
          "description": "e.g. add 3 returns a function that adds 3 to its argument",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Supplying fewer arguments gives a new function: add 3 is a function that adds 3 to whatever it is given.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0073",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0073",
      "questionNumber": 73,
      "topic": "Functional programming",
      "questionType": "state-identify",
      "commandWord": "state",
      "question": "State the result of fold (+) 0 [3, 5, 7] and explain what fold does.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0073-point-1",
          "description": "15",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0073-point-2",
          "description": "Reduces a list to a single value by repeatedly applying a function / combining elements",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "15; fold combines the list into one value by applying + cumulatively from the starting value 0.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0074",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0074",
      "questionNumber": 74,
      "topic": "Software development",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Describe what happens during the analysis stage of developing a system.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0074-point-1",
          "description": "Problem is defined / investigated",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0074-point-2",
          "description": "Requirements gathered from users / stakeholders e.g. interviews",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0074-point-3",
          "description": "Data and processes modelled / objectives agreed",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Analysis defines the problem, gathers requirements from users and produces agreed, measurable objectives.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0075",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0075",
      "questionNumber": 75,
      "topic": "Software development",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain why measurable objectives are written during analysis.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0075-point-1",
          "description": "Give a clear target for the solution",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0075-point-2",
          "description": "Can be used to evaluate whether the finished system succeeds",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Measurable objectives make the target clear and let the final system be judged against them.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0076",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0076",
      "questionNumber": 76,
      "topic": "Software development",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Describe two things that are produced during the design stage.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0076-point-1",
          "description": "Data structures / file or database design",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0076-point-2",
          "description": "Algorithms / user interface designs / modular structure",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Designs for the data structures and the algorithms, plus interface layouts.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0077",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0077",
      "questionNumber": 77,
      "topic": "Software development",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain the difference between normal, boundary and erroneous test data, giving an example for a field that accepts ages 11 to 18.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0077-point-1",
          "description": "Normal: typical valid data e.g. 14",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0077-point-2",
          "description": "Boundary: at the edge of the valid range e.g. 11 or 18 (or 10/19 just outside)",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0077-point-3",
          "description": "Erroneous: invalid data that should be rejected e.g. 25 or 'abc'",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Normal 14; boundary 11 and 18; erroneous 30 or 'ten'.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0078",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0078",
      "questionNumber": 78,
      "topic": "Software development",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain why prototyping is useful when developing a system for a client.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0078-point-1",
          "description": "Client can see / try an early version",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0078-point-2",
          "description": "Feedback refines requirements early, reducing costly changes later",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "A prototype lets the client try an early version so misunderstood requirements are corrected before full development.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0079",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0079",
      "questionNumber": 79,
      "topic": "Software development",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Describe what is involved in the evaluation stage.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0079-point-1",
          "description": "Solution compared against the original objectives / requirements",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0079-point-2",
          "description": "Feedback from users; strengths, limitations and improvements identified",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The system is judged against its objectives using user feedback, and limitations and improvements are identified.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0080",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0080",
      "questionNumber": 80,
      "topic": "Software development",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain the purpose of acceptance testing.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0080-point-1",
          "description": "Carried out by the client / end users",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0080-point-2",
          "description": "Confirms the system meets requirements before it is accepted / handed over",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "End users test the finished system to confirm it meets their requirements before accepting it.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0081",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0081",
      "questionNumber": 81,
      "topic": "Software development",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain why an agile approach may be chosen over a waterfall approach.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0081-point-1",
          "description": "Agile develops in short iterations",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0081-point-2",
          "description": "Client feedback after each iteration",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0081-point-3",
          "description": "Requirements can change during development without restarting",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Agile works in short iterations with regular client feedback, so changing requirements can be accommodated.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0082",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "AQA",
    "question": {
      "id": "catalogue-batch10-0082",
      "questionNumber": 82,
      "topic": "Software development",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain one reason modular design makes a program easier to test.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0082-point-1",
          "description": "Each module can be tested independently / unit tested",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0082-point-2",
          "description": "Errors are isolated to a module so easier to find",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Modules can be tested separately, so a fault is traced to one small part of the program.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0083",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "EDEXCEL",
    "question": {
      "id": "catalogue-batch10-0083",
      "questionNumber": 83,
      "topic": "CPU architecture",
      "questionType": "short-response",
      "commandWord": "describe",
      "question": "Describe the role of the arithmetic logic unit (ALU) in the CPU.",
      "context": "",
      "marks": 2,
      "difficulty": "foundation",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0083-point-1",
          "description": "Performs arithmetic operations e.g. addition",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0083-point-2",
          "description": "Performs logical operations / comparisons e.g. AND, greater than",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "The ALU carries out calculations and logical comparisons.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0084",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "EDEXCEL",
    "question": {
      "id": "catalogue-batch10-0084",
      "questionNumber": 84,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain one environmental benefit of using video conferencing instead of travelling to meetings.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0084-point-1",
          "description": "Less travel",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0084-point-2",
          "description": "So fewer carbon emissions / less fuel used",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Fewer journeys are made, reducing fuel use and carbon emissions.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0085",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "EDEXCEL",
    "question": {
      "id": "catalogue-batch10-0085",
      "questionNumber": 85,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Describe two ways personal data collected by a social media company could be misused.",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0085-point-1",
          "description": "Sold / shared with third parties",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0085-point-2",
          "description": "Expansion e.g. targeted ads without consent",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0085-point-3",
          "description": "Stolen in a data breach",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0085-point-4",
          "description": "Expansion e.g. identity theft / fraud",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Data could be sold to advertisers without users realising, or stolen in a breach and used for identity fraud.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0086",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "EDEXCEL",
    "question": {
      "id": "catalogue-batch10-0086",
      "questionNumber": 86,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain what is meant by open-source software and one disadvantage of using it.",
      "context": "",
      "marks": 3,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0086-point-1",
          "description": "Source code is freely available to view / modify / distribute",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0086-point-2",
          "description": "Disadvantage e.g. may lack official support / quality varies",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0086-point-3",
          "description": "Expansion of the disadvantage",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Open-source code can be viewed and changed by anyone. It may have no official support, so problems may be slower to fix.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0087",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "EDEXCEL",
    "question": {
      "id": "catalogue-batch10-0087",
      "questionNumber": 87,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain one way artificial intelligence can be biased.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0087-point-1",
          "description": "Trained on biased / unrepresentative data",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0087-point-2",
          "description": "So makes unfair decisions for some groups",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "If trained on biased data, an AI system can make unfair decisions about some groups of people.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0088",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "EDEXCEL",
    "question": {
      "id": "catalogue-batch10-0088",
      "questionNumber": 88,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Describe what is meant by a patent and how it protects an inventor of new hardware.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0088-point-1",
          "description": "A legal right to an invention for a set time",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0088-point-2",
          "description": "Others cannot make, use or sell the invention without permission",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "A patent gives the inventor exclusive rights to their invention for a period, so others cannot copy it.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0089",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "EDEXCEL",
    "question": {
      "id": "catalogue-batch10-0089",
      "questionNumber": 89,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "discuss",
      "commandWord": "discuss",
      "question": "Discuss the impact of smartphones on young people's wellbeing.",
      "context": "",
      "marks": 6,
      "difficulty": "higher",
      "assessmentObjective": "AO3",
      "markScheme": [
        {
          "id": "catalogue-batch10-0089-point-1",
          "description": "Marked using the levels of response. Indicative content (not exhaustive): Positive: keeping in touch / support networks; Positive: access to information / learning; Negative: cyberbullying; Negative: screen time affecting sleep / mental health; Negative: pressure from social media comparison; Balanced conclusion",
          "marks": 6
        }
      ],
      "levelDescriptors": [
        {
          "level": 3,
          "markRange": "5-6",
          "description": "Thorough knowledge applied to the context; balanced discussion with a well-supported conclusion."
        },
        {
          "level": 2,
          "markRange": "3-4",
          "description": "Reasonable knowledge; some discussion of both sides; conclusion partly supported."
        },
        {
          "level": 1,
          "markRange": "1-2",
          "description": "Basic knowledge; limited, mostly descriptive points."
        }
      ],
      "modelAnswer": "A strong answer balances connection and learning benefits against cyberbullying, sleep loss and social pressure, then concludes.",
      "examinerGuidance": [
        "Use the levels of response; credit any valid indicative content."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0090",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "EDEXCEL",
    "question": {
      "id": "catalogue-batch10-0090",
      "questionNumber": 90,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain why e-waste should be recycled properly.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0090-point-1",
          "description": "Contains toxic materials that can harm people / environment if dumped",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0090-point-2",
          "description": "Contains valuable materials that can be reused",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "E-waste contains toxic substances that pollute if dumped, and valuable metals that can be recovered.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0091",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "GCSE",
    "examBoard": "EDEXCEL",
    "question": {
      "id": "catalogue-batch10-0091",
      "questionNumber": 91,
      "topic": "Ethical, legal and environmental impacts",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain one legal issue raised by using images found online in a school project published on a website.",
      "context": "",
      "marks": 2,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0091-point-1",
          "description": "Images are likely protected by copyright",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0091-point-2",
          "description": "Using/publishing without permission or licence breaks the law / need credit or Creative Commons",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Online images are usually copyrighted, so publishing them without permission or a suitable licence is illegal.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0092",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "EDEXCEL",
    "question": {
      "id": "catalogue-batch10-0092",
      "questionNumber": 92,
      "topic": "Cybersecurity",
      "questionType": "explain",
      "commandWord": "explain",
      "question": "Explain how a SQL injection attack works and one way to prevent it.",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO1",
      "markScheme": [
        {
          "id": "catalogue-batch10-0092-point-1",
          "description": "Attacker enters SQL code into an input field",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0092-point-2",
          "description": "Input is concatenated into a query and executed by the database",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0092-point-3",
          "description": "Can reveal / alter / delete data",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0092-point-4",
          "description": "Prevention: parameterised queries / prepared statements / input validation",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Malicious SQL typed into a form is inserted into the query and executed, exposing or changing data. Parameterised queries prevent this.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  },
  {
    "key": "catalogue-batch10-0093",
    "sourceId": "cs-master-batch10",
    "sourceTitle": "CS Master all-boards unit coverage",
    "qualification": "A Level",
    "examBoard": "EDEXCEL",
    "question": {
      "id": "catalogue-batch10-0093",
      "questionNumber": 93,
      "topic": "Cybersecurity",
      "questionType": "compare",
      "commandWord": "compare",
      "question": "Compare symmetric and asymmetric encryption.",
      "context": "",
      "marks": 4,
      "difficulty": "standard",
      "assessmentObjective": "AO2",
      "markScheme": [
        {
          "id": "catalogue-batch10-0093-point-1",
          "description": "Symmetric uses the same key to encrypt and decrypt",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0093-point-2",
          "description": "Problem of sharing the key securely",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0093-point-3",
          "description": "Asymmetric uses a public key to encrypt and a private key to decrypt",
          "marks": 1
        },
        {
          "id": "catalogue-batch10-0093-point-4",
          "description": "Slower, so often used to exchange a symmetric key",
          "marks": 1
        }
      ],
      "levelDescriptors": [],
      "modelAnswer": "Symmetric encryption uses one shared key, which must be exchanged securely. Asymmetric uses a public/private pair and is slower, so it is often used to share a symmetric key.",
      "examinerGuidance": [
        "One mark per valid point, up to the maximum.",
        "Accept technically equivalent responses."
      ],
      "commonMisconceptions": []
    }
  }
];
