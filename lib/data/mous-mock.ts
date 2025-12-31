import type { Mou } from "@/definitions/mou";

export const mousData: Mou[] = [
  {
    id: "1",
    mouNumber: "MOU/UTDI/2024/001",
    type: "MoU",
    title: "Academic Exchange and Student Mobility Program",
    partnerInstitution: "University of Tokyo",
    country: "Japan",
    validUntil: "Dec 31, 2026",
    status: "Active",
    partnerId: "1",
    scope: "Academic collaboration, student exchange, faculty exchange, joint research",
    sector: "Education, Information Technology, Engineering",
    startDate: "Jan 1, 2024",
    endDate: "Dec 31, 2026",
    responsibleUnit: "International Relations Office",
    description: "This memorandum of understanding establishes a framework for academic cooperation between UTDI and University of Tokyo, focusing on student mobility programs, faculty exchanges, and collaborative research initiatives in the fields of technology and engineering.",
    signatories: [
      {
        name: "Prof. Dr. Ahmad Susanto",
        position: "Rector",
        institution: "Universitas Teknologi Digital Indonesia"
      },
      {
        name: "Prof. Teruo Fujii",
        position: "President",
        institution: "University of Tokyo"
      }
    ],
    documents: [
      {
        fileName: "MOU-UTDI-UTokyo-2024.pdf",
        fileUrl: "/documents/mou-1.pdf",
        uploadedDate: "Jan 1, 2024"
      }
    ],
    activities: [
      {
        id: "act-1",
        name: "Summer Exchange Program 2024",
        type: "Student Exchange",
        mouId: "1",
        date: "Jul 15, 2024",
        location: "Tokyo, Japan",
        format: "Offline",
        status: "Completed",
        output: "10 UTDI students completed 3-month exchange program"
      },
      {
        id: "act-2",
        name: "AI Research Collaboration Workshop",
        type: "Workshop",
        mouId: "1",
        date: "Mar 20, 2025",
        location: "Hybrid (Jakarta & Tokyo)",
        format: "Hybrid",
        status: "Completed",
        output: "Joint research paper published in IEEE conference"
      }
    ]
  },
  {
    id: "2",
    mouNumber: "MOA/UTDI/2024/002",
    type: "MoA",
    title: "Joint Research Collaboration in AI",
    partnerInstitution: "National University of Singapore",
    country: "Singapore",
    validUntil: "Jun 15, 2025",
    status: "Active",
    partnerId: "2",
    scope: "Joint research in artificial intelligence, machine learning, and data science",
    sector: "Research and Development, Artificial Intelligence",
    startDate: "Jun 15, 2024",
    endDate: "Jun 15, 2025",
    responsibleUnit: "Research and Innovation Center",
    description: "Agreement for collaborative research activities in artificial intelligence and machine learning, including joint publications, shared resources, and knowledge exchange.",
    signatories: [
      {
        name: "Prof. Dr. Ahmad Susanto",
        position: "Rector",
        institution: "Universitas Teknologi Digital Indonesia"
      },
      {
        name: "Prof. Tan Eng Chye",
        position: "President",
        institution: "National University of Singapore"
      }
    ],
    documents: [
      {
        fileName: "MOA-UTDI-NUS-2024.pdf",
        fileUrl: "/documents/moa-2.pdf",
        uploadedDate: "Jun 15, 2024"
      }
    ],
    activities: [
      {
        id: "act-3",
        name: "AI Ethics Symposium",
        type: "Conference",
        mouId: "2",
        date: "Sep 10, 2024",
        location: "Singapore",
        format: "Offline",
        status: "Completed",
        output: "Published proceedings with 15 research papers"
      },
      {
        id: "act-4",
        name: "Machine Learning Research Project",
        type: "Joint Research",
        mouId: "2",
        date: "Oct 1, 2024",
        location: "Online",
        format: "Online",
        status: "Ongoing",
        output: "Research in progress, expected publication Q2 2025"
      }
    ]
  },
  {
    id: "3",
    mouNumber: "MOU/UTDI/2024/005",
    type: "MoU",
    title: "Double Degree Program in Business",
    partnerInstitution: "University of Melbourne",
    country: "Australia",
    validUntil: "Mar 15, 2027",
    status: "Active",
    partnerId: "3",
    scope: "Double degree program, curriculum development, quality assurance",
    sector: "Business Administration, Management",
    startDate: "Mar 15, 2024",
    endDate: "Mar 15, 2027",
    responsibleUnit: "Faculty of Business and Economics",
    description: "Establishment of a double degree program allowing students to obtain degrees from both institutions, including curriculum alignment and credit transfer mechanisms.",
    signatories: [
      {
        name: "Prof. Dr. Ahmad Susanto",
        position: "Rector",
        institution: "Universitas Teknologi Digital Indonesia"
      },
      {
        name: "Prof. Duncan Maskell",
        position: "Vice-Chancellor",
        institution: "University of Melbourne"
      }
    ],
    documents: [
      {
        fileName: "MOU-UTDI-UMelb-2024.pdf",
        fileUrl: "/documents/mou-3.pdf",
        uploadedDate: "Mar 15, 2024"
      },
      {
        fileName: "Curriculum-Alignment-Agreement.pdf",
        fileUrl: "/documents/mou-3-curriculum.pdf",
        uploadedDate: "Mar 20, 2024"
      }
    ],
    activities: [
      {
        id: "act-5",
        name: "Curriculum Development Workshop",
        type: "Workshop",
        mouId: "3",
        date: "May 10, 2024",
        location: "Melbourne, Australia",
        format: "Offline",
        status: "Completed",
        output: "Finalized double degree curriculum framework"
      },
      {
        id: "act-6",
        name: "First Cohort Orientation",
        type: "Other",
        mouId: "3",
        date: "Aug 1, 2024",
        location: "Jakarta, Indonesia",
        format: "Offline",
        status: "Completed",
        output: "25 students enrolled in double degree program"
      }
    ]
  },
  {
    id: "4",
    mouNumber: "MOU/UTDI/2024/012",
    type: "MoU",
    title: "Faculty Exchange and Research Collaboration",
    partnerInstitution: "Seoul National University",
    country: "South Korea",
    validUntil: "Sep 30, 2026",
    status: "Active",
    partnerId: "4",
    scope: "Faculty exchange, joint research, academic collaboration",
    sector: "Engineering, Computer Science",
    startDate: "Oct 1, 2024",
    endDate: "Sep 30, 2026",
    responsibleUnit: "Faculty of Engineering",
    description: "Framework for faculty exchange programs and collaborative research activities between engineering departments.",
    signatories: [
      {
        name: "Prof. Dr. Ahmad Susanto",
        position: "Rector",
        institution: "Universitas Teknologi Digital Indonesia"
      },
      {
        name: "Prof. Hong Jung-wan",
        position: "President",
        institution: "Seoul National University"
      }
    ],
    documents: [
      {
        fileName: "MOU-UTDI-SNU-2024.pdf",
        fileUrl: "/documents/mou-4.pdf",
        uploadedDate: "Oct 1, 2024"
      }
    ],
    activities: [
      {
        id: "act-7",
        name: "Guest Lecture Series on IoT",
        type: "Guest Lecture",
        mouId: "4",
        date: "Nov 15, 2024",
        location: "Online",
        format: "Online",
        status: "Completed",
        output: "4-week lecture series attended by 150 students"
      }
    ]
  },
  {
    id: "5",
    mouNumber: "MOA/UTDI/2024/018",
    type: "MoA",
    title: "Joint Conference and Publication Agreement",
    partnerInstitution: "Stanford University",
    country: "United States",
    validUntil: "Dec 31, 2025",
    status: "Active",
    partnerId: "5",
    scope: "Joint conference organization, academic publications, research dissemination",
    sector: "Computer Science, Innovation",
    startDate: "Jan 1, 2024",
    endDate: "Dec 31, 2025",
    responsibleUnit: "Research and Innovation Center",
    description: "Agreement for organizing joint academic conferences and facilitating collaborative research publications.",
    signatories: [
      {
        name: "Prof. Dr. Ahmad Susanto",
        position: "Rector",
        institution: "Universitas Teknologi Digital Indonesia"
      },
      {
        name: "Prof. Jonathan Levin",
        position: "President",
        institution: "Stanford University"
      }
    ],
    documents: [
      {
        fileName: "MOA-UTDI-Stanford-2024.pdf",
        fileUrl: "/documents/moa-5.pdf",
        uploadedDate: "Jan 1, 2024"
      }
    ],
    activities: [
      {
        id: "act-8",
        name: "International Tech Innovation Conference",
        type: "Conference",
        mouId: "5",
        date: "Jun 20, 2024",
        location: "Stanford, USA",
        format: "Hybrid",
        status: "Completed",
        output: "Conference proceedings with 50+ papers published"
      }
    ]
  },
  {
    id: "6",
    mouNumber: "MOU/UTDI/2024/023",
    type: "MoU",
    title: "Student Exchange and Cultural Program",
    partnerInstitution: "Chulalongkorn University",
    country: "Thailand",
    validUntil: "Aug 20, 2027",
    status: "Active",
    partnerId: "6",
    scope: "Student exchange, cultural exchange, language programs",
    sector: "Education, Cultural Studies",
    startDate: "Aug 20, 2024",
    endDate: "Aug 20, 2027",
    responsibleUnit: "International Relations Office",
    description: "Comprehensive program for student exchange and cultural exchange activities to promote cross-cultural understanding.",
    signatories: [
      {
        name: "Prof. Dr. Ahmad Susanto",
        position: "Rector",
        institution: "Universitas Teknologi Digital Indonesia"
      },
      {
        name: "Prof. Bundhit Eua-arporn",
        position: "President",
        institution: "Chulalongkorn University"
      }
    ],
    documents: [
      {
        fileName: "MOU-UTDI-Chula-2024.pdf",
        fileUrl: "/documents/mou-6.pdf",
        uploadedDate: "Aug 20, 2024"
      }
    ],
    activities: [
      {
        id: "act-9",
        name: "Cultural Exchange Week",
        type: "Other",
        mouId: "6",
        date: "Oct 5, 2024",
        location: "Bangkok, Thailand",
        format: "Offline",
        status: "Completed",
        output: "20 UTDI students participated in cultural immersion program"
      },
      {
        id: "act-10",
        name: "Spring Semester Exchange 2025",
        type: "Student Exchange",
        mouId: "6",
        date: "Jan 15, 2025",
        location: "Bangkok, Thailand",
        format: "Offline",
        status: "Ongoing",
        output: "15 students currently on exchange program"
      }
    ]
  },
  {
    id: "7",
    mouNumber: "PKS/UTDI/2024/030",
    type: "PKS",
    title: "Internship and Industry Collaboration Program",
    partnerInstitution: "Microsoft Indonesia",
    country: "Indonesia",
    validUntil: "Dec 31, 2026",
    status: "Active",
    partnerId: "7",
    scope: "Student internship program, curriculum development, industry mentorship, technology training",
    sector: "Information Technology, Software Engineering",
    startDate: "Jan 1, 2024",
    endDate: "Dec 31, 2026",
    responsibleUnit: "Career Development Center",
    description: "Partnership agreement with Microsoft Indonesia to provide internship opportunities, industry mentorship, and technology training for UTDI students in software engineering and IT fields.",
    signatories: [
      {
        name: "Prof. Dr. Ahmad Susanto",
        position: "Rector",
        institution: "Universitas Teknologi Digital Indonesia"
      },
      {
        name: "Haris Izmee",
        position: "President Director",
        institution: "Microsoft Indonesia"
      }
    ],
    documents: [
      {
        fileName: "PKS-UTDI-Microsoft-2024.pdf",
        fileUrl: "/documents/pks-7.pdf",
        uploadedDate: "Jan 1, 2024"
      },
      {
        fileName: "Internship-Guidelines.pdf",
        fileUrl: "/documents/pks-7-guidelines.pdf",
        uploadedDate: "Jan 5, 2024"
      }
    ],
    activities: [
      {
        id: "act-11",
        name: "Cloud Computing Workshop",
        type: "Workshop",
        mouId: "7",
        date: "Mar 15, 2024",
        location: "Jakarta, Indonesia",
        format: "Hybrid",
        status: "Completed",
        output: "80 students trained in Azure cloud services"
      },
      {
        id: "act-12",
        name: "Summer Internship Program 2024",
        type: "Internship",
        mouId: "7",
        date: "Jun 1, 2024",
        location: "Jakarta, Indonesia",
        format: "Offline",
        status: "Completed",
        output: "25 students completed 3-month internship program"
      },
      {
        id: "act-13",
        name: "AI and Machine Learning Guest Lecture",
        type: "Guest Lecture",
        mouId: "7",
        date: "Sep 10, 2024",
        location: "Online",
        format: "Online",
        status: "Completed",
        output: "200+ students attended lecture series on AI/ML"
      }
    ]
  }
];
