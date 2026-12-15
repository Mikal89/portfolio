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
    role: "Designer, Researcher",
    team: "Michael Li, 2 designer mentors",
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
        alt: "NIO exploration and scheduling flow"
      },
      {
        title: "Reminders",
        text: "After planning a future trip, the vehicle reminds the driver at an appropriate scenario.",
        src: assetSources.nio.finalReminder,
        alt: "NIO reminder flow"
      },
      {
        title: "Recommendations",
        text: "Favorite and frequently visited places become commute-aware recommendations for interim stops.",
        src: assetSources.nio.finalRecommend,
        alt: "NIO recommendation flow"
      },
      {
        title: "Task Follow-Through",
        text: "After the driver chooses a task, the vehicle turns the choice into a concrete destination update.",
        src: assetSources.nio.finalChoice,
        alt: "NIO selected destination flow"
      }
    ],
    sections: [
      {
        id: "context",
        label: "01 Context",
        title: "Assistive driving made vehicle-native services worth exploring.",
        text:
          "During Michael's NIO internship, the team was exploring how assistive driving could give drivers enough attention span for more complex in-vehicle interactions. The project focused on services that work better in the car than on a phone.",
        cards: [
          ["Research & Concept Exploration", "Define general strategies for in-vehicle services and explore what types of services users need while driving."],
          ["Design and Prototyping", "Create the design for a specific scenario with detailed user flows and interactions."]
        ]
      },
      {
        id: "problem-solution",
        label: "02 Problem & Solution",
        title: "Commuting time becomes a chance to remember, plan, and act.",
        text:
          "The solution lets drivers record interesting places, receive task recommendations based on current context and saved places, and schedule reminders to visit locations of interest later.",
        cards: [
          ["Record Interesting Places", "Drivers keep a record of favorite or interesting places they notice while traveling."],
          ["Recommend Simple Tasks", "The car recommends small tasks based on the driver's current location and favorite places."],
          ["Schedule Reminder to Visit", "Drivers can ask the system to remind them about a saved location at a better moment."]
        ]
      },
      {
        id: "research",
        label: "04 Research",
        title: "Market trends, user needs, and vehicle capabilities shaped the opportunity.",
        text:
          "Michael researched competitors, EV market trends, and specific users. The important EV trends were GPT integration, personalization, and improved assistive driving.",
        cards: [
          ["GPT Integration", "Natural interactions between driver and AI agent."],
          ["Personalization", "Drivers expect vehicles to cater to specific needs."],
          ["Assistive Driving", "Improved assistive driving gives drivers more freedom to do other things while driving."]
        ],
        media: [
          {
            title: "Primary Persona",
            text: "The project identifies who the in-vehicle service is for before jumping into UI screens.",
            src: assetSources.nio.personaPrimary,
            alt: "NIO primary persona"
          },
          {
            title: "Secondary Persona",
            text: "A second persona clarifies constraints around routines, commute needs, and leisure goals.",
            src: assetSources.nio.personaSecondary,
            alt: "NIO secondary persona"
          }
        ]
      },
      {
        id: "insights",
        label: "Main User Insights",
        title: "Drivers want more leisure, but planning is the friction.",
        text:
          "The live case frames the core user insights around balancing professional demands with leisure, wanting to explore the city, and hoping the vehicle can help remember opportunities at the right time.",
        cards: [
          ["Hard to Balance Work and Leisure", "Commuters struggle to act on small opportunities during busy routines."],
          ["Want to Visit and Explore", "Drivers notice places but often do not have the time or context to schedule visits."],
          ["Vehicle as Memory and Prompt", "A vehicle-native assistant can remember places and surface them when context makes sense."]
        ]
      },
      {
        id: "ideation",
        label: "05 Ideation",
        title: "Two commute scenarios anchor the product idea.",
        text:
          "The design explores missed opportunities when a driver forgets a place and after-work fatigue when a tired commuter cannot decide what to do.",
        media: [
          {
            title: "User Journey",
            text: "The journey map turns research insights into concrete design opportunities across the commuting experience.",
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
        id: "breakdown",
        label: "06 Design Breakdown",
        title: "The final design is multimodal, task-oriented, and context aware.",
        text:
          "The final design uses visuals for essential information while NOMI provides detail by voice. Choices are framed around tasks rather than only place names, and the flow changes based on location, timing, navigation state, and whether the vehicle is parked or driving.",
        cards: [
          ["Multi-modal Interaction", "Use visuals to highlight important elements and voice for supporting detail."],
          ["Task-Oriented Choices", "Start from what drivers want to accomplish, not only specific location names."],
          ["Context Aware", "Adapt based on location, timing, navigation state, and whether the vehicle is parked or driving."]
        ],
        media: [
          {
            title: "Multi-modal Example 1",
            text: "The interface keeps visual information focused while NOMI handles supporting detail verbally.",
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
        id: "reflection",
        label: "07 Reflection",
        title: "The project expanded Michael's vehicle-specific design judgment.",
        text:
          "The live reflection focuses on becoming familiar with vehicle-specific user behaviors, forming a main concept from a broad project space, understanding what makes an experience good, and communicating multimodal touch and voice interactions in a Figma prototype.",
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
    headline: "Increase User Success Rate by 35% for Gamified Music Learning",
    description:
      "Noteful is a music theory education game. This project redesigns lesson screens for sing-back and rhythm tapping lessons within Noteful's application.",
    cover: assetSources.noteful.cover,
    role: "Project Manager, Designer, Researcher",
    team: "Michael Li, Megan Yim, Yuki Chen, Jonathan Lindstrom, Sisley Yang",
    timeline: "HCI Capstone",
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
        text: "The live case demonstrates a rhythm-tapping path where the user performs correctly.",
        video: assetSources.noteful.rhythmHappy,
        alt: "Noteful rhythm happy path video"
      },
      {
        title: "Rhythm Error Path",
        text: "The system handles rhythm mistakes with more visible feedback and recovery cues.",
        video: assetSources.noteful.rhythmError,
        alt: "Noteful rhythm error path video"
      },
      {
        title: "Sing Back Happy Path",
        text: "The sing-back interaction shows clearer guidance through the exercise.",
        video: assetSources.noteful.singbackHappy,
        alt: "Noteful sing-back happy path video"
      },
      {
        title: "Sing Back Error Path",
        text: "The error path explains how users recover when the sing-back exercise goes wrong.",
        video: assetSources.noteful.singbackError,
        alt: "Noteful sing-back error path video"
      }
    ],
    sections: [
      {
        id: "background",
        label: "01 Project Background",
        title: "A real client project focused on two learning modules.",
        text:
          "Michael worked with a real client, Noteful, for his HCI Capstone. The work focused on sing-back, rhythm tapping, and general usability improvements for Noteful.",
        cards: [
          ["Responsibilities", "Conduct user research, produce interactive Figma prototypes, and run usability testing."],
          ["Team", "Five-person CMU team collaborating with Noteful."],
          ["Tools", "Figma, FigJam, GarageBand, HTML/CSS/Javascript."]
        ]
      },
      {
        id: "problem",
        label: "02 What Was The Problem?",
        title: "Users lacked guidance, feedback, and intuitive interaction.",
        text:
          "The live case frames the central question as improving the effectiveness of Noteful's Sing-Back and Rhythm Tapping modules to increase engagement and learning outcomes.",
        media: [
          {
            title: "Journey Map",
            text: "The journey map identifies friction in the current learning flow before proposing solutions.",
            src: assetSources.noteful.journey,
            alt: "Noteful journey map"
          }
        ]
      },
      {
        id: "solution",
        label: "03 The Solution",
        title: "Real-time feedback and detailed post-exercise comparison support learning.",
        text:
          "The redesign uses real-time feedback during exercises, detailed comparable feedback afterward, and layout, design, and icon changes to improve retention, engagement, and learning outcomes.",
        cards: [
          ["Positive Remarks", "+38% remarks like easy, clear, intuitive, helpful, and good."],
          ["Negative Remarks", "-41% remarks like confused, unsure, difficult, error, and problem."],
          ["Rhythm Module Success", "Success rate improved from 44% to 89%."],
          ["Sing Back Module Success", "Success rate improved from 33% to 89%."]
        ],
        media: [
          {
            title: "Retry Missed Questions",
            text: "The progress bar shows current lesson state and lets users retry previous missed questions.",
            video: assetSources.noteful.retryMissed,
            alt: "Noteful retry missed questions video"
          },
          {
            title: "Hint Flow",
            text: "A tooltip prompts users to use hints when stuck, with lesson guidance and instruction support.",
            video: assetSources.noteful.hintFlow,
            alt: "Noteful hint flow video"
          }
        ]
      },
      {
        id: "research",
        label: "04 Research & Findings",
        title: "Think-aloud testing, expert interviews, and secondary research exposed the core issues.",
        text:
          "The research process included think-aloud testing with 9 users ages 18-21, interviews with 4 professional music educators, heuristic evaluation, competitive analysis, literature review, and affinity diagramming.",
        quotes: [
          "Sometimes there is no explanation when you get the question wrong.",
          "I am not really sure when I am supposed to start; it is hard to visualize when I am supposed to go.",
          "You should try to encourage retries instead of just incorrect messages."
        ],
        media: [
          {
            title: "Affinity Diagram Legend",
            text: "The affinity artifact supports the research synthesis and insight grouping.",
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
        id: "insights",
        label: "Main Research Insights",
        title: "Three insights drive the redesign.",
        text:
          "Users need useful and detailed feedback, proper visual/audio guidance, and more intuitive gamified learning interactions.",
        cards: [
          ["Useful & Detailed Feedback", "Users need explanations about what they did correctly or incorrectly."],
          ["Guidance & Explanation", "Users need visual and audio guidance to feel confident in performance."],
          ["General Design & Usability", "Users need intuitive, engaging experiences to stay motivated."]
        ]
      },
      {
        id: "ideation",
        label: "05 Ideation & Process",
        title: "Ideas, sketches, and two rounds of testing led to iteration.",
        text:
          "The live case includes idea lists, initial sketching, two rounds of prototyping and testing, and before/after comparisons for lessons and feedback.",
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
        label: "06 Before & After Lessons",
        title: "The redesign makes progress and feedback visible.",
        text:
          "Before, users lacked visual feedback and explanations. After, real-time visual feedback and more detailed results helped users understand mistakes and achievements.",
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
        label: "07 Design System",
        title: "The work extends beyond screens into reusable lesson components.",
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
        label: "08 Next Steps",
        title: "Implementation and expansion.",
        text:
          "Next steps include working with Noteful developers to deliver the designs, designing additional lessons for different skill levels, and populating the design system for lessons outside the current scope.",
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
    type: "Academic project",
    brand: { name: "CMU", label: "Academic", symbol: "CMU", tone: "cmu", logo: "assets/michaelmli/images/logos/cmu.png" },
    tags: ["Mixed reality", "Medical", "Physical therapy", "Wearables"],
    headline: "Improve At-Home Physical Therapy With Real-Time Feedback",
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
    sections: [
      {
        id: "background",
        label: "Background",
        title: "Spatial computing and IoT applied to at-home physical therapy.",
        text:
          "The project aimed to design a product using spatial computing and IoT technology to solve an existing business-domain problem in the near future. The team began with HomeLife and HealthCare, then narrowed into physical therapy patients.",
        cards: [
          ["50 Million", "Americans seek physical therapy every year."],
          ["18% Increase", "Expected increase in the physical therapy market over the next decade."],
          ["~$40 Billion", "Projected physical therapy market size in 2025."]
        ]
      },
      {
        id: "problem",
        label: "The Problem",
        title: "At-home therapy needs guidance, correction, and motivation.",
        text:
          "Patients might hurt themselves, perform exercises incorrectly, or lose motivation from repetition. MotionMend keeps patients accountable and provides immersive guidance.",
        cards: [
          ["Hurt Themselves", "Patients can injure themselves without immediate guidance."],
          ["Incorrect Exercise", "Patients may perform exercises incorrectly and slow recovery."],
          ["Lose Motivation", "Repetition without feedback can lower engagement."]
        ],
        media: [
          {
            title: "Problem Scene",
            text: "The live case illustrates the at-home guidance gap before presenting the outcome.",
            src: assetSources.motionmend.problemScene,
            alt: "MotionMend problem scene"
          }
        ]
      },
      {
        id: "outcome",
        label: "The Outcome",
        title: "The product extends real-time office guidance into the home.",
        text:
          "MotionMend combines visual guidance, haptic warnings, wearable sensing, and post-session questions to support safer at-home therapy.",
        media: [
          {
            title: "Outcome Scene",
            text: "The outcome concept combines visual and tactile guidance.",
            src: assetSources.motionmend.outcomeScene,
            alt: "MotionMend outcome scene"
          }
        ]
      },
      {
        id: "research",
        label: "Research",
        title: "Research maps the current PT journey and patient barriers.",
        text:
          "The team identified four at-home physical therapy stages and three main issues from literature and patient conversations: physiological, safety, and engagement barriers.",
        quotes: [
          "My PT can make a decision in a moment about what exercise to do next simply through observation.",
          "The main experience at the PT's office is having them correct me physically hands-on.",
          "I just want the PT to be there with me when I am at home."
        ],
        media: [
          {
            title: "Current PT Process",
            text: "Research into physical therapy identified the stages of at-home therapy.",
            src: assetSources.motionmend.ptProcess,
            alt: "MotionMend current physical therapy process"
          },
          {
            title: "Research Problem Map",
            text: "The artifact summarizes physiological, safety, and engagement barriers.",
            src: assetSources.motionmend.researchMap,
            alt: "MotionMend research problem map"
          }
        ]
      },
      {
        id: "synthesis",
        label: "Synthesis & Ideate",
        title: "The concept becomes real-time guidance for at-home PT.",
        text:
          "The team explored how a mixed-reality product could give physical therapy patients real-time guidance compared with the current model of receiving guidance once a week.",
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
          }
        ]
      },
      {
        id: "walkthrough",
        label: "Design Walkthrough",
        title: "Haptics, sensors, and questionnaires support the therapy loop.",
        text:
          "Wearable bands use gyroscopes, accelerometers, micro-location sensors, and vibration actuators to detect incorrect form and provide timely intervention.",
        media: [
          {
            title: "Final User Flow",
            text: "The final flow explains how the patient enters and completes the at-home therapy session.",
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
        label: "Reflection",
        title: "Future-facing design should augment current practice.",
        text:
          "Inspired by Bill Buxton's long nose concept and Nick Foster's Future Mundane, the project focused on incremental improvements rather than pure futurism. The reflection also highlights aesthetic interaction and the team's first experience prototyping with movies.",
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
    type: "Academic project",
    brand: { name: "Bumble", label: "Concept", symbol: "B", tone: "bumble", logo: "assets/michaelmli/images/logos/bumble.svg" },
    tags: ["Multi-platform product design", "Design system", "New feature", "Dating app"],
    headline: "Increase Bumble Premium Subscription Rate Through New Matching Feature",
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
    sections: [
      {
        id: "background",
        label: "01 Background",
        title: "A premium-growth concept for Bumble's location feature.",
        text:
          "Bumble identified the precision of its location feature as a potential lever to improve paid subscription rates. Michael reframed the prompt from location accuracy into location-based matching value.",
        cards: [
          ["50M+", "Active users on Bumble."],
          ["2.73M", "Premium users."],
          ["<5%", "Users paid for premium."]
        ]
      },
      {
        id: "concept",
        label: "02 Concept",
        title: "SPOTS turn shared places into matching context.",
        text:
          "Users curate places they want to visit or enjoyed visiting, then connect with other users who also show interest in those places.",
        cards: [
          ["Explore SPOTS", "Users navigate spots through a map and search bar."],
          ["Match by SPOTS", "Users browse people who share the same spots."],
          ["Date Invites", "Users can send an official invite to a specific spot in chat."]
        ]
      },
      {
        id: "research",
        label: "03 Research",
        title: "Premium-user frustration becomes the product opportunity.",
        text:
          "Michael looked into Reddit and Quora anecdotes to understand why dating-app users cancel premium subscriptions, including pricing, perceived value, feature usefulness, and match success.",
        cards: [
          ["Overwhelmed", "Users feel overwhelmed by the quantity of users."],
          ["Frustrated", "Users are frustrated by lack of compatible matches."],
          ["Efficient Navigation", "Users want to navigate the match pool more efficiently."],
          ["10% Desired Matches", "The live case frames only a small slice of the pool as desirable under premium."]
        ],
        media: [
          {
            title: "Research Synthesis",
            text: "Research evidence from user anecdotes supports the premium opportunity.",
            src: assetSources.bumble.research,
            alt: "Bumble Spots research synthesis"
          }
        ]
      },
      {
        id: "persona",
        label: "Persona",
        title: "Jason Knight explains why location can be a meaningful matching signal.",
        text:
          "Jason is a 33-year-old accountant in Pittsburgh. Long workdays leave little time to meet people, but his interest in local galleries and craft shops gives Bumble a more meaningful way to surface compatible matches.",
        cards: [
          ["What he needs", "A smaller, more relevant pool of people who share his interests and want a serious relationship."],
          ["What gets in the way", "Too many low-fit profiles, weak conversation starters, and friction when turning a match into a first date."]
        ],
        media: [
          {
            title: "Persona: Jason Knight",
            text: "Persona goals and pain points stay paired with the persona section.",
            src: assetSources.bumble.persona,
            alt: "Bumble Spots persona Jason Knight"
          }
        ]
      },
      {
        id: "ideation",
        label: "04 Ideation",
        title: "Location is reframed from proximity into shared meaning.",
        text:
          "The how-might-we narrows the pool of potential matches by using specific locations users have in common so users are more likely to match with people who share similar interests.",
        cards: [
          ["Naturally Foster Connections", "Specific locations create shared interests and experiences."],
          ["Within a Reasonable Distance", "Location helps ensure people are plausibly close enough to meet."],
          ["Conversation Starters", "Places give matched users something concrete to talk about."]
        ],
        media: [
          {
            title: "Mid-Fi Prototype",
            text: "The mid-fi prototype belongs with critique and iteration, not final design.",
            src: assetSources.bumble.conceptOverview,
            alt: "Bumble Spots mid-fi prototype overview"
          },
          {
            title: "Critique Prototype",
            text: "A later critique session led to feedback around privacy, categories, map recommendations, and profile detail.",
            src: assetSources.bumble.midFi,
            alt: "Bumble Spots critique prototype"
          }
        ]
      },
      {
        id: "prototyping",
        label: "05 Prototyping",
        title: "The final prototype expands the SPOTS concept into full mobile flows.",
        text:
          "The final prototype covers browsing shared spots, map exploration, location detail, profile integration, and chat invitations.",
        media: [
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
        label: "06 Design System",
        title: "The work becomes a system across mobile, desktop, and watch.",
        text:
          "The live case includes design-system components plus multi-platform adaptation for desktop and Apple Watch.",
        media: [
          {
            title: "Design System Components",
            text: "Reusable feature components show the work as a system.",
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
        label: "07 Reflection",
        title: "The strongest product move was reframing the prompt.",
        text:
          "The live reflection explains how Michael moved beyond a narrow prompt around location accuracy toward broader subscription value, commonality-based matching, and the difference between a design system and a simple UI kit.",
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
    "Michael is a product designer and AI product manager with a business lens, technical coding skills, and a visual background shaped by HCI, information systems, architecture, photography, and product work.",
  sections: [
    ["Designer", "Interaction craft, user research, prototyping, and product storytelling for recruiters who need to understand the work quickly."],
    ["Builder", "Comfortable with front-end code, interactive prototypes, and product constraints beyond the Figma file."],
    ["Systems Thinker", "Architecture training and product strategy help Michael see flows, services, and interfaces as connected systems."],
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
        "**Raised** user success rate to **90%** by designing core sing-back and rhythm lesson screens.",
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
      text: "Architecture training shows up in how Michael thinks about systems, structure, and hierarchy.",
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
