import { architectureMedia } from "./architectureMedia.js";
import { localize } from "../i18n/index.js";

// Architecture studio work from CMU, rebuilt from Michael's portfolio PDFs (see
// public/assets/michaelmli/images/architecture). Each project leads with the design, then the
// research and process behind it. Images are referenced as "folder/name"; every image has an
// -sm.jpg (800px) and an -lg.jpg (1600px, 2400px for boards and long sections).
const BASE = "assets/michaelmli/images/architecture/";

export function archImage(id) {
  const [w, h] = architectureMedia[id] || [1600, 1200];
  return { id, sm: `${BASE}${id}-sm.jpg`, lg: `${BASE}${id}-lg.jpg`, w, h };
}

const architectureProjectsEn = [
  {
    slug: "koshi-tappu",
    folder: "koshi",
    title: "Koshi Tappu Community Shelter",
    short: "Koshi Tappu Shelter",
    tab: "Shelter",
    kicker: "Community shelter · Nepal",
    cover: "final-model",
    opener: {
      kind: "turntable",
      label: "Turn the model",
      hint: "Drag across the model to walk around it",
      frames: [["model-front", "Front"], ["model-front-perspective", "Front perspective"], ["model-front-lifted", "Front, lifted"], ["model-back-perspective", "Back perspective"], ["model-back", "Back"]],
    },
    turns: [
      ["Weaving won", "Five idea models tried thatch, leaves, curved weaves, layers and clay. Layering and weaving worked best, so they carried into the second round."],
      ["One idea, three ways", "Instead of three new ideas, I made three versions of the same idea at 3/4″ scale, to see how people and other species would move through it."],
      ["What the test model asked for", "A better roof structure, a better weaving technique for the floor, and structure on the outside for rhythm."],
    ],
    lede: "A shelter woven from local bamboo and typha that shields people from a harsh climate and gives them a place to rest, talk and gather.",
    intro: [
      "The shelter is built in the Koshi Tappu Wildlife Reserve in Nepal, a tropical and subtropical savanna grassland and wetland: hot and humid, with strong sun and a monsoon season that can flood the land.",
      "My concept was to use local materials, and the qualities of those materials, to build a shelter that protects people from that environment while inviting them to stay.",
    ],
    specs: [
      ["Course", "48-200 Poiesis Studio III"],
      ["Term", "Fall 2022"],
      ["Faculty", "Laura Garofolo, Priyanka Bista"],
      ["Site", "Koshi Tappu Wildlife Reserve, Nepal"],
      ["Materials", "Bamboo, typha weave, wire"],
      ["Model scale", "3/4″ = 1′-0″"],
    ],
    sections: [
      {
        id: "shelter",
        group: "Design",
        title: "The woven shelter",
        text: [
          "The structure is bamboo, with walls and floors woven from typha. The roof is bamboo too, held by wire reinforcements tied back to the exterior poles.",
        ],
        blocks: [
          { layout: "pair", items: [["final-model", "Final model"], ["cover-roof", "The roof structure"]] },
        ],
      },
      {
        id: "weave",
        group: "Design",
        title: "A weave that responds",
        text: [
          "The weave changes density with orientation: tighter on the south face for protection, looser on the north so the wind can pass through.",
          "Woven surfaces give a little when someone steps or lies on them, taking the shape of the body. Openings placed in the woven floor become places to talk, where people sit on the weave with their legs hanging out of the structure. In Nepal, woven surfaces and beds are often where people gather to talk, and the design carries that over.",
        ],
        blocks: [
          { layout: "trio", items: [["detail-roof", "Roof structure"], ["detail-wire", "Wire reinforcements"], ["detail-floor", "Woven flooring"]] },
          { layout: "full", items: [["experiential-drawing", "Experiential drawing: climate, sections, materials and how people use the weave"]] },
        ],
      },
      {
        id: "context",
        group: "Design",
        title: "Built with the community",
        text: [
          "Because the shelter uses local materials, the people who live there can take part in building it, so the design brings in the community from the start.",
          "A 1/8″ massing model placed the shelter on its site and oriented it, and showed how it fits into a line of shelters designed across the studio.",
        ],
        blocks: [
          { layout: "pair", items: [["context-birdseye", "Bird’s-eye view in context, with the adjacent shelters"], ["massing-model", "Massing model, 1/8″ = 1′-0″"]] },
        ],
      },
      {
        id: "biome",
        group: "Research",
        title: "Site and biome",
        text: [
          "The research looked at the biome: tropical and subtropical grasslands, savannas and shrublands. Tall grass grows 6 to 8 feet high, it is warm most of the year, and heavy rain falls in a few months.",
          "Koshi Tappu also struggles with conflict between people and animals, which often come into villages and destroy crops and houses.",
        ],
        blocks: [
          { layout: "pair", items: [["biome-grasslands", "Grasslands, savannas and shrublands: climate and rainfall"], ["biome-conflict", "Koshi Tappu Wildlife Reserve and human-animal conflict"]] },
          { layout: "full", items: [["biome-food-web", "Animal food web and adaptations in the tropical savanna"]] },
        ],
      },
      {
        id: "tharu",
        group: "Research",
        title: "Learning from the Tharu house",
        text: [
          "The project started with the region’s vernacular housing. I studied how the Tharu house responds to its climate, including its woven enclosures, and adapted those techniques in my own design.",
        ],
        blocks: [
          { layout: "trio", tall: true, items: [["tharu-house", "Typical Tharu house: plan and sections"], ["tharu-airflow", "Airflow and temperature"], ["tharu-construction", "Culture and construction"]] },
        ],
      },
      {
        id: "ideas",
        group: "Process",
        title: "Five idea models",
        funnel: [
          ["5 idea models", ["idea-1a", "idea-1b", "idea-1c", "idea-1d", "idea-1e"]],
          ["3 sketch models", ["sketch-2a", "sketch-2b", "sketch-2c"]],
          ["1 test model", ["test-model"]],
          ["Final model", ["final-model"]],
        ],
        text: [
          "I made five idea models from natural materials found in Schenley Park and materials that resemble them. Each one takes something from the savanna grassland and wetland biome, so the space adapts to the climate and uses local elements. Weaving runs through most of them, after the Tharu house; clay and leaves stand in for materials found on site.",
        ],
        blocks: [
          {
            layout: "grid",
            items: [
              ["idea-1a", "1a: a woven, thatched roof lifted up for airflow and shade"],
              ["idea-1b", "1b: leaves as camouflage from predators"],
              ["idea-1c", "1c: curved, woven floor, wall and roof that shelter without fully enclosing"],
              ["idea-1d", "1d: layers with gaps for airflow; woven walls let air through"],
              ["idea-1e", "1e: clay and mud as enclosure"],
            ],
          },
        ],
      },
      {
        id: "sketch-models",
        group: "Process",
        title: "Three sketch models",
        text: [
          "Layering and weaving worked best, so they carried into the second round. Instead of three new ideas, I made three versions of the same idea at 3/4″ scale, to see how people and other species would move through the structure.",
        ],
        blocks: [
          { layout: "trio", items: [["sketch-2a", "2a: layered, woven walls with slits facing southeast to let the wind through"], ["sketch-2b", "2b: wall, roof and floor as one curved, woven element"], ["sketch-2c", "2c: overlapping structure, with walls only where shade is needed"]] },
        ],
      },
      {
        id: "assembly",
        group: "Process",
        title: "Testing the assembly",
        text: [
          "A test model of the first section of the shelter showed how the roof would sit on the walls and how the floor would be woven. It told me I needed a better roof structure, a better weaving technique for the floor, and structure on the outside for rhythm.",
          "Sketches worked out the general form: slits in the walls for the wind, and a floor organized around places to talk.",
        ],
        blocks: [
          { layout: "pair", items: [["test-model", "Test model, 3/4″ = 1′-0″"], ["process-drawing", "Process drawing: wall slits and the floor’s conversation spaces"]] },
          { layout: "quad", caption: "Initial sketches: wind direction, wall placement, structure and space organization", items: ["sketch-1", "sketch-2", "sketch-3", "sketch-4"] },
        ],
      },
    ],
  },
  {
    slug: "folding-light",
    folder: "theatre",
    title: "Folding Through Light Theatre",
    short: "Folding Through Light",
    tab: "Theatre",
    kicker: "Theatre · Pittsburgh",
    cover: "hero-night",
    opener: {
      kind: "floors",
      label: "Walk the floors",
      hint: "Pick a level",
      frames: [["plan-roof", "Roof"], ["plan-second", "Floor 2"], ["plan-first", "Floor 1"], ["site-plan", "Site"]],
      start: 2,
    },
    turns: [
      ["Two streets, mapped first", "Before designing, I mapped Forbes and Craig: frontages, transit, how busy each block is, what the buildings around it are used for, and how sunlight crosses the site."],
      ["The house, tested in variations", "Studies of the theatre’s shell, acoustic liner and seating ended with one selected variation, checked against its sight lines."],
      ["Two routes, tied together", "Theatregoers and students get one route, staff and actors another, joined by vertical circulation."],
    ],
    lede: "A theatre whose folded face compresses and extrudes to open views of the stage inside, making the building a beacon on a busy corner.",
    intro: [
      "The architecture creates movement across its face by compressing and extruding the form, opening views into the interior and the theatre itself.",
      "The theatre works as a beacon that draws students and theatregoers inside and gives the building a presence on the corner of the intersection. Visitors enter through the main entrance on Forbes and Craig.",
    ],
    specs: [
      ["Course", "48-105 Poiesis Studio II"],
      ["Term", "Spring 2022"],
      ["Faculty", "Hal Hayes, Phyllis Kim"],
      ["Site", "Forbes Avenue & Craig Street, Pittsburgh"],
      ["Program", "Theatre"],
    ],
    sections: [
      {
        id: "beacon",
        group: "Design",
        title: "A beacon on the corner",
        text: [],
        blocks: [
          { layout: "pair", items: [["street", "Street view at Forbes and Craig"], ["aerial", "Aerial view"]] },
          { layout: "pair", items: [["lobby", "Lobby"], ["auditorium", "Theatre"]] },
        ],
      },
      {
        id: "drawings",
        group: "Design",
        title: "The long section",
        text: [],
        blocks: [
          { layout: "pan", items: [["long-section", "Long section"]] },
        ],
      },
      {
        id: "circulation",
        group: "Design",
        title: "Circulation and program",
        text: [
          "Separate routes serve theatregoers and students, and staff and actors, tied together by vertical circulation. The program steps from front of house to the house and back of house across four levels.",
        ],
        blocks: [
          { layout: "pair", tall: true, items: [["circulation", "Circulation diagram"], ["program", "Program diagram"]] },
        ],
      },
      {
        id: "renderings",
        group: "Design",
        title: "Analytique and hand rendering",
        text: [],
        blocks: [
          { layout: "pair", items: [["analytique", "Analytique drawing"], ["hand-rendering", "Hand-drawn rendering"]] },
        ],
      },
      {
        id: "models",
        group: "Design",
        title: "Final models",
        text: [],
        blocks: [
          { layout: "grid", caption: "Final model", items: ["model-1", "model-2", "model-3", "model-4", "model-5", "model-6"] },
        ],
      },
      {
        id: "site",
        group: "Research",
        title: "Site analysis",
        text: [
          "Before designing, I mapped the two streets the site sits on: their frontages, transit, how busy each block is, what the buildings around it are used for, and how sunlight moves across the site through the day and the seasons.",
        ],
        blocks: [
          { layout: "pair", items: [["forbes", "Forbes Avenue"], ["craig", "Craig Street"]] },
          { layout: "trio", items: [["transit", "Transit"], ["density", "Activity density"], ["function", "Function"]] },
          { layout: "full", items: [["sunlight", "Sunlight and shadow analysis at 9am, 12pm and 3pm, across the seasons"]] },
          { layout: "full", items: [["extra-cartesian", "Extra-Cartesian drawing of Craig Street: demographics and timelines"]] },
        ],
      },
      {
        id: "precedent",
        group: "Process",
        title: "Precedent study",
        text: [
          "A precedent study in elevation, then a series of studies of the theatre’s shell, acoustic liner and seating, ending with the selected variation and its sight lines.",
        ],
        blocks: [
          { layout: "pair", items: [["precedent-elevation-1", "Elevation"], ["precedent-elevation-2", "Elevation"]] },
          { layout: "grid", caption: "Shell and seating studies", items: ["precedent-study-1", "precedent-study-2", "precedent-study-3", "precedent-study-4", "precedent-study-5", "precedent-study-6", "precedent-study-7", "precedent-study-8", "precedent-study-9"] },
          { layout: "pair", items: [["precedent-obliques", "Elevation obliques: selected variation"], ["seating-views", "Seating and views"]] },
        ],
      },
    ],
  },
  {
    slug: "cascading-canopy",
    folder: "canopy",
    title: "Cascading Canopy Culinary Institute",
    short: "Cascading Canopy",
    tab: "Culinary school",
    kicker: "Culinary school · Pittsburgh",
    cover: "aerial",
    opener: {
      kind: "evolution",
      label: "Watch the form grow",
      hint: "Drag to step from the first drawing to the final model",
      frames: [["field-drawing", "Field drawing"], ["field-model", "Field model"], ["massing-1", "Test massing"], ["topo-1", "On the site"], ["parti-2", "The roof drops"], ["model-1", "Final model"], ["aerial", "In the park"]],
    },
    turns: [
      ["Massing that didn’t engage", "Test massings placed program blocks in the field model’s voids with the mesh over them, but the two barely engaged, which pushed us to further iterations."],
      ["Let the roof drop", "The second parti brings the roof down, cascading into the forest so the city and the park blend together."],
      ["Public above, private below", "The program becomes more private the further down it goes, and the second level’s interior walls stay flexible for classes."],
    ],
    lede: "A culinary school at the edge of Frick Park, under a timber canopy that cascades down into the trees until city and forest blur together.",
    intro: [
      "We set out to bridge the urban conditions of the site with the natural environment of Frick Park, blending the two until they disappear into each other.",
      "The idea comes from the chef Jeong Kwan, a Buddhist nun in South Korea who believes the key to being a good chef is being one with nature. Her garden sits at the edge of the forest, and she makes no attempt to separate the two: she lets it thrive with the forest.",
    ],
    specs: [
      ["Course", "48-200 Poiesis Studio III"],
      ["Term", "Fall 2022"],
      ["Faculty", "Laura Garofolo, Priyanka Bista"],
      ["Partner", "Andy Jiang"],
      ["Site", "Edge of Frick Park, Pittsburgh"],
      ["Structure", "Cross-laminated timber, ETFE roof"],
    ],
    sections: [
      {
        id: "canopy",
        group: "Design",
        title: "A canopy into the park",
        text: [
          "The triangular language of the roof carries into the patches of grass and paths that run through the open areas of the site; some rise at one or two corners to follow the undulating roof.",
          "Apertures in the canopy open toward the park, so visitors feel the outdoors while inside and sunlight pours into the public spaces. Walls open with windows to the park on the east, while the west side has almost none.",
        ],
        blocks: [
          { layout: "full", items: [["aerial", "Axonometric aerial view, from the northeast"]] },
          { layout: "trio", items: [["interior-hall", "Main hall"], ["interior-dining", "Dining"], ["kitchen", "Teaching kitchen"]] },
          { layout: "pair", items: [["interior-terrace", "Terrace"], ["park-view", "Looking out to Frick Park"]] },
        ],
      },
      {
        id: "levels",
        group: "Design",
        title: "Three levels, two paths",
        text: [
          "The building has three levels. The first floor holds the public program, and the program becomes more private the further down it goes. On the second level, interior walls are fully flexible, so classrooms can be rearranged for different activities.",
          "Circulation splits into public and student routes and private and service routes, shown in red and blue, to keep service lines efficient and the students’ experience clear.",
        ],
        blocks: [
          { layout: "full", items: [["long-section", "Sectional perspectives"]] },
          { layout: "stepper", items: [["plan-first", "Floor 1"], ["plan-lower-1", "Floor −1"], ["plan-lower-2", "Floor −2"]] },
          { layout: "pair", tall: true, items: [["circulation", "Circulation: public and student, private and service"], ["program", "Program by level"]] },
        ],
      },
      {
        id: "parti",
        group: "Design",
        title: "Parti",
        text: [
          "The first parti builds the form by placing the field model on the site and dividing the program into public and private along the roads and paths, with apertures directed into Frick Park.",
          "The second shows the idea of blending into nature: the roof descends, cascading down into the forest.",
        ],
        blocks: [
          { layout: "trio", items: [["parti-1", "Parti 1: field model, program and openings to the park"], ["parti-2", "Parti 2: the roof drops to merge with the ground"], ["exploded", "Form diagram"]] },
        ],
      },
      {
        id: "climate",
        group: "Design",
        title: "Built for the climate",
        text: [
          "The building is cross-laminated timber with an ETFE foil roof that lets sunlight through. Good insulation, sustainable materials and passive solar strategies in the apertures and roof keep the interior warm in winter and cool in summer.",
        ],
        blocks: [
          { layout: "pair", items: [["wall-section", "Wall section"], ["solar", "Passive solar strategy, summer and winter"]] },
        ],
      },
      {
        id: "models",
        group: "Design",
        title: "Final models",
        text: [],
        blocks: [
          { layout: "pair", items: [["moment-model", "Moment model: Floor −2 classroom and Floor 1 lobby"], ["model-lobby", "Moment model"]] },
          { layout: "grid", caption: "Final model", items: ["model-1", "model-2", "model-3", "model-4", "model-5", "model-6", "model-7", "model-8"] },
          { layout: "pair", items: [["site-model-1", "Site model"], ["site-model-2", "Site model"]] },
        ],
      },
      {
        id: "field",
        group: "Process",
        title: "Field drawing and model",
        text: [
          "The field drawing combines the plans of two precedents, composed through Jeong Kwan’s philosophy. It follows her lotus tea, where she unfolds the flower piece by piece: the drawing unfolds the precedents’ walls and joins them through the holes.",
          "The field model was built from that drawing, emphasizing its faint triangulation. Test massings placed program blocks in the model’s voids with the mesh over them, but the two elements barely engaged, which pushed us to further iterations.",
        ],
        blocks: [
          { layout: "pair", items: [["field-drawing", "Field drawing"], ["field-model", "Field model"]] },
          { layout: "quad", items: [["massing-1", "Field model"], ["massing-2", "Field model"], ["topo-1", "Field model on the site"], ["topo-2", "Field model on the site"]] },
        ],
      },
      {
        id: "research",
        group: "Research",
        title: "Site, city and chef",
        text: [
          "Pittsburgh has sharp swings in temperature and high precipitation, and its industrial history left soil too polluted for farming on site. The site itself is a steep slope that channels cold air down in winter and hot air in summer and blocks natural light, but it also allows stepped construction that brings light into every level.",
          "The context board maps every path into the site, highlighted in red, and the neighborhood’s demographics: little diversity and a large student population.",
          "Jeong Kwan’s beliefs led to a field model of zigzagging walls and columns that gradually dissolve into columns alone. From it we developed a light canopy that extends over the whole complex and blends into the tree canopy of Frick Park.",
        ],
        blocks: [
          { layout: "full", items: [["board-biome", "Climate analysis board"]] },
          { layout: "full", items: [["board-context", "Context analysis board"]] },
          { layout: "full", items: [["board-chef", "Chef analysis board: Jeong Kwan"]] },
        ],
      },
    ],
  },
];

// The Architecture window lists the projects; each project opens as its own case-study page.
export const architecturePath = (slug) => (slug ? `#/case/${slug}` : "#/architecture");
export const isArchitectureSlug = (slug) => architectureProjectsEn.some((project) => project.slug === slug);

// Shown in the visitor's language (src/i18n).
export const architectureProjects = localize(architectureProjectsEn).map((project) => ({ ...project, kind: "architecture" }));
