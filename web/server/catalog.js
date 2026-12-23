// Shipped only in the server bundle. Public listings include just the first lesson.
export const categories = [
  'Design',
  'Photography',
  '3D & Motion',
  'Illustration',
  'Development',
  'Marketing',
]
export const levels = ['Beginner', 'Intermediate', 'Advanced']
const workshops = [
  [
    '3D Art in Blender',
    'Luca Rossi',
    2,
    0,
    49,
    'Turn a simple curve into a sculptural glass loop. Build a small studio scene and take home a finished poster render, from the first bend to the final reflection.',
    [
      'Block out the silhouette',
      20,
      'Start with a front view and add a Bézier circle. In Edit Mode, select two opposite control points and scale them along X. Set the handle type to Automatic for a smooth outline. In the curve geometry settings, increase the round bevel depth until the tube fills about a third of the opening.\n\nMake three variations using only the control points. Zoom out to a thumbnail. Pick the one where you can still see a clear shape in the empty space.',
    ],
    [
      'Weave the loop',
      30,
      'Subdivide the circle once. Move alternating points forward and back along Y while looking from above. From the front, move two opposing points past the center to create a crossing. Use the side view to leave at least two bevel radii between the crossing sections.\n\nDuplicate the curve before experimenting. Compare a tight and a loose crossing in silhouette.',
    ],
    [
      'Light the glass',
      35,
      'In Cycles, give the object a Principled BSDF material. Try a warm orange base color, transmission weight 1, roughness 0.12 and IOR 1.45. Place a large white plane behind the object. Set a broad area light above and to its left.\n\nMove a second narrow light behind the curve until the highlight separates the back edge from the foreground. Adjust the light before you change the material.',
    ],
    [
      'Make a poster render',
      25,
      'Use a long focal length and back the camera away to flatten perspective. Set a 4:5 output and let one bend leave the frame. Render a small sample, looking for tangent edges that just touch the frame or each other.\n\nAdjust the crop, enable denoising and save a full resolution PNG. Compare it to the first thumbnail and note what happened to the negative space.',
    ],
  ],
  [
    'UI Design Essentials in Figma',
    'Mina Park',
    0,
    0,
    39,
    'Design a fitness dashboard that works on a small screen. Build a reusable component set, look at real content constraints and connect your screens into a prototype.',
    [
      'Design around one task',
      15,
      'Start with a phone frame 390 pixels wide. Write one sentence describing what a returning runner needs today. Place the most useful number first, followed by its unit and time range. Reserve one primary action.\n\nLay this out in grayscale using just three text sizes. Cover up the labels and check whether the action is still easy to find.',
    ],
    [
      'Build a flexible card',
      30,
      'Group the metric and unit in a horizontal auto layout with baseline alignment. Put the label, metric and trend in a vertical stack with 12 pixels of space. Add 20 pixels of padding and make the width fill its parent.\n\nMake it a component. Compare instances with “3 km” and “1,240 steps” in a 320 pixel frame. Fix wrapping at the component level.',
    ],
    [
      'Connect and test',
      25,
      'Duplicate the dashboard, replace the main metric with a weekly chart and add a back action. Use the Prototype tab to connect the card to the detail frame. Use an instant transition first.\n\nGive someone the prototype with the goal of finding their weekly distance. Record where they tap first and revise that label.',
    ],
  ],
  [
    'Cinematic Portrait Photography',
    'Elliot Brooks',
    1,
    1,
    45,
    'Shoot a three-frame portrait story using available light, a single location and deliberate color choices. A phone camera works too.',
    [
      'Read the light',
      20,
      'Find open shade near the edge of a building. Have your subject rotate slowly while you watch the catchlights in their eyes. Pause when one cheek is bright and a soft shadow falls on the other.\n\nLock the exposure on the lit cheek. Take one frame facing the light and one turned away. Compare the outline of the jaw and the mood in each frame.',
    ],
    [
      'Direct a gesture',
      30,
      'Choose a background that contrasts with the wardrobe. Frame a medium shot with space in the direction of the gaze. Give your subject a simple movement such as looking toward a sound.\n\nPhotograph the beginning, middle and end of the motion. Select a moment when the shoulders and eyes point in different directions.',
    ],
    [
      'Edit a short sequence',
      30,
      'Pick a wide frame for context, a medium frame for gesture and a close-up for expression. Match white balance on a neutral object in each frame. Pull highlights back only far enough to retain detail.\n\nArrange the three photos in order and remove any pair that tells the same part of the story.',
    ],
  ],
  [
    'Textures & Materials in 3D',
    'Arjun Rao',
    2,
    2,
    59,
    'Pair polished chrome with a tactile fiber surface in a single still life. This workshop assumes you already know your way around Blender.',
    [
      'Shape the reflection',
      25,
      'Use a torus and a smooth sphere. Give the torus metallic weight 1 and roughness 0.15. Put a large white card beside it and a dark card opposite. The boundaries between those cards will describe the curvature.\n\nMove one card in small increments and save three viewport renders.',
    ],
    [
      'Comb a fiber field',
      40,
      'Apply scale on the sphere and add empty hair curves with the sphere selected. Use the Add brush to distribute guide hairs, then comb them toward one pole. Use Interpolate Hair Curves to build density.\n\nVary strand lengths slightly and tint the tips a lighter blue. Check for gaps along the silhouette.',
    ],
    [
      'Balance the materials',
      30,
      'Move the sphere until the blue is visible in the chrome. Add a wide rim light at a grazing angle to show the direction of the fibers.\n\nCompare two renders at half size. Choose the one where the surfaces still feel distinct in grayscale.',
    ],
  ],
  [
    'Brand Identity & Typography',
    'Sofia Ellis',
    0,
    1,
    35,
    'Create a compact visual identity for a fictional publisher. Set a wordmark and apply it to a family of three book covers.',
    [
      'Write the brief',
      15,
      'Give the publisher a short name and choose two contrasting qualities, such as playful and precise. Sketch six arrangements of the same word using only black ink.\n\nCircle the version that stays recognizable at the size of a postage stamp.',
    ],
    [
      'Set an optical rhythm',
      25,
      'Set the word in a heavy sans serif and enlarge it until you can see the spaces between letters as shapes. Start with the tightest pair. Adjust the rest so the spaces feel equal in area.\n\nTurn the word upside down to judge spacing without reading it.',
    ],
    [
      'Extend the system',
      35,
      'Draw a six-column grid on a book cover. Lock the wordmark to five columns and align a single symbol to the last two. Choose one vivid paper color.\n\nMake three variations by changing the symbol scale and paper color while keeping the grid fixed. Check the covers as a set.',
    ],
  ],
  [
    'Illustrating Everyday Stories',
    'Isabel Cruz',
    3,
    0,
    0,
    'Use a limited palette to turn a familiar corner of your neighborhood into a small editorial illustration.',
    [
      'Find the big shapes',
      15,
      'Pick a scene with a foreground object, a person and a background. Draw a tiny rectangle and fill it with five shapes. Skip all facial features.\n\nRepeat the drawing with the person off center. Look for a silhouette that suggests a clear gesture.',
    ],
    [
      'Choose four colors',
      20,
      'Choose a dark green and a pale cream for the widest value contrast. Add a mid-tone mint and a small area of warm coral. Assign a single color to each shape.\n\nConvert the sketch to grayscale to check that the main figure separates from the background.',
    ],
    [
      'Add texture selectively',
      20,
      'Use a dry brush on the foreground only. With a smaller brush, draw one repeated detail such as a leaf vein or a fold of fabric.\n\nView the scene at postcard size. Remove any texture that competes with the gesture. Export the final image.',
    ],
  ],
  [
    'Landscape Photography',
    'Theo Morgan',
    1,
    0,
    29,
    'Learn to see depth in an outdoor scene and edit a landscape without losing the atmosphere of the day.',
    [
      'Separate the planes',
      15,
      'Locate a near texture, a middle-distance shape and a far horizon. Change your camera height until those layers overlap just enough to connect them.\n\nTake two photographs from different heights and compare the depth.',
    ],
    [
      'Introduce scale',
      25,
      'Find a recognizable element such as a tree or a small roof. Place it against a simple patch of sky or a distant ridge. Leave enough space for the eye to travel toward it.\n\nTry a second frame without it. Notice how your sense of distance changes.',
    ],
    [
      'Keep the haze',
      20,
      'Set the white and black points conservatively. Make a soft mask for the foreground and increase local contrast there. Leave the distant hills softer and cooler.\n\nCompare the result at thumbnail size and reduce the mask strength if the ridge looks cut out.',
    ],
  ],
  [
    'Art Direction for Campaigns',
    'Nia James',
    5,
    1,
    39,
    'Take a product launch from a one-sentence promise to a small campaign with a consistent visual language.',
    [
      'Name the promise',
      15,
      'Choose a household product. Describe the moment someone reaches for it and the single feeling you want to evoke. Replace broad words like premium with observable details.\n\nWrite three possible headlines under six words each.',
    ],
    [
      'Build the shot list',
      25,
      'Choose a background color, a lighting direction and a signature crop. Plan three frames showing the whole product, one texture and the product in use.\n\nDraw each as a thumbnail and mark an area for copy.',
    ],
    [
      'Adapt for delivery',
      30,
      'Mock up a wide banner, a square post and a vertical story. Preserve the visual cue that matters most in each crop.\n\nShow the three layouts without the logo. Ask a viewer what connects them, then strengthen the weakest link.',
    ],
  ],
  [
    'Creative Coding with CSS',
    'Dev Shah',
    4,
    0,
    25,
    'Build a responsive poster with native CSS grids, fluid typography and a small motion detail. Bring a text editor and a browser.',
    [
      'Create a grid',
      20,
      'Make an article with a heading and three spans. Set the article to display: grid and grid-template-columns: repeat(3, 1fr). Give each span a different background and aspect-ratio: 1.\n\nUse grid-column: 1 / -1 on the heading. Resize the browser and observe which dimensions scale.',
    ],
    [
      'Set fluid type',
      20,
      'Set the heading font-size to clamp(2rem, 7vw, 7rem) and line-height to 0.95. Use a gap of 1rem on the article.\n\nTest at 320 and 1440 pixels wide. Adjust the middle value until the headline wraps where you intend.',
    ],
    [
      'Design a motion detail',
      25,
      'Set border-radius: 50% on one square. Under @media (prefers-reduced-motion: no-preference), add a transition on transform lasting 300ms and a small translateY on article hover.\n\nToggle reduced motion in your device settings. The static poster should communicate the same hierarchy.',
    ],
  ],
]

export const samples = workshops.map(
  ([title, instructor, category, level, price, description, ...lessons], i) => ({
    _id: 'f0000000000000000000000' + i,
    title,
    instructor,
    category: categories[category],
    level: levels[level],
    price,
    description,
    imageUrl: i ? '/art/cover-' + i + '.webp' : '/art/glass.webp',
    avatar: '/art/avatar-' + i + '.webp',
    lessons: lessons.map(([title, minutes, body]) => ({ title, minutes, body })),
    sample: true,
  }),
)
export function preview(course) {
  const {
    _id,
    title,
    description,
    instructor,
    imageUrl,
    avatar,
    category,
    level,
    price,
    sample,
    lessons = [],
  } = course
  return {
    _id,
    title,
    description,
    instructor,
    imageUrl,
    avatar,
    category,
    level,
    price,
    sample,
    lessons: lessons.map(({ title, minutes, body }, index) => ({
      title,
      minutes,
      ...(!index && { body }),
    })),
  }
}

function validText(t, max) {
  return typeof t === 'string' && t.trim().length > 0 && t.length <= max
}
export function validateCourse(input) {
  if (!input) return null
  const { title, description, imageUrl, price, category, level, lessons } = input
  if (
    !validText(title, 90) ||
    !validText(description, 2000) ||
    !validText(imageUrl, 1000) ||
    !/^https:\/\/[^\s/]+\//i.test(imageUrl) ||
    !URL.canParse(imageUrl) ||
    !Number.isFinite(price) ||
    price < 0 ||
    price > 10000 ||
    +price.toFixed(2) !== price ||
    !categories.includes(category) ||
    !levels.includes(level) ||
    !Array.isArray(lessons) ||
    lessons.length < 2 ||
    lessons.length > 40 ||
    lessons.some(
      (l) =>
        !validText(l?.title, 100) ||
        !validText(l.body, 12000) ||
        !Number.isInteger(l.minutes) ||
        l.minutes < 1 ||
        l.minutes > 600,
    )
  )
    return null
  return {
    title: title.trim(),
    description: description.trim(),
    imageUrl,
    price,
    category,
    level,
    lessons: lessons.map(({ title, minutes, body }) => ({
      title: title.trim(),
      minutes,
      body: body.trim(),
    })),
  }
}
