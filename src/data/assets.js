// Relative (no leading slash) so media resolves against the document's base path,
// working both at the /portfolio/ project subpath and at a root custom domain.
const A = "assets/michaelmli/";
const img = (file) => `${A}images/${file}`;
const video = (file) => `${A}videos/${file}`;

export const assetSources = {
  nio: {
    cover: img("66dfd48593e153ce8575cfd1-nio-title-aHR0cHM6.png"),
    finalExplore: img("66e3a82a12b80c68769ef640-group-2090051287-aHR0cHM6.png"),
    finalReminder: img("66e3c687105267588df37bbc-nio-2-min-aHR0cHM6.png"),
    finalRecommend: img("66e3d0814ea898f3a4ab0fae-nio-3-aHR0cHM6.png"),
    finalChoice: img("67a5206c691f9f39bba8598c-frame-2090051327-aHR0cHM6.png"),
    personaPrimary: img("66e5ba85b716e1d5b3158984-ux-persona-aHR0cHM6.png"),
    personaSecondary: img("66e5ba85f04fad8bb522c1a1-ux-persona-1-aHR0cHM6.png"),
    journey: img("67a1b708138470291710125c-frame-2090051271-aHR0cHM6.png"),
    flowExplore: img("67a1b5ac97d50efd5f2d7761-frame-2090051301-aHR0cHM6.png"),
    flowReminder: img("67a1b5ab7f4d6ab4aefa756b-frame-2090051302-aHR0cHM6.png"),
    flowRecommend: img("67a1b5af1c808e5ab13a0eb7-frame-2090051303-aHR0cHM6.png"),
    prototypeTwo: img("66e7ad3f328a687102b69e8a-prototype-2-aHR0cHM6.jpg"),
    prototypeOne: img("66e7accf9122bd50610d8910-prototype-1-aHR0cHM6.jpg"),
    multimodalOne: img("68047e5b781010f37030e0c4-example1-aHR0cHM6.png"),
    multimodalTwo: img("68047e5c8798f226eb86c6e9-example2-aHR0cHM6.png"),
    taskChoice: img("680482bda7249cb757c0fea8-example3-aHR0cHM6.png"),
    contextOne: img("68047fb6c87a24150ed503b9-image-1-aHR0cHM6.png"),
    contextTwo: img("68047feadf8bc87638aece1b-image-2-aHR0cHM6.png")
  },
  noteful: {
    cover: img("6806c389f66ad37470236eb6-noteful-coverpage-aHR0cHM6.png"),
    journey: img("6806cbbb4906887d5ea3457a-noteful-journy-map-aHR0cHM6.png"),
    affinityLegend: img("680745ce55067f388db154df-noteful-research-affinity-diagram-legend-aHR0cHM6.png"),
    affinity: img("6807455b577bfd7833bf7485-noteful-research-affinity-diagram-1-aHR0cHM6.png"),
    ideation: img("680e9f1956d3f64c71fb6af2-noteful-ideation-aHR0cHM6.png"),
    sketches: img("6807ea53f222cc129c13ba9f-sketches-aHR0cHM6.png"),
    rhythmProgress: img("680820061506e744b1797550-rhythm-progress-aHR0cHM6.png"),
    rhythmProgressAfter: img("680820007e6753f330dc6d72-iphone-16-pro-max-625-aHR0cHM6.png"),
    singbackProgress: img("680820068b59880c3152ce8c-singback-progress-aHR0cHM6.png"),
    singbackProgressAfter: img("68082000c504c13d4035b2e0-iphone-16-pro-max-617-aHR0cHM6.png"),
    rhythmFeedback: img("68082007e9bfdbae00d793cf-rhythm-feedback-aHR0cHM6.png"),
    rhythmFeedbackAfter: img("68082000505540af2c7dd2e0-iphone-16-pro-max-627-aHR0cHM6.png"),
    singbackFeedback: img("6808200686b31c775ebf35cc-singback-feedback-aHR0cHM6.png"),
    singbackFeedbackAfter: img("680820004a7b53722ded0bd7-iphone-16-pro-max-615-aHR0cHM6.png"),
    lessonComponents: img("6808289ed5b47003dc97f74c-group-129-aHR0cHM6.png"),
    lessonComponentsAlt: img("6808289e20536ed0d6211414-group-128-aHR0cHM6.png"),
    progressBar: img("68082f45aa15b491c6c10c3f-group-63-aHR0cHM6.png"),
    navigationHeading: img("68082f4644ab9250fdb391a0-group-64-aHR0cHM6.png"),
    sampleLayout: img("68082f46c8e76163e8da64d8-image-106-aHR0cHM6.png"),
    lessonSystem: img("68082f8e20536ed0d6265882-frame-256-aHR0cHM6.png"),
    rhythmHappy: video("65ef85d57119bc615e83c4b4-680464e80c735183eb5308f6-full-happy-path-transcode-aHR0cHM6.mp4"),
    rhythmError: video("65ef85d57119bc615e83c4b4-68046b542c11bc5a39403f7d-full-error-path-transcode-aHR0cHM6.mp4"),
    singbackHappy: video("65ef85d57119bc615e83c4b4-68046c9da4fa265b175bbde1-full-happy-path-singback-megan-transcode-aHR0cHM6.mp4"),
    singbackError: video("65ef85d57119bc615e83c4b4-68046ca735ad71863b9c7b7c-full-error-path-singback-megan-transcode-aHR0cHM6.mp4"),
    retryMissed: video("65ef85d57119bc615e83c4b4-68046f1e2dfc5c19a40ce9c3-retry-missed-questions-transcode-aHR0cHM6.mp4"),
    hintFlow: video("65ef85d57119bc615e83c4b4-682c9c7d753f5104fdb6474c-hint-flow-2-transcode-aHR0cHM6.mp4")
  },
  motionmend: {
    cover: img("68049c88eed6c111d8a1dd75-start-session-2-aHR0cHM6.png"),
    problemScene: img("66d3d362ea785d53b3a8c0ea-slide-16-9-13-aHR0cHM6.png"),
    outcomeScene: img("66d3d4bf63dc6e8af256d220-slide-16-9-12-aHR0cHM6.png"),
    ptProcess: img("66d53bf61f36b3d8649d9ad0-4-5-24-new-board-aHR0cHM6.png"),
    researchMap: img("66d54306d1107144b4cedab3-research-problems-aHR0cHM6.png"),
    opportunity: img("66d93e745964c5934e6e1a9b-group-77-aHR0cHM6.png"),
    guidedExercise: img("66d93f70fd0706dbee188d71-img-4471-min-aHR0cHM6.png"),
    userFlow: img("66d68eda70e310bd27b61203-user-flow-mm-aHR0cHM6.png"),
    warning: img("66d940650996182ebc4abd46-warning-beep-aHR0cHM6.png"),
    direction: img("66d941e957d0a263c5f055b9-direction-aHR0cHM6.png"),
    accountabilityVideo: video("65ef85d57119bc615e83c4b4-66d3e0dca457cbb2fdb91b0e-value1-transcode-aHR0cHM6.mp4"),
    immersiveVideo: video("65ef85d57119bc615e83c4b4-66d3e3e763dc6e8af26421c1-value2-transcode-aHR0cHM6.mp4"),
    sensorVideo: video("65ef85d57119bc615e83c4b4-66d3e40d9169b29e85e8f59c-value3-transcode-aHR0cHM6.mp4"),
    adaptiveVideo: video("65ef85d57119bc615e83c4b4-66d3e4286f585368667f309a-value4-transcode-aHR0cHM6.mp4"),
    warningVideo: video("65ef85d57119bc615e83c4b4-66d940a234130b98099181fd-warning-transcode-aHR0cHM6.mp4"),
    guidanceVideo: video("65ef85d57119bc615e83c4b4-66d942f64ef777a536f32152-guidance-transcode-aHR0cHM6.mp4"),
    questionVideo: video("65ef85d57119bc615e83c4b4-66da6d44e29ba842782569c9-question-1-transcode-aHR0cHM6.mp4"),
    surveyVideo: video("65ef85d57119bc615e83c4b4-66da6dcab3042c8d1cbc9864-end-survey-transcode-aHR0cHM6.mp4"),
    calibrateVideo: video("65ef85d57119bc615e83c4b4-66da6f1448b4fb8132533e80-calibrate-transcode-aHR0cHM6.mp4"),
    modifiedVideo: video("65ef85d57119bc615e83c4b4-66da6f02f5818146925c869b-modified-transcode-aHR0cHM6.mp4")
  },
  bumble: {
    cover: img("66ccd2d2768b6f25bb7ebdf0-slide-16-9-5-aHR0cHM6.png"),
    research: img("66bf28bb2ff5d8f194252e4c-group-1494-aHR0cHM6.png"),
    persona: img("66d2844ca47f98f92c4b2360-user-05a-aHR0cHM6.png"),
    conceptOverview: img("66d29907798c2af74bf469e7-group-28-aHR0cHM6.png"),
    midFi: img("66d34ed2c73fcd2173fb53a1-frame-40-aHR0cHM6.png"),
    flowDetail: img("66d2a56e6d502f4df0ac36f5-group-44-aHR0cHM6.png"),
    finalOne: img("66d2a56f97d31c822816d09c-group-42-aHR0cHM6.png"),
    explore: img("66d2a56e7f39672a51157950-group-43-aHR0cHM6.png"),
    finalThree: img("66d2a56eef419d3f549ea151-group-41-aHR0cHM6.png"),
    designSystem: img("66d2adeeb0f434de36beb1f5-group-179-aHR0cHM6.png"),
    desktop: img("66d2b1087d46b9947e18b375-group-59-aHR0cHM6.png"),
    watchOne: img("66d2b24bc8d4179d3f93fe50-group-61-aHR0cHM6.png"),
    watchTwo: img("66d2b24b34b2f530f20445ab-group-60-aHR0cHM6.png"),
    mapVideo: video("65ef85d57119bc615e83c4b4-66aca1a2682a005becdddc6b-map-transcode-aHR0cHM6.mp4"),
    profileVideo: video("65ef85d57119bc615e83c4b4-66aca2ac2b34c047cf60a6dd-profile-transcode-aHR0cHM6.mp4"),
    chatVideo: video("65ef85d57119bc615e83c4b4-66aca2b89aa1a6794349c381-chat-transcode-aHR0cHM6.mp4")
  },
  personal: {
    portrait: img("67cf7327afb515b1e954a784-profile3-aHR0cHM6.png"),
    architecture: img("680941265e2ae1b25cb82b78-img-3918-aHR0cHM6.jpg"),
    photography: img("67cf78c3e0e1425f9291ae43-img-8982-aHR0cHM6.jpg"),
    architectureGallery: [
      img("680941265e2ae1b25cb82b78-img-3918-p-2000-aHR0cHM6.jpg"),
      img("68094125bc30272c5d1ccf96-img-5804-p-2000-aHR0cHM6.jpg"),
      img("68094124192ffc58f755b145-img-6193-p-2000-aHR0cHM6.jpg"),
      img("68094260d332683d5b68a15b-img-8528-1-p-2000-aHR0cHM6.jpg"),
      img("680943ecb489e25f52da6f1c-img-8492-p-2000-aHR0cHM6.jpg"),
      img("680943ec94975ed11a88f3af-img-8503-p-2000-aHR0cHM6.jpg")
    ],
    photographyGallery: [
      img("67cf78c3e0e1425f9291ae43-img-8982-p-2000-aHR0cHM6.jpg"),
      img("67cf79cf7d1b0a300eddff97-dfuns-2025-03-01-124614-485-p-2000-aHR0cHM6.jpg"),
      img("67cf78f1e3e964fa77545a2a-fxn-2024-10-17-142212-536-p-2000-aHR0cHM6.jpg"),
      img("67cf783a1f36beeab82b1ba7-dfuns-2024-12-19-160022-469-p-2000-aHR0cHM6.jpg"),
      img("67cf6d76bb48e698f516cbc2-fxn-2024-10-16-165653-899-2-p-2000-aHR0cHM6.jpg")
    ],
    studyGallery: [
      img("66fb923b5f5d42386fccf58a-classicu-2023-08-19-150740-090-p-2000-aHR0cHM6.jpg"),
      img("66e6263b8e6ab0d678b9b6af-img-6360-p-2000-aHR0cHM6.jpg"),
      img("66e6263bf04fad8bb59932c8-img-6366-p-2000-aHR0cHM6.jpg"),
      img("66e65b0a7cfb2ef43a2ac975-copy-4-p-2000-aHR0cHM6.jpg"),
      img("66e65b0ba5b87f5b70358032-copy-p-2000-aHR0cHM6.jpg")
    ]
  }
};

export const crawledPages = [
  "https://www.michaelmli.com/",
  "https://www.michaelmli.com/other-works",
  "https://www.michaelmli.com/about-me",
  "https://www.michaelmli.com/project/nio-internship-project",
  "https://www.michaelmli.com/project/noteful-design-case-study",
  "https://www.michaelmli.com/project/motionmend",
  "https://www.michaelmli.com/project/bumble-spots"
];
