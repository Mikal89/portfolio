import { assetSources } from "./assets.js";
import { localize } from "../i18n/index.js";

const homeEn = {
  eyebrow: "AI PM at Noark Electric",
  title: ["Michael", "Li"],
  chips: ["Noark Electric", "NIO", "CMU"],
  proof: [
    ["AI PM", "Noark Electric"],
    ["UX Intern", "NIO"],
    ["HCI + IS", "CMU"],
    ["Builder", "Figma → code"]
  ]
};

const caseStudiesEn = [
  {
    slug: "nio",
    sourceUrl: "https://www.michaelmli.com/project/nio-internship-project",
    title: "NIO In-Vehicle AI Agent",
    shortTitle: "NIO",
    type: "Internship project",
    brand: { name: "NIO", label: "Internship", symbol: "NIO", tone: "nio", logo: "assets/michaelmli/images/logos/nio.svg" },
    tags: ["Vehicle UX", "Conversational agent", "Assistive driving", "AI agent"],
    headline: "Improving the Driver Experience With In-Route Recommendations",
    description:
      "Product design for NIO drivers to better plan their days, where the in-car AI assistant can memorize and recommend possible short detours during a commute.",
    cover: assetSources.nio.cover,
    role: "UI/UX Designer (design and research)",
    team: "Me, 2 designer mentors",
    timeline: "7 weeks",
    tools: "Figma",
    outcome:
      "An in-vehicle AI agent capable of memorizing places, recommending leisure detours, scheduling reminders, and adapting choices to driving context.",
    ownership: "Research framing, concept exploration, scenario strategy, multimodal flows, and Figma prototyping.",
    metrics: ["3 final flows", "Voice + visual UI", "Context-aware vehicle agent"],
    summary:
      "NIO drivers often struggle to balance leisure against work, feel tired by repetitive routines, and crave more opportunities for relaxation outside of work.",
    finalMedia: [
      {
        title: "Exploration & Scheduling",
        text: "Drivers ask NOMI about a place through the voice agent and schedule a future visit while driving.",
        src: assetSources.nio.finalExplore,
        alt: "NIO exploration and scheduling flow",
        driver: "Asks NOMI about a place outside the window.",
        nomi: "Shows what it is, then saves a visit for “on the way back” or “some other time”."
      },
      {
        title: "Reminders",
        text: "After planning a future trip, the vehicle reminds the driver at an appropriate scenario.",
        src: assetSources.nio.finalReminder,
        alt: "NIO reminder flow",
        driver: "Drives near a place they saved earlier.",
        nomi: "Reminds them with a quiet icon, a pop-up, or a spoken question, depending on the moment."
      },
      {
        title: "Recommendations",
        text: "Favorite and frequently visited places become commute-aware recommendations for interim stops.",
        src: assetSources.nio.finalRecommend,
        alt: "NIO recommendation flow",
        driver: "Is tired after work and unsure what to do.",
        nomi: "Suggests small stops along the route, drawn from favorite and often-visited places."
      },
      {
        title: "Task Follow-Through",
        text: "After the driver chooses a task, the vehicle turns the choice into a concrete destination update.",
        src: assetSources.nio.finalChoice,
        alt: "NIO selected destination flow",
        driver: "Picks a task, like getting breakfast.",
        nomi: "Offers somewhere new that fits the route and a place they have been before, then updates the destination."
      }
    ],
    // NIO is told as one commute: why the car, what drivers want, the idea as three stops,
    // the final design as a drive (CaseStudy.jsx), the rules behind it, how it got there.
    sections: [
      {
        id: "why-car",
        label: "Why the car",
        title: "The car can do more than drive.",
        text:
          "As assistive driving improves, drivers have attention to spare. During my NIO internship, the team asked which services work better in the car than on a phone.",
        cards: [
          ["GPT Integration", "Natural interactions between driver and AI agent."],
          ["Personalization", "Drivers expect vehicles to cater to specific needs."],
          ["Assistive Driving", "Improved assistive driving gives drivers more freedom to do other things while driving."]
        ],
        media: [
          {
            title: "Primary Persona",
            text: "The commuter the service is designed around.",
            src: assetSources.nio.personaPrimary,
            alt: "NIO primary persona"
          },
          {
            title: "Secondary Persona",
            text: "A second driver, with different routines and leisure goals.",
            src: assetSources.nio.personaSecondary,
            alt: "NIO secondary persona"
          }
        ]
      },
      {
        id: "drivers",
        label: "What drivers want",
        title: "More leisure, less planning.",
        text: "Drivers notice places and small chances to unwind, but busy routines bury them. Planning is the friction.",
        cards: [
          ["Hard to Balance Work and Leisure", "Commuters struggle to act on small opportunities during busy routines."],
          ["Want to Visit and Explore", "Drivers notice places but often do not have the time or context to schedule visits."],
          ["Vehicle as Memory and Prompt", "A vehicle-native assistant can remember places and surface them when context makes sense."]
        ]
      },
      {
        id: "concept",
        label: "The idea",
        title: "Commuting time becomes a chance to remember, plan, and act.",
        text: "Three things the car does for the driver, each at a different point on the road.",
        cards: [
          ["Record Interesting Places", "Drivers keep a record of favorite or interesting places they notice while traveling."],
          ["Recommend Simple Tasks", "The car recommends small tasks based on the driver's current location and favorite places."],
          ["Schedule Reminder to Visit", "Drivers can ask the system to remind them about a saved location at a better moment."]
        ]
      },
      {
        id: "rules",
        label: "Design rules",
        title: "Three rules for a screen you glance at while driving.",
        text: "Every screen in the drive follows the same three rules.",
        cards: [
          ["Multi-modal Interaction", "Use visuals to highlight important elements and voice for supporting detail."],
          ["Task-Oriented Choices", "Start from what drivers want to accomplish, not only specific location names."],
          ["Context Aware", "Adapt based on location, timing, navigation state, and whether the vehicle is parked or driving."]
        ],
        media: [
          {
            title: "Multi-modal Example 1",
            text: "The screen shows only the essentials; NOMI says the rest.",
            src: assetSources.nio.multimodalOne,
            alt: "NIO multimodal design example"
          },
          {
            title: "Multi-modal Example 2",
            text: "A second multimodal state shows how the in-car interface avoids overwhelming the driver.",
            src: assetSources.nio.multimodalTwo,
            alt: "NIO multimodal second example"
          },
          {
            title: "Task-Oriented Choices",
            text: "Drivers choose what they want to do, then the system recommends locations that satisfy the task.",
            src: assetSources.nio.taskChoice,
            alt: "NIO task-oriented recommendation example"
          },
          {
            title: "Context While Getting Information",
            text: "Context changes the flow when the driver asks about locations outside the car.",
            src: assetSources.nio.contextOne,
            alt: "NIO context-aware information example"
          },
          {
            title: "Context While Recommending Tasks",
            text: "Context also changes how the vehicle recommends different tasks during the commute.",
            src: assetSources.nio.contextTwo,
            alt: "NIO context-aware task recommendation example"
          }
        ]
      },
      {
        id: "process",
        label: "How it got here",
        title: "From a broad brief to one commute.",
        text:
          "Two commute scenarios anchored the idea: a driver who forgets a place they wanted to visit, and a tired commuter who can't decide what to do after work.",
        media: [
          {
            title: "User Journey",
            text: "The commute mapped stage by stage, with the openings for the car marked.",
            src: assetSources.nio.journey,
            alt: "NIO user journey map"
          },
          {
            title: "Explore Flow",
            text: "User flow for exploring and saving locations of interest.",
            src: assetSources.nio.flowExplore,
            alt: "NIO explore user flow"
          },
          {
            title: "Reminder Flow",
            text: "User flow for reminders around locations of interest.",
            src: assetSources.nio.flowReminder,
            alt: "NIO reminder user flow"
          },
          {
            title: "Recommendation Flow",
            text: "User flow for route-aware recommendations while commuting.",
            src: assetSources.nio.flowRecommend,
            alt: "NIO recommendation user flow"
          },
          {
            title: "Prototype Iteration",
            text: "Screenshots from prototype iterations before the final design.",
            src: assetSources.nio.prototypeTwo,
            alt: "NIO prototype iteration screens"
          },
          {
            title: "Prototype Iteration Detail",
            text: "Additional iteration screens used before finalizing the flow.",
            src: assetSources.nio.prototypeOne,
            alt: "NIO prototype iteration detail"
          }
        ]
      },
      {
        id: "reflection",
        label: "Lessons",
        title: "What the driver's seat taught me.",
        text: "",
        cards: [
          ["Vehicle-Specific Behavior", "Move beyond mobile and desktop assumptions into vehicle affordances and driving constraints."],
          ["Concept Formation", "Navigate ambiguity and extract a focused product concept from a broad internship brief."],
          ["Experience Definition", "Use design strategies to decide which details make the experience stronger."],
          ["Multi-Modal Prototyping", "Represent touch, voice, and visual interactions clearly in prototype form."]
        ]
      }
    ],
    next: "noteful"
  },
  {
    slug: "noteful",
    sourceUrl: "https://www.michaelmli.com/project/noteful-design-case-study",
    title: "Noteful",
    shortTitle: "Noteful",
    type: "Client project",
    brand: { name: "Noteful", label: "Client", symbol: "N", tone: "noteful", logo: "assets/michaelmli/images/logos/noteful.png" },
    tags: ["Gamified learning", "Music education", "Design system", "Usability testing"],
    headline: "Lifting Lesson Success From 44% and 33% to 89% in Gamified Music Learning",
    description:
      "Noteful is a music theory education game. This project redesigns lesson screens for sing-back and rhythm tapping lessons within Noteful's application.",
    cover: assetSources.noteful.cover,
    role: "Product Manager, Designer, Researcher",
    team: "Me, Megan Yim, Yuki Chen, Jonathan Lindstrom, Sisley Yang",
    timeline: "HCI capstone · 16 weeks",
    tools: "Figma, FigJam, GarageBand, HTML/CSS/Javascript",
    outcome:
      "Real-time feedback, comparable post-exercise feedback, and layout/icon improvements increased retention, engagement, and learning outcomes.",
    ownership: "Research synthesis, prototype production, usability testing, interaction design, and team coordination.",
    metrics: ["+38% positive remarks", "-41% negative remarks", "89% module success"],
    summary:
      "Lack of guidance, feedback, and intuitive design caused frustration amongst users, decreasing retention.",
    finalMedia: [
      {
        title: "Rhythm Happy Path",
        text: "The student taps the rhythm right and sees it land, beat by beat.",
        video: assetSources.noteful.rhythmHappy,
        alt: "Noteful rhythm happy path video"
      },
      {
        title: "Rhythm Error Path",
        text: "A missed beat gets visible feedback and a cue to recover.",
        video: assetSources.noteful.rhythmError,
        alt: "Noteful rhythm error path video"
      },
      {
        title: "Sing Back Happy Path",
        text: "Clearer guidance leads the student through the exercise.",
        video: assetSources.noteful.singbackHappy,
        alt: "Noteful sing-back happy path video"
      },
      {
        title: "Sing Back Error Path",
        text: "When a note goes wrong, the lesson shows how to recover.",
        video: assetSources.noteful.singbackError,
        alt: "Noteful sing-back error path video"
      }
    ],
    // Noteful is told as a music lesson: warm-up (the problem), listen (research), practice
    // (iterations), perform (the final lessons), review (before and after), then the tools
    // and what comes next. The results open the page as a score (CaseStudy.jsx).
    sections: [
      {
        id: "results",
        label: "Results",
        title: "Results",
        text: "",
        cards: [
          ["Positive Remarks", "+38% remarks like easy, clear, intuitive, helpful, and good."],
          ["Negative Remarks", "-41% remarks like confused, unsure, difficult, error, and problem."],
          ["Rhythm Module Success", "Success rate improved from 44% to 89%."],
          ["Sing Back Module Success", "Success rate improved from 33% to 89%."]
        ],
        media: [
          {
            title: "Retry Missed Questions",
            text: "The progress bar shows where the student is and lets them retry questions they missed.",
            video: assetSources.noteful.retryMissed,
            alt: "Noteful retry missed questions video"
          },
          {
            title: "Hint Flow",
            text: "When a student is stuck, a tooltip points them to a hint.",
            video: assetSources.noteful.hintFlow,
            alt: "Noteful hint flow video"
          }
        ]
      },
      {
        id: "problem",
        label: "The problem",
        kicker: "Warm-up",
        title: "Students didn't know what went wrong, or when to start.",
        text:
          "Noteful is a music theory game. Its sing-back and rhythm-tapping lessons gave students little guidance or feedback, so they got frustrated and stopped coming back.",
        media: [
          {
            title: "Journey Map",
            text: "Where the old lesson flow lost students, step by step.",
            src: assetSources.noteful.journey,
            alt: "Noteful journey map"
          }
        ]
      },
      {
        id: "research",
        label: "Research",
        kicker: "Listen",
        title: "Nine students and four teachers, heard out.",
        text:
          "My five-person CMU team ran think-aloud tests with 9 students aged 18-21 and interviewed 4 professional music educators, alongside a heuristic review, competitor analysis, and a literature review.",
        quotes: [
          "Sometimes there is no explanation when you get the question wrong.",
          "I am not really sure when I am supposed to start; it is hard to visualize when I am supposed to go.",
          "You should try to encourage retries instead of just incorrect messages."
        ],
        cards: [
          ["Useful & Detailed Feedback", "Users need explanations about what they did correctly or incorrectly."],
          ["Guidance & Explanation", "Users need visual and audio guidance to feel confident in performance."],
          ["General Design & Usability", "Users need intuitive, engaging experiences to stay motivated."]
        ],
        media: [
          {
            title: "Affinity Diagram Legend",
            text: "How the research notes were grouped.",
            src: assetSources.noteful.affinityLegend,
            alt: "Noteful affinity diagram legend"
          },
          {
            title: "Affinity Diagram",
            text: "Detailed affinity mapping from research sessions.",
            src: assetSources.noteful.affinity,
            alt: "Noteful affinity diagram"
          }
        ]
      },
      {
        id: "ideation",
        label: "Iterations",
        kicker: "Practice",
        title: "Sketch, test, then test again.",
        text: "Ideas became sketches, and sketches became prototypes that went through two rounds of testing.",
        media: [
          {
            title: "Ideation",
            text: "Idea generation for module guidance, feedback, and interaction changes.",
            src: assetSources.noteful.ideation,
            alt: "Noteful ideation board"
          },
          {
            title: "Initial Sketching",
            text: "Early sketching before turning ideas into tested prototypes.",
            src: assetSources.noteful.sketches,
            alt: "Noteful sketches"
          }
        ]
      },
      {
        id: "before-after",
        label: "Before & after",
        kicker: "Review",
        title: "Drag to compare.",
        text:
          "Before, students saw little about their progress or their mistakes. After, they see it while they play and in more detail at the end.",
        media: [
          {
            title: "Rhythm Progress Before",
            text: "Original rhythm-tapping progress state.",
            src: assetSources.noteful.rhythmProgress,
            alt: "Noteful rhythm progress before"
          },
          {
            title: "Rhythm Progress After",
            text: "Updated rhythm-tapping progress screen.",
            src: assetSources.noteful.rhythmProgressAfter,
            alt: "Noteful rhythm progress after"
          },
          {
            title: "Sing Back Progress Before",
            text: "Original sing-back progress state.",
            src: assetSources.noteful.singbackProgress,
            alt: "Noteful sing-back progress before"
          },
          {
            title: "Sing Back Progress After",
            text: "Updated sing-back progress screen.",
            src: assetSources.noteful.singbackProgressAfter,
            alt: "Noteful sing-back progress after"
          },
          {
            title: "Rhythm Feedback Before",
            text: "Original feedback left users without enough explanation.",
            src: assetSources.noteful.rhythmFeedback,
            alt: "Noteful rhythm feedback before"
          },
          {
            title: "Rhythm Feedback After",
            text: "Updated feedback makes mistakes and achievements easier to understand.",
            src: assetSources.noteful.rhythmFeedbackAfter,
            alt: "Noteful rhythm feedback after"
          },
          {
            title: "Sing Back Feedback Before",
            text: "Original sing-back feedback state.",
            src: assetSources.noteful.singbackFeedback,
            alt: "Noteful sing-back feedback before"
          },
          {
            title: "Sing Back Feedback After",
            text: "Updated sing-back feedback state.",
            src: assetSources.noteful.singbackFeedbackAfter,
            alt: "Noteful sing-back feedback after"
          }
        ]
      },
      {
        id: "system",
        label: "Components",
        kicker: "Tools",
        title: "Parts for the lessons that come next.",
        text:
          "Progress bars, navigation headings, sample layouts, and lesson components prepare the system for future modules.",
        media: [
          {
            title: "Progress Bar",
            text: "A reusable progress component for learning modules.",
            src: assetSources.noteful.progressBar,
            alt: "Noteful progress bar component"
          },
          {
            title: "Navigation Heading",
            text: "Navigation heading component for lesson hierarchy.",
            src: assetSources.noteful.navigationHeading,
            alt: "Noteful navigation heading component"
          },
          {
            title: "Sample Layout",
            text: "Sample layout system for future lesson screens.",
            src: assetSources.noteful.sampleLayout,
            alt: "Noteful sample layout"
          },
          {
            title: "Lesson Components",
            text: "Reusable lesson components prepared for future modules.",
            src: assetSources.noteful.lessonSystem,
            alt: "Noteful lesson component system"
          }
        ]
      },
      {
        id: "next-steps",
        label: "Next steps",
        kicker: "Encore",
        title: "Hand it off, then grow it.",
        text: "",
        cards: [
          ["Deliver the Designs", "Work with Noteful developers to implement the updated modules."],
          ["Different Skill Levels", "Design additional lesson screens for a wider range of learners."],
          ["Populate the Design System", "Extend components to lessons beyond the current project scope."]
        ]
      }
    ],
    next: "motionmend"
  },
  {
    slug: "motionmend",
    sourceUrl: "https://www.michaelmli.com/project/motionmend",
    title: "MotionMend",
    shortTitle: "MotionMend",
    type: "Class project · concept film",
    brand: { name: "CMU", label: "Academic", symbol: "CMU", tone: "cmu", logo: "assets/michaelmli/images/logos/cmu.png" },
    tags: ["Mixed reality", "Medical", "Physical therapy", "Wearables"],
    headline: "Designing Real-Time Feedback for At-Home Physical Therapy",
    description:
      "MotionMend is a mixed reality medical product for physical therapy patients, improving at-home therapy through visual and tactile multi-sensory interactions.",
    cover: assetSources.motionmend.cover,
    role: "Designer, Researcher",
    team: "3 designers",
    timeline: "6 weeks",
    tools: "Figma, Adobe After Effects",
    outcome:
      "A mixed-reality therapy concept that extends the real-time guidance patients receive in-office into at-home routines through visuals and vibrations.",
    ownership: "Interaction concept, patient journey, product framing, haptic strategy, and movie prototype storytelling.",
    metrics: ["50M patients", "18% market growth", "~$40B market"],
    summary:
      "Lack of at-home guidance results in lower engagement and a 20% drop rate in physical therapy.",
    finalMedia: [
      {
        title: "Accountability",
        text: "Patients check in so the system can keep them accountable for completing at-home routines.",
        video: assetSources.motionmend.accountabilityVideo,
        alt: "MotionMend accountability interaction video"
      },
      {
        title: "Immersive Guidance",
        text: "Mixed reality renders exercises in 3D so patients better understand requirements.",
        video: assetSources.motionmend.immersiveVideo,
        alt: "MotionMend immersive guidance video"
      },
      {
        title: "Sensor Intervention",
        text: "Wearable sensors detect incorrect form and provide timely intervention.",
        video: assetSources.motionmend.sensorVideo,
        alt: "MotionMend sensor intervention video"
      },
      {
        title: "Adaptive Routine",
        text: "Survey and sensor data help modify routines to fit patient needs.",
        video: assetSources.motionmend.adaptiveVideo,
        alt: "MotionMend adaptive routine video"
      }
    ],
    // MotionMend is told as a film about one at-home session: the gap, the patients, the idea,
    // the film itself (four scenes), how the bands feel, then the lessons as end credits.
    sections: [
      {
        id: "background",
        label: "Background",
        title: "Spatial computing and IoT applied to at-home physical therapy.",
        text: "",
        cards: [
          ["50 Million", "Americans seek physical therapy every year."],
          ["18% Increase", "Expected increase in the physical therapy market over the next decade."],
          ["~$40 Billion", "Projected physical therapy market size in 2025."]
        ]
      },
      {
        id: "gap",
        label: "The gap",
        title: "Guidance comes once a week. The exercises don't.",
        text:
          "Patients get real-time guidance from their therapist about once a week. The rest of the work happens at home, alone.",
        cards: [
          ["Hurt Themselves", "Patients can injure themselves without immediate guidance."],
          ["Incorrect Exercise", "Patients may perform exercises incorrectly and slow recovery."],
          ["Lose Motivation", "Repetition without feedback can lower engagement."]
        ],
        media: [
          {
            title: "Problem Scene",
            text: "A patient doing exercises at home, with no one to check their form.",
            src: assetSources.motionmend.problemScene,
            alt: "MotionMend problem scene"
          }
        ]
      },
      {
        id: "research",
        label: "In their words",
        title: "Patients want their therapist in the room.",
        text:
          "The team mapped the four stages of at-home therapy. Reading and patient conversations surfaced three kinds of barrier: physiological, safety, and engagement.",
        quotes: [
          "My PT can make a decision in a moment about what exercise to do next simply through observation.",
          "The main experience at the PT's office is having them correct me physically hands-on.",
          "I just want the PT to be there with me when I am at home."
        ],
        media: [
          {
            title: "Current PT Process",
            text: "The four stages of physical therapy, from the clinic to the home.",
            src: assetSources.motionmend.ptProcess,
            alt: "MotionMend current physical therapy process"
          },
          {
            title: "Research Problem Map",
            text: "Physiological, safety, and engagement barriers.",
            src: assetSources.motionmend.researchMap,
            alt: "MotionMend research problem map"
          }
        ]
      },
      {
        id: "idea",
        label: "The idea",
        title: "Bring the therapist's eye home.",
        text:
          "Mixed reality shows each exercise in 3D. Wearable bands feel the movement. Together they give real-time guidance at home, instead of once a week.",
        media: [
          {
            title: "Design Opportunity",
            text: "Scenario exploration identifies intervention during guided exercises.",
            src: assetSources.motionmend.opportunity,
            alt: "MotionMend design opportunity"
          },
          {
            title: "Guided Exercise Concept",
            text: "Visual arrows help guide patients through PT exercises correctly.",
            src: assetSources.motionmend.guidedExercise,
            alt: "MotionMend guided exercise concept"
          },
          {
            title: "Outcome Scene",
            text: "The same exercise with visual and tactile guidance.",
            src: assetSources.motionmend.outcomeScene,
            alt: "MotionMend outcome scene"
          }
        ]
      },
      {
        id: "walkthrough",
        label: "How it feels",
        title: "A language of vibrations.",
        text:
          "Wearable bands use gyroscopes, accelerometers, micro-location sensors, and vibration actuators to detect incorrect form and provide timely intervention.",
        media: [
          {
            title: "Final User Flow",
            text: "How a patient starts, completes, and closes an at-home session.",
            src: assetSources.motionmend.userFlow,
            alt: "MotionMend final user flow"
          },
          {
            title: "Vibration Warnings",
            text: "The warning indicates something is wrong with the user's current exercise form.",
            src: assetSources.motionmend.warning,
            alt: "MotionMend warning vibration design"
          },
          {
            title: "Warning Motion",
            text: "Motion prototype for warning feedback.",
            video: assetSources.motionmend.warningVideo,
            alt: "MotionMend warning prototype video"
          },
          {
            title: "Directional Guidance",
            text: "Directional haptics simulate therapist-like guidance after the initial warning.",
            src: assetSources.motionmend.direction,
            alt: "MotionMend directional haptic guidance"
          },
          {
            title: "Guidance Motion",
            text: "Motion prototype for directional guidance.",
            video: assetSources.motionmend.guidanceVideo,
            alt: "MotionMend guidance prototype video"
          },
          {
            title: "Questionnaire",
            text: "Questions help the system understand the user's current symptoms.",
            video: assetSources.motionmend.questionVideo,
            alt: "MotionMend questionnaire video"
          },
          {
            title: "End Survey",
            text: "Post-routine survey data contributes to routine modification.",
            video: assetSources.motionmend.surveyVideo,
            alt: "MotionMend end survey video"
          },
          {
            title: "Calibration",
            text: "Calibration supports safe tracking before exercise.",
            video: assetSources.motionmend.calibrateVideo,
            alt: "MotionMend calibration video"
          },
          {
            title: "Routine Modification",
            text: "Questionnaire and wearable data adjust the next exercise routine.",
            video: assetSources.motionmend.modifiedVideo,
            alt: "MotionMend modified routine video"
          }
        ]
      },
      {
        id: "reflection",
        label: "Lessons",
        title: "Augment today's therapy. Don't replace it.",
        text:
          "Inspired by Bill Buxton's long nose concept and Nick Foster's Future Mundane, the project focused on incremental improvements rather than pure futurism.",
        cards: [
          ["Designing for the Future", "Use advanced technology to augment current physical therapy practice rather than replace it."],
          ["Aesthetic Interaction", "Make practical guidance feel pleasing and therapist-like."],
          ["Movie Prototyping", "Use video prototypes to iterate product functionality and experience."]
        ]
      }
    ],
    next: "bumble"
  },
  {
    slug: "bumble",
    sourceUrl: "https://www.michaelmli.com/project/bumble-spots",
    title: "Bumble Spots",
    shortTitle: "Bumble",
    type: "Class project · concept",
    disclaimer: "Independent student project, not affiliated with Bumble.",
    brand: { name: "Bumble", label: "Concept", symbol: "B", tone: "bumble", logo: "assets/michaelmli/images/logos/bumble.svg" },
    tags: ["Multi-platform product design", "Design system", "New feature", "Dating app"],
    headline: "Designing a Matching Feature to Grow Bumble Premium",
    description:
      "A feature that allows users to save specific locations to their profiles and match with other users based on shared locations.",
    cover: assetSources.bumble.cover,
    role: "Research, Concept Ideation, User Interface, Mobile App Prototyping",
    team: "1 designer",
    timeline: "5 weeks",
    tools: "Figma, FigJam",
    outcome:
      "A place-based matching feature that creates shared context, conversation starters, and clearer premium value.",
    ownership: "Research framing, problem reframing, concept ideation, mobile prototype, design-system components, and multi-platform adaptation.",
    metrics: ["50M+ users", "2.73M premium", "<5% paid"],
    summary:
      "Bumble had a broad prompt around location precision; the stronger product opportunity was reframing location as shared meaning and matching context.",
    finalMedia: [
      {
        title: "Explore SPOTS",
        text: "Users navigate SPOTS through a map and search, then add places to a personal list.",
        video: assetSources.bumble.mapVideo,
        alt: "Bumble Spots map exploration video"
      },
      {
        title: "Match by SPOTS",
        text: "Users browse people who share locations and can add another user's spots to their own list.",
        video: assetSources.bumble.profileVideo,
        alt: "Bumble Spots profile matching video"
      },
      {
        title: "Date Invites Through SPOTS",
        text: "During conversation, a user can send an official invite to a specific spot.",
        video: assetSources.bumble.chatVideo,
        alt: "Bumble Spots chat invite video"
      }
    ],
    // Bumble Spots is told as a reframe: the brief against the reframe (CaseStudy.jsx), why
    // people leave, who it's for, the idea, SPOTS itself, the critique, then other devices.
    sections: [
      {
        id: "background",
        label: "Background",
        title: "A premium-growth concept for Bumble's location feature.",
        text: "",
        cards: [
          ["50M+", "Active users on Bumble."],
          ["2.73M", "Premium users."],
          ["<5%", "Users paid for premium."]
        ]
      },
      {
        id: "research",
        label: "Why people leave",
        title: "Paying more didn't mean meeting the right people.",
        text:
          "I read Reddit and Quora threads on why people cancel dating-app premium plans: the price, the value, features that didn't help, and matches that didn't fit.",
        cards: [
          ["Overwhelmed", "Users feel overwhelmed by the quantity of users."],
          ["Frustrated", "Users are frustrated by lack of compatible matches."],
          ["Efficient Navigation", "Users want to navigate the match pool more efficiently."],
          ["10% Desired Matches", "Only a small slice of the match pool feels desirable, even with premium."]
        ],
        media: [
          {
            title: "Research Synthesis",
            text: "User stories behind premium cancellations, grouped into themes.",
            src: assetSources.bumble.research,
            alt: "Bumble Spots research synthesis"
          }
        ]
      },
      {
        id: "persona",
        label: "Meet Jason",
        title: "Jason has interests, not just a location.",
        text:
          "Jason is a 33-year-old accountant in Pittsburgh. Long workdays leave little time to meet people, but his interest in local galleries and craft shops gives Bumble a more meaningful way to surface compatible matches.",
        cards: [
          ["What he needs", "A smaller, more relevant pool of people who share his interests and want a serious relationship."],
          ["What gets in the way", "Too many low-fit profiles, weak conversation starters, and friction when turning a match into a first date."]
        ],
        media: [
          {
            title: "Persona: Jason Knight",
            text: "Jason's goals and pain points.",
            src: assetSources.bumble.persona,
            alt: "Bumble Spots persona Jason Knight"
          }
        ]
      },
      {
        id: "concept",
        label: "The idea",
        title: "Match on the places you share.",
        text:
          "…narrow the pool of potential matches using specific places people have in common, so they are more likely to match with people who share their interests?",
        cards: [
          ["Naturally Foster Connections", "Specific locations create shared interests and experiences."],
          ["Within a Reasonable Distance", "Location helps ensure people are plausibly close enough to meet."],
          ["Conversation Starters", "Places give matched users something concrete to talk about."]
        ]
      },
      {
        id: "critique",
        label: "Critique",
        title: "A critique pointed at four things to fix.",
        text:
          "A mid-fi prototype went to critique. The feedback became the to-do list for the final prototype.",
        cards: [
          ["Privacy", "How much of where someone goes should others see?"],
          ["Categories", "Make place categories clear at a glance."],
          ["Map", "Make the map and its recommendations easier to read."],
          ["Profile detail", "Show the right amount of place detail on a profile."]
        ],
        media: [
          {
            title: "Mid-Fi Prototype",
            text: "The first full pass at SPOTS, before critique.",
            src: assetSources.bumble.conceptOverview,
            alt: "Bumble Spots mid-fi prototype overview"
          },
          {
            title: "Critique Prototype",
            text: "A later critique session led to feedback around privacy, categories, map recommendations, and profile detail.",
            src: assetSources.bumble.midFi,
            alt: "Bumble Spots critique prototype"
          },
          {
            title: "Final Prototype Overview",
            text: "Map, spot detail, profile, and match flows explain the full feature.",
            src: assetSources.bumble.flowDetail,
            alt: "Bumble Spots final prototype overview"
          },
          {
            title: "Final Flow 1",
            text: "Core final screens for the SPOTS experience.",
            src: assetSources.bumble.finalOne,
            alt: "Bumble Spots final flow one"
          },
          {
            title: "Explore SPOTS Screens",
            text: "Explore and add SPOTS through a map and search interface.",
            src: assetSources.bumble.explore,
            alt: "Bumble Spots explore screens"
          },
          {
            title: "Final Flow 3",
            text: "Additional final screens for completing the SPOTS flow.",
            src: assetSources.bumble.finalThree,
            alt: "Bumble Spots final flow three"
          }
        ]
      },
      {
        id: "system",
        label: "Across devices",
        title: "One feature, built to travel.",
        text: "SPOTS is a set of reusable parts, so it adapts to a desktop browser and an Apple Watch.",
        media: [
          {
            title: "Design System Components",
            text: "Place, map, profile, and invite parts that every screen is built from.",
            src: assetSources.bumble.designSystem,
            alt: "Bumble Spots design system components"
          },
          {
            title: "Desktop: Explore SPOTS",
            text: "A wider map workspace combines nearby places, location detail, and potential encounters.",
            src: assetSources.bumble.desktopExplore,
            alt: "Bumble Spots desktop map and location exploration"
          },
          {
            title: "Desktop: Match by SPOT",
            text: "Shared places become visible context while browsing a potential match.",
            src: assetSources.bumble.desktopMatch,
            alt: "Bumble Spots desktop matching interface"
          },
          {
            title: "Desktop: Invite in Chat",
            text: "The chat adaptation turns a shared place into a concrete invitation.",
            src: assetSources.bumble.desktopChat,
            alt: "Bumble Spots desktop chat invitation interface"
          },
          {
            title: "Apple Watch Flow",
            text: "A glanceable watch flow supports adding a SPOT, receiving a shared-place match, and returning to the phone for the full interaction.",
            src: assetSources.bumble.watchFlow,
            alt: "Bumble Spots Apple Watch interaction flow"
          }
        ]
      },
      {
        id: "reflection",
        label: "Lessons",
        title: "The best move was questioning the brief.",
        text: "",
        cards: [
          ["Problem Reframing", "Move beyond location precision into a broader premium-value strategy."],
          ["User Need", "Commonalities mattered more than mere proximity."],
          ["Design Systems", "Effective UI/UX requires strategy beyond standalone components."]
        ]
      }
    ],
    next: "nio"
  }
];

const aboutEn = {
  title: "Designer, builder, systems thinker, human.",
  lead:
    "I'm a product designer and AI product manager with a business lens, technical coding skills, and a visual background shaped by HCI, information systems, architecture, photography, and product work.",
  sections: [
    ["Designer", "Interaction craft, user research, prototyping, and product storytelling for recruiters who need to understand the work quickly."],
    ["Builder", "Comfortable with front-end code, interactive prototypes, and product constraints beyond the Figma file."],
    ["Systems Thinker", "Architecture training and product strategy help me see flows, services, and interfaces as connected systems."],
    ["Human", "Photography, exploration, music-learning work, and personal curiosity bring warmth to the portfolio."]
  ],
  // Experience tab, from Michael's resume source of truth (Nov 2026). Use only approved
  // wording and numbers from that bundle; **bold** marks figures and lead verbs.
  intro: "Product manager and designer building internal AI tools at CHINT Group, with an HCI, information systems, and architecture background from Carnegie Mellon.",
  experience: [
    {
      id: "noark",
      mark: "NK",
      logo: "noark.svg",
      role: "Assistant Product Manager",
      org: "Noark Electric (CHINT Group) · AI Research Institute",
      place: "Dallas, TX",
      dates: "Oct 2025 – Present",
      context: "North American arm of CHINT Group, a global power equipment manufacturer. The AI Research Institute builds internal AI tools for business units across the group. Serves as both PM and product designer, working with engineers in China.",
      points: [
        "**Designed** core flows for an internal AI agent platform used by **10,000+ employees**; owned the PRD for its SkillHub marketplace and negotiated phase-1 scope with engineering.",
        "**Led** discovery, requirements, backlog, and UAT through release for **4** internal AI workflow tools serving **200+ users**, turning user interviews and feedback into prioritized improvements.",
        "**Built** a multi-agent translation tool independently, diagnosing cross-environment failures (model mismatch, misplaced logic, OCR misconfiguration) through testing with QA and department leads.",
        "**Triaged** post-launch requests and bugs, coordinating fixes with engineers in China across time zones; **presented** demos, design talks, and AI training to business leads and the US division.",
      ],
    },
    {
      id: "noteful",
      mark: "N",
      logo: "noteful.png",
      role: "Product Manager",
      org: "Noteful",
      place: "Pittsburgh, PA",
      dates: "Jan – May 2025",
      context: "A music education startup providing gamified music theory education.",
      points: [
        "**Raised** user success rate from **44%** and **33%** to **89%** by designing core sing-back and rhythm lesson screens.",
        "**Led** user research with **4** music educators and **9** student musicians, synthesizing **4** insights that reshaped lesson structure and product design.",
      ],
      caseStudy: "noteful",
    },
    {
      id: "nio",
      mark: "NIO",
      logo: "nio.svg",
      role: "UI/UX Designer",
      org: "NIO Inc.",
      place: "Shanghai, China",
      dates: "Jun – Aug 2024",
      context: "A Chinese EV manufacturer focused on digital services and product quality.",
      points: [
        "**Designed** the consumer-facing in-vehicle App Store UI to improve user experience and drive premium subscriptions.",
        "**Contributed** components to the production design system through developer review with engineering.",
        "**Prototyped** an in-vehicle AI assistant in Figma, informed by user and market research, recommending rest stops to improve driving efficiency.",
      ],
      caseStudy: "nio",
    },
    {
      id: "otb",
      mark: "OTB",
      role: "Product Manager Intern",
      org: "OTB English",
      place: "Remote",
      dates: "Feb – Jun 2024",
      context: "An AI education startup for professional English for ESL working adults.",
      points: [
        "**Reduced** user drop-off on an AI-powered English learning platform by leading end-to-end UX design across **4** core flows: login, add/edit phrase, retrieve phrase, and access courses.",
      ],
    },
    {
      id: "cmu-lab",
      mark: "CMU",
      logo: "cmu.png",
      role: "HCI Researcher & Research Assistant",
      org: "CMU Interactive Structures Lab",
      place: "Pittsburgh, PA",
      dates: "Sep 2023 – May 2024 · Jun – Aug 2025",
      context: "An HCI research lab that transforms robotic surfaces based on user inputs.",
      points: [
        "**Built** an interactive robotic wall prototype end to end (3D modeling, circuit/PCB design, and embedded firmware) with a multi-sensor fusion network (I²C/SPI) for real-time motion recognition.",
        "**Designed and built 2 prototypes** using tactile sensors to explore gesture-based input, and implemented Grasshopper simulations to analyze user interaction with responsive surfaces.",
      ],
    },
  ],
  education: {
    school: "Carnegie Mellon University",
    dates: "2021 – 2025",
    degree: "Bachelor of Humanities and Arts in Information Systems & Architecture",
    detail: "Additional major in Human-Computer Interaction · GPA 4.0 · Phi Beta Kappa",
  },
  skills: [
    ["Product", "Discovery and user interviews, PRDs and specs, user stories, backlog and prioritization, UAT and pilots, issue triage, demos and AI training"],
    ["AI", "LLM applications and agents, multi-agent design, prompt and context engineering, RAG and knowledge-base grounding, API integration, output testing"],
    ["Design", "UX research, usability testing, interaction design, information architecture, design systems, high-fidelity and coded prototyping"],
    ["Technical", "Python, SQL, TypeScript, React, HTML/CSS, Java, Git, Arduino, PCB design"],
    ["Languages", "English (fluent), Mandarin (native)"],
  ],
  visuals: [
    {
      title: "Spatial work",
      text: "Architecture training shows up in how I think about systems, structure, and hierarchy.",
      image: assetSources.personal.architectureGallery[1]
    },
    {
      title: "Photography",
      text: "Personal photography sharpens framing, timing, and atmosphere.",
      image: assetSources.personal.photographyGallery[0]
    },
    {
      title: "Visual studies",
      text: "Art and material studies keep the portfolio connected to craft beyond interface screens.",
      image: assetSources.personal.studyGallery[0]
    },
    {
      title: "Exploration",
      text: "The personal archive adds warmth to the professional product story.",
      image: assetSources.personal.photographyGallery[2]
    }
  ]
};

const playgroundEn = {
  title: "Creative Playground",
  lead:
    "A supporting space for architecture, photography, sketches, prototypes, and visual studies. Each item connects back to composition, systems thinking, material exploration, spatial reasoning, or storytelling.",
  groups: [
    {
      title: "Architecture",
      text:
        "Spatial reasoning, structure, and composition. These images work best as a sequence: wide context first, then close studies of proportion, light, and material.",
      image: assetSources.personal.architectureGallery[3],
      images: assetSources.personal.architectureGallery.slice(3),
      layout: "architecture"
    },
    {
      title: "Photography",
      text:
        "Visual storytelling, framing, and sensitivity to atmosphere. The set is presented as an open contact sheet so each frame can hold its own mood.",
      image: assetSources.personal.photography,
      images: assetSources.personal.photographyGallery,
      layout: "photography"
    },
    {
      title: "Art & Visual Studies",
      text:
        "Material studies, graphic experiments, and image-making that sit beside the product work. This is the more tactile side of the portfolio.",
      image: assetSources.personal.architecture,
      images: assetSources.personal.architectureGallery.slice(0, 3),
      layout: "studies"
    }
  ]
};

// Shown in the visitor's language (src/i18n).
export const home = localize(homeEn);
export const caseStudies = localize(caseStudiesEn);
export const about = localize(aboutEn);
export const playground = localize(playgroundEn);
