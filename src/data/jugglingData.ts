export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';
export type UserGoal = 'basics' | 'tricks' | 'fitness' | 'records';
export type BallSkinId = 'fly_juggler' | 'tennis' | 'led' | 'classic' | 'fire' | 'rainbow';
export type PatternStyle =
  | 'cascade'
  | 'reverse_cascade'
  | 'half_shower'
  | 'full_shower'
  | 'columns'
  | 'box'
  | 'mills_mess'
  | 'fountain';

export interface BallSkin {
  id: BallSkinId;
  name: string;
  subtitle: string;
  previewImage?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}

export interface JugglingSkill {
  id: string;
  name: string;
  siteswap: string;
  balls: number;
  style: PatternStyle;
  tier: number; // 0..5 in skill tree
  column: number; // 0..2 horizontal column in skill tree
  parentIds: string[];
  childIds: string[];
  difficulty: string;
  targetThrowsToPass: number;
  defaultSpeed: number;
  summary: string;
  videoLessonSteps: {
    title: string;
    cue: string;
    highlightPhase: 'throw_right' | 'throw_left' | 'peak' | 'cross' | 'catch';
  }[];
  commonMistake: string;
}

export const BALL_SKINS: BallSkin[] = [
  {
    id: 'fly_juggler',
    name: 'Fly Juggler Pro',
    subtitle: 'Signature green & white leather circus stage balls',
    previewImage: '/src/assets/images/ball_fly_juggler_1797540348634.jpg',
    primaryColor: '#059669',
    secondaryColor: '#FFFFFF',
    accentColor: '#064E3B',
  },
  {
    id: 'tennis',
    name: 'Tennis Balls',
    subtitle: 'High-visibility classic tennis balls for fast drills',
    previewImage: '/src/assets/images/ball_tennis_1797540348383.jpg',
    primaryColor: '#BEF264',
    secondaryColor: '#FFFFFF',
    accentColor: '#65A30D',
  },
  {
    id: 'led',
    name: 'Crimson Glow LED',
    subtitle: 'Bright glowing red spheres to track arcs in low light',
    primaryColor: '#DC2626',
    secondaryColor: '#FEE2E2',
    accentColor: '#991B1B',
  },
  {
    id: 'classic',
    name: 'Christmas Candy',
    subtitle: 'Festive red & white peppermint-striped juggling balls',
    primaryColor: '#DC2626',
    secondaryColor: '#FFFFFF',
    accentColor: '#991B1B',
  },
  {
    id: 'fire',
    name: 'Blaze Trail',
    subtitle: 'Warm flame trail showing throw velocity and angle',
    primaryColor: '#EA580C',
    secondaryColor: '#FDE047',
    accentColor: '#9A3412',
  },
  {
    id: 'rainbow',
    name: 'Color Track',
    subtitle: 'Distinct color per ball to follow each hand easily',
    primaryColor: '#059669',
    secondaryColor: '#0284C7',
    accentColor: '#D97706',
  },
];

export const SKILLS_TREE: JugglingSkill[] = [
  {
    id: '1_ball_toss',
    name: '1-Ball Arc',
    siteswap: '1',
    balls: 1,
    style: 'cascade',
    tier: 0,
    column: 1,
    parentIds: [],
    childIds: ['2_ball_exchange'],
    difficulty: 'Starter',
    targetThrowsToPass: 12,
    defaultSpeed: 0.9,
    summary: 'Master an even, consistent arc between your left and right hands just above eye level.',
    videoLessonSteps: [
      { title: 'Ready Stance', cue: 'Bend elbows at 90 degrees near your waist and keep your shoulders relaxed.', highlightPhase: 'catch' },
      { title: 'Crossing Arc', cue: 'Scoop and throw from the inside out so the peak sits centered in front of you.', highlightPhase: 'throw_right' },
      { title: 'Silent Catch', cue: 'Catch softly with your opposite hand without reaching forward or lunging.', highlightPhase: 'throw_left' },
    ],
    commonMistake: 'Throwing the ball forward away from your body instead of keeping it in one flat plane.',
  },
  {
    id: '2_ball_exchange',
    name: '2-Ball Exchange',
    siteswap: '330',
    balls: 2,
    style: 'cascade',
    tier: 1,
    column: 1,
    parentIds: ['1_ball_toss'],
    childIds: ['3_ball_cascade'],
    difficulty: 'Beginner',
    targetThrowsToPass: 16,
    defaultSpeed: 0.95,
    summary: 'Build the "Throw – Throw – Catch – Catch" timing before adding a third ball.',
    videoLessonSteps: [
      { title: 'First Throw', cue: 'Launch ball #1 cleanly from your dominant hand on a steady arc.', highlightPhase: 'throw_right' },
      { title: 'Second Throw at Peak', cue: 'Just as ball #1 reaches its apex, throw ball #2 underneath it.', highlightPhase: 'peak' },
      { title: 'No Hand-Offs', cue: 'Never pass the second ball sideways across your hands—toss both into the air.', highlightPhase: 'catch' },
    ],
    commonMistake: 'Handing the second ball across horizontally instead of throwing two matching arcs.',
  },
  {
    id: '3_ball_cascade',
    name: '3-Ball Cascade',
    siteswap: '3',
    balls: 3,
    style: 'cascade',
    tier: 2,
    column: 1,
    parentIds: ['2_ball_exchange'],
    childIds: ['reverse_cascade', 'columns', 'four_ball_fountain'],
    difficulty: 'Core Foundation',
    targetThrowsToPass: 20,
    defaultSpeed: 1.0,
    summary: 'The signature 3-ball juggling foundation that unlocks every advanced branch and higher numbers.',
    videoLessonSteps: [
      { title: 'Start with Two Balls', cue: 'Hold two balls in your dominant hand and one in your other hand; throw first from the two-ball hand.', highlightPhase: 'throw_right' },
      { title: 'Steady 1-2-3 Rhythm', cue: 'Release the next throw right as the previous ball begins descending from its peak.', highlightPhase: 'peak' },
      { title: 'Continuous Figure-8', cue: 'Keep scooping from outside to inside so the pattern traces a clean infinity loop.', highlightPhase: 'cross' },
    ],
    commonMistake: 'Rushing throws too early, causing balls to collide in the middle.',
  },
  {
    id: 'reverse_cascade',
    name: 'Reverse Cascade',
    siteswap: '3',
    balls: 3,
    style: 'reverse_cascade',
    tier: 3,
    column: 0,
    parentIds: ['3_ball_cascade'],
    childIds: ['half_shower'],
    difficulty: 'Intermediate',
    targetThrowsToPass: 20,
    defaultSpeed: 1.0,
    summary: 'Throw over the top from the outside and catch inside, building the feel for shower tricks.',
    videoLessonSteps: [
      { title: 'Outside Throw', cue: 'Instead of throwing from the inside, sweep your hand outward and arc over the incoming ball.', highlightPhase: 'throw_right' },
      { title: 'Clear the Peak', cue: 'Give every over-the-top throw generous height above the center lane.', highlightPhase: 'peak' },
      { title: 'Reverse Hand Circles', cue: 'Hands loop inward-to-outward—the mirror image of a standard cascade.', highlightPhase: 'throw_left' },
    ],
    commonMistake: 'Throwing too flat from the outside and clipping the rising ball.',
  },
  {
    id: 'columns',
    name: 'Columns (1-2)',
    siteswap: '4440',
    balls: 3,
    style: 'columns',
    tier: 3,
    column: 1,
    parentIds: ['3_ball_cascade'],
    childIds: ['the_box'],
    difficulty: 'Intermediate',
    targetThrowsToPass: 18,
    defaultSpeed: 0.95,
    summary: 'Throw all three balls in strictly vertical parallel lanes without crossing, preparing for The Box.',
    videoLessonSteps: [
      { title: 'Outer & Center Lanes', cue: 'Your right hand shuttles smoothly between the outer-right lane and the center lane.', highlightPhase: 'throw_right' },
      { title: 'Alternating Left Lane', cue: 'Your left hand maintains a steady vertical column on the left side.', highlightPhase: 'peak' },
      { title: 'Hold Straight Lines', cue: 'Keep every throw straight up and straight down with zero sideways drift.', highlightPhase: 'catch' },
    ],
    commonMistake: 'Letting the outer columns drift inward toward the middle.',
  },
  {
    id: 'four_ball_fountain',
    name: '4-Ball Fountain',
    siteswap: '4',
    balls: 4,
    style: 'fountain',
    tier: 3,
    column: 2,
    parentIds: ['3_ball_cascade'],
    childIds: ['five_ball_cascade'],
    difficulty: 'Advanced',
    targetThrowsToPass: 24,
    defaultSpeed: 1.05,
    summary: 'Each hand juggles two balls independently in parallel side loops—no crossing between hands.',
    videoLessonSteps: [
      { title: '2-in-1 Hand Control', cue: 'Practice juggling two balls in a single hand using clean side circles.', highlightPhase: 'throw_right' },
      { title: 'Asynchronous Timing', cue: 'Start right then left on alternating half-beats so your focus stays split cleanly.', highlightPhase: 'throw_left' },
      { title: 'Equal Peak Height', cue: 'Match your non-dominant hand height to your strong hand on every throw.', highlightPhase: 'peak' },
    ],
    commonMistake: 'Dropping throw height on your weaker hand until the two balls collide.',
  },
  {
    id: 'half_shower',
    name: 'Half Shower',
    siteswap: '3',
    balls: 3,
    style: 'half_shower',
    tier: 4,
    column: 0,
    parentIds: ['reverse_cascade'],
    childIds: ['full_shower'],
    difficulty: 'Upper Intermediate',
    targetThrowsToPass: 22,
    defaultSpeed: 1.0,
    summary: 'One hand throws high over-the-top reverse throws while the other feeds low cascade throws underneath.',
    videoLessonSteps: [
      { title: 'Assign Hand Roles', cue: 'Keep one hand dedicated to high over-the-top reverse throws.', highlightPhase: 'throw_right' },
      { title: 'Under-the-Arc Pass', cue: 'Your opposite hand smoothly throws lower standard arcs beneath the top ball.', highlightPhase: 'throw_left' },
      { title: 'Keep Steady Tempo', cue: 'Maintain an even left-right beat even though the two arcs differ in height.', highlightPhase: 'peak' },
    ],
    commonMistake: 'Accidentally switching which hand throws high mid-pattern.',
  },
  {
    id: 'the_box',
    name: 'The Box (423)',
    siteswap: '423',
    balls: 3,
    style: 'box',
    tier: 4,
    column: 1,
    parentIds: ['columns'],
    childIds: ['mills_mess'],
    difficulty: 'Advanced',
    targetThrowsToPass: 20,
    defaultSpeed: 0.95,
    summary: 'Combine crisp vertical column throws with quick crossing passes in a geometric rhythm.',
    videoLessonSteps: [
      { title: 'Vertical Throw + Hold', cue: 'Launch a vertical 4 on one side while cradling and aligning the next beat.', highlightPhase: 'cross' },
      { title: 'Snap the Cross', cue: 'Send the 3 briskly across to the opposite side to frame the box geometry.', highlightPhase: 'throw_left' },
      { title: 'Mirror Both Sides', cue: 'Repeat symmetrically on the opposite side with sharp, clean timing.', highlightPhase: 'catch' },
    ],
    commonMistake: 'Floating the crossing pass too high instead of keeping the box crisp.',
  },
  {
    id: 'five_ball_cascade',
    name: '5-Ball Cascade',
    siteswap: '5',
    balls: 5,
    style: 'cascade',
    tier: 4,
    column: 2,
    parentIds: ['four_ball_fountain'],
    childIds: [],
    difficulty: 'Pro',
    targetThrowsToPass: 25,
    defaultSpeed: 1.25,
    summary: 'The classic endurance milestone: 5 balls flying higher with fast, disciplined cascade rhythm.',
    videoLessonSteps: [
      { title: '3-Ball Launch Hand', cue: 'Start with 3 balls in your strong hand and 2 in your other hand for a clean launch.', highlightPhase: 'throw_right' },
      { title: 'Higher Accurate Peaks', cue: 'Raise your pattern ~30% higher than 3-ball cascade to buy time for rapid catches.', highlightPhase: 'peak' },
      { title: '5-Ball Flash Drill', cue: 'Master throwing and cleanly catching all 5 balls before extending longer runs.', highlightPhase: 'catch' },
    ],
    commonMistake: 'Throwing too low and frantically speeding up hands until collision.',
  },
  {
    id: 'full_shower',
    name: '3-Ball Shower (51)',
    siteswap: '51',
    balls: 3,
    style: 'full_shower',
    tier: 5,
    column: 0,
    parentIds: ['half_shower'],
    childIds: [],
    difficulty: 'Advanced',
    targetThrowsToPass: 22,
    defaultSpeed: 1.1,
    summary: 'A continuous circular cascade: one hand launches high 5s while the other zips fast horizontal 1s.',
    videoLessonSteps: [
      { title: 'High Arc (5)', cue: 'Your dominant hand launches tall, clean throws across to your catching hand.', highlightPhase: 'throw_right' },
      { title: 'Quick Horizontal Zip (1)', cue: 'Your catching hand snaps a fast low pass horizontally back to the throwing hand.', highlightPhase: 'cross' },
      { title: 'Continuous Flow', cue: 'Avoid pausing on the pass—keep the circle flowing smoothly.', highlightPhase: 'catch' },
    ],
    commonMistake: 'Holding the ball too long before snapping the horizontal 1 pass.',
  },
  {
    id: 'mills_mess',
    name: 'Mills Mess',
    siteswap: '3',
    balls: 3,
    style: 'mills_mess',
    tier: 5,
    column: 1,
    parentIds: ['the_box'],
    childIds: [],
    difficulty: 'Pro',
    targetThrowsToPass: 24,
    defaultSpeed: 0.95,
    summary: 'The iconic flowing arm-crossing illusion where both arms weave left and right in continuous symmetry.',
    videoLessonSteps: [
      { title: 'Crossed Opening', cue: 'Begin with your right arm crossed over your left, uncrossing as you make the first throw.', highlightPhase: 'cross' },
      { title: 'Under-Arm Throw', cue: 'Tuck your second throw smoothly underneath the top arm as your hands switch sides.', highlightPhase: 'throw_left' },
      { title: 'Symmetric Reversal', cue: 'Reverse the cross so the left arm sits on top and repeat the fluid figure-8 wave.', highlightPhase: 'peak' },
    ],
    commonMistake: 'Drifting throws out wide instead of keeping every ball centered as your arms cross.',
  },
];

export interface LabPreset {
  id: string;
  name: string;
  siteswap: string;
  style: PatternStyle;
  balls: number;
}

export const LAB_PRESETS: LabPreset[] = [
  { id: 'cascade3', name: '3-Ball Cascade', siteswap: '3', style: 'cascade', balls: 3 },
  { id: 'reverse3', name: 'Reverse Cascade', siteswap: '3', style: 'reverse_cascade', balls: 3 },
  { id: 'half_shower', name: 'Half Shower', siteswap: '3', style: 'half_shower', balls: 3 },
  { id: 'mills_mess', name: 'Mills Mess', siteswap: '3', style: 'mills_mess', balls: 3 },
  { id: 'shower51', name: '3-Ball Shower (51)', siteswap: '51', style: 'full_shower', balls: 3 },
  { id: 'columns3', name: 'Columns (4440)', siteswap: '4440', style: 'columns', balls: 3 },
  { id: 'ss441', name: 'Siteswap 441', siteswap: '441', style: 'cascade', balls: 3 },
  { id: 'ss423', name: 'The Box / 423', siteswap: '423', style: 'box', balls: 3 },
  { id: 'ss531', name: 'Siteswap 531', siteswap: '531', style: 'cascade', balls: 3 },
  { id: 'fountain4', name: '4-Ball Fountain', siteswap: '4', style: 'fountain', balls: 4 },
  { id: 'ss53', name: '4-Ball Half Shower (53)', siteswap: '53', style: 'cascade', balls: 4 },
  { id: 'cascade5', name: '5-Ball Cascade', siteswap: '5', style: 'cascade', balls: 5 },
  { id: 'fountain6', name: '6-Ball Fountain', siteswap: '6', style: 'fountain', balls: 6 },
  { id: 'cascade7', name: '7-Ball Cascade', siteswap: '7', style: 'cascade', balls: 7 },
];
