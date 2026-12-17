/**
 * Descriptions of each line, keyed by the line's id in the trails GeoJSON (TRAILS_URL).
 * Written as neutral guidebook copy: what and where the line is, how to get in, the descent, the exit and
 * its hazards. A paragraph starting "History:" is shown as a separate note. Paragraphs are split on "\n".
 * A line with no entry here falls back to the description in the GeoJSON.
 */
export const LINE_DESCRIPTIONS: Record<string, string> = {
  // Amherst Chute
  "56e31969-3756-4a44-b7e5-0ecfdc3cca7d":
    "A steep, sustained line down the Kitchen Wall with several mandatory airs. It tends to slough heavily on storm days; treat it as a big-mountain line rather than an unmarked glade.\nSkin up the Auto Road to the Amherst Trail and follow it to the junction with the Cliff Trail, reaching a snowfield with a good view. Ski through sparse small trees to a bench. Going straight here means a mandatory slide over ice; going right and cutting back left avoids it. Drop a small rock and follow a left-trending traverse to a small mandatory air that lands on an awkward cross-slope. Below it the steep chute ends at a final small air or pointer into the wide, open finishing gully.\nKeep right for the cleanest exit, carrying open turns well into the woods, and ski out to the unmarked crosscut.",

  // Angel Food
  "cef49401-3e70-4514-aaf5-8becf4a6c1cf":
    "A long hardwood glade and a Stowe classic, often linked with Profanity Chute.\nFrom the area boundary gate on Chin Clip, traverse far to skier’s left. Stay high for longer than seems necessary, past a drainage and a wooden bench with a view, to a drop-in marked with an “Angel Food” sign. A short tight section opens into wide hardwoods with plenty of room for turns.\nPartway down, an obvious traverse leads right into Oz, which ends behind the gondola parking lot for a shorter walk back. Past the traverse, lower Angel Food steepens and stays open all the way to the Notch Road.\nHistory: Angel Food was cut in the 1980s, largely with an axe, by Dale, a local who lived at the top of the gondola as caretaker of the Cliff House, with occasional help from Skip and Kim Brown. Research by Dave Goodman suggests the route follows the original Chin Clip, which ran closer beneath the Chin than today’s trail. For years only a few people skied it, until word spread. (Kim Brown’s six-part series in the Stowe Reporter.)",

  // Auto Road
  "f8cba138-b303-4873-8567-c36230defe24":
    "The Mount Mansfield auto road, walked or skinned in winter as the approach to many lines.\nHike past the backcountry sign on low-angle ground. The first landmark is the top of Stu’s Chute, a large clearing below the road. Beyond it, ski routes are obscure until the entrance to the Amherst Trail, the approach to Amherst Chute. Next comes the Long Trail, the quad-side approach to Hundred Inch Chute. The road then rounds the back of The Nose and crosses the Long Trail again, the Stowe-side access to the Teardrop.\nFor The Nose, continue to the final climb to the summit, past the cell tower buildings. From there a very narrow trail leads to Old Nosedive, or The Booger can be skied.",

  // Babyland
  "5dd3eedb-77d9-4ccb-9d3c-97aa9c06527b":
    "A summit-to-base route that avoids the resort trails, though it is notoriously hard to follow.\nAfter skiing out of Profanity Chute, locate Taft Lodge, break left, and follow the line of least resistance through conifers down to a drainage. The line is said to traverse left here to a glade directly above Angel Food; most parties lose it and work through tighter sections of the drainage instead. Either way, the drainage eventually funnels out to the Angel Food and Outer Planets traverse.\nHourglass to Hellbrook is generally the higher-quality way to ski from summit to base.\nHistory: Babyland was laid out by Kim Brown and a local named Dave, who flagged the route with orange tape while hiking with their babies in backpacks. Cutting it took a big effort, at one point involving nine people. (Kim Brown’s six-part series in the Stowe Reporter.)",

  // Back Bowls
  "fbc813c3-a4f0-4af5-b75c-811e08b2d94e":
    "Hardwood glades on the Spruce Peak side of the Notch, below Sterling Pond.\nThey are most often reached from Smugglers’ Notch Resort by skiing down to Sterling Pond from the back of Sterling, or from Stowe by the connector trail from the top of the Sensation Quad. At Sterling Pond, head to the west end and the obvious drainage. A gladed aisle leads into hardwoods, where the glades widen and there is more room to turn. Ski out to the Notch Road.\nFrom the Notch Road it is a skin back up to Stowe, or a gentle glide back to the Smugglers’ Notch parking lot.",

  // Balls Falls
  "0e2fb8af-7dcb-44cd-a00d-2ff73cdaf425":
    "The largest waterfall cliff on the Kitchen Wall. It is clearly visible from the quad, but the awkward approach keeps it quiet and it often holds powder.\nTraverse as for Bypass Chutes, past the Diving Board, and continue to a cliff; look back for a bootpack. Hike up briefly, traverse again to a second bootpack, and climb toward the ice, where the edge of the falls and the line come into view. Drop in from the left or right side, or air the ice cliff in the middle. Ski the triangular slide path, then work down through the woods to Rimrock.",

  // Beast of The East
  "358363e3-4a9b-4537-be68-28b56baaf518":
    "A long run of natural boreal glades off the Adam’s Apple, ending in the gully of Hellbrook.\nFrom the base of North Ridge or Hourglass, hike to the top of the Adam’s Apple and ski off the summit toward Hellbrook. A few open turns lead to treeline, then bushwhacking to the first open patch. The mapped line is approximate: the route takes careful route-finding and is hard to follow without tracks or a guide who knows it. Link the open patches downhill; where the line seems to dead-end, the next opening is usually close by.\nThe line eventually drops into the gully section of Hellbrook. Ski it to the bottom, or traverse high from there into Outer Planets.",

  // Big Spruce Headwall
  "13dc164c-aae0-4ab1-ac10-2419caa12ace":
    "What remains of the old upper Spruce Peak terrain. The original Spruce double chair ran to the true summit; today a short walk from the Sensation Quad is needed, and the original Main Street Headwall is overgrown.\nWith deep snow it skis as small-tree terrain down to the large cliff that was blasted out when the new Main Street was built. Skirt the cliff to skier’s right to exit.",

  // Birch Glades
  "22c4d884-7bc3-4f01-8884-6be1b0bfe4fb":
    "Short, mellow birch glades off Chapel Lane, now shown on the resort trail map.\nIn low snow there is a small embankment above Toll Road at the exit; control speed coming out.",

  // Birthday Bowls
  "d95d6b58-db13-4016-b7d2-c98e331684c1":
    "Open hardwood glades on the Spruce Peak side of the Notch, down to the Notch Road. The names Birthday Bowls and Back Bowls are used interchangeably; commonly, entering from Spruce Peak is the Birthday Bowls and entering from Smugglers’ Notch Resort is the Back Bowls.\nSki the trail that connects Spruce Peak to Sterling Pond and look for entrances on skier’s left. The most obvious is below a retaining wall: drop the wall or ski around it to the right, then traverse left into the hardwoods. From there it is open, go-anywhere terrain through maple, beech and birch down to the Notch Road.\nFrom the Notch Road it is a skin back up to Stowe, or a gentle glide back to the Smugglers’ Notch parking lot.",

  // Blind Fate Gully
  "03eccd5c-d609-4357-ac76-3dd400216785":
    "A funnel-shaped slide on the walls of the Notch, named for the Blind Fate ice climb above it and best approached from below. It sits right beside Blue Ice Bulge Gully and skis much like it.\nA wide upper bowl sits above a small cliff, which can be dropped or skirted through the woods to skier’s right before rejoining the runout. Ascent plates help avoid deep wallowing on the climb.",

  // Blue Ice Bulge Gully
  "95be9d9e-a5de-4343-82dc-d97dcfa07554":
    "A long, narrow slide on the walls of the Notch, named for the ice climb above it and best approached from below. It sits right beside Blind Fate Gully and skis much like it.\nThe upper part is a long, narrow gully that chokes into a rock-lined chute near the base of the ice. Ascent plates help avoid deep wallowing on the climb.",

  // Bootlegger Woods
  "c85b1e57-232a-4987-8e60-845dfc1b9f8b": "Steeper glades between Bootlegger and Smugglers Alley.",

  // Boundary Brush
  "17799ec6-5696-4c58-9dc9-67609b8c536e":
    "Conifer glades beside Toll Road. Drop into the woods just before the first section of Toll Road meets Ridgeview and follow the glades down toward the next bend of Toll Road. Exit near the red area boundary fence.",

  // Bruce Brook
  "c4fd7ffd-e510-4706-b851-da51fd63976f":
    "The brook marked with a wooden arrow directing skiers right, so that it is not mistaken for The Bruce.\nA few hundred feet of riverbed skiing lead to a long, slow traverse through the woods back to the cross-country trails.",

  // Butt Crack
  "936d0771-7d63-45eb-819d-bde1695532fa":
    "A short, open glade off Sunny Spruce that often holds fresh snow. It ends with a creek crossing.\nAt the first turn of West Run, drop into the obvious drainage and follow it to the creek. Cross the creek and sidestep up to a small parking area on the Notch Road.\nHistory: it is said to have been cut by a crew of Johnson students.",

  // Bypass Chutes (three lines share this entry)
  "ac01b77e-b032-49b0-8106-5fac21693329":
    "A series of steep chutes off a traverse from Bypass, blending into conifer glades.\nFrom the first turn of Bypass, look for a left-trending traverse. The first option leads to an awkward, committing move; the next one down reaches the same place. Chutes drop off all along the traverse. The most prominent, at its end, is the Diving Board, named for the big rock at its top.\nExit to Rimrock, and continue into Nosedive Glades for more.",
  "1c0b610c-5b18-4297-ac33-b708652e449b":
    "A series of steep chutes off a traverse from Bypass, blending into conifer glades.\nFrom the first turn of Bypass, look for a left-trending traverse. The first option leads to an awkward, committing move; the next one down reaches the same place. Chutes drop off all along the traverse. The most prominent, at its end, is the Diving Board, named for the big rock at its top.\nExit to Rimrock, and continue into Nosedive Glades for more.",
  "3c1d02cf-192a-47b1-90e6-c642b14b9f01":
    "A series of steep chutes off a traverse from Bypass, blending into conifer glades.\nFrom the first turn of Bypass, look for a left-trending traverse. The first option leads to an awkward, committing move; the next one down reaches the same place. Chutes drop off all along the traverse. The most prominent, at its end, is the Diving Board, named for the big rock at its top.\nExit to Rimrock, and continue into Nosedive Glades for more.",

  // Bypass Woods
  "8720d3e2-1fdf-4a22-b0f2-47729ae7b4c8":
    "Steep conifer glades and the earliest drop off the Bypass traverse: less technical than the chutes, with direct access to Nosedive Glades.\nUse the second entrance on skier’s left off Bypass; the first leads to an awkward turn that often has an ice bulge. Drop straight into the woods and ski down to Rimrock.",

  // Carl’s Way
  "53207e6b-b619-4b70-bdec-fd26c0777226":
    "From the dogleg of Ridge Run, ski straight into the woods. A steep section, often thinly covered, drops down to rejoin Side Street.",

  // Cass’s Gully
  "07c8f1b1-fd01-44e3-8920-6267b29bbf4f":
    "A large open slide beneath the biggest rock buttress in the Notch. It once had a hanging couloir reachable only by rappel; a major rockfall in 2020 removed it, and the line can now be climbed much higher from below.\nSkin into the Notch and find the chute littered with trees downed by the rockfall. Climb the cleanest line to the large boulder field and into the chute above. Dig a stance below where ice and rock pinch the chute, then ski down.\nThis slide can produce large avalanches and has been the site of a near miss with a wind slab. Save it for a day with good stability.",

  // Chapel Glades
  "4fa5793b-6c80-4147-aaa8-ba1668e1a137":
    "Open hardwood glades that were once on the resort trail map. After Toll Road crosses Sunset, ski across the long flat and past Sunset Woods to the next inviting drop-in. A short steeper section eases quickly into open hardwoods that rejoin Toll Road at its next turn.",

  // Chicken Chute
  "f59f84c8-6c0a-48f5-b38c-d42d26c760f5":
    "One of the best chutes in the Notch, and a way around the ice bulges of lower Tusk, though it is still steep and serious.\nSki The Tusk to just above the bushy, low-angle section and look for a traverse to skier’s right. Follow it to a drainage. Drop in where it steepens between high rock walls, beneath a well-known tree bridging the top. Ski through the narrow portal as the line steepens further; in lean conditions there is usually a small mandatory air. The long, consistent chute continues all the way to the Notch Road, some of the most sustained chute skiing in Vermont.\nThis line can produce avalanches.",

  // Christie Glades
  "54dd4b52-58dc-45a2-b7eb-75c21a6c2153":
    "Marked glades on the resort trail map, included here for reference, and a good place to learn tree skiing.\nLook for the marked entry on skier’s left off Lord. The entrance rolls over and is steep for a few turns; staying skier’s right is easier. There are a few rocks to drop for those looking for air. Where the glades end on Christiana, go left and follow it to North Slope to continue into Triple Treasure.",

  // Christmas Tree Farm
  "81b68da2-0612-42fa-973d-5dab397b30ac":
    "A patch of woods at the intersection of Tyro and Standard, entered right behind the sign. Usually less tracked than the nearby zones.",

  // Cliff Trail Gully
  "daad9373-57a6-45fc-80c6-67fef4238674":
    "The standard approach to Rock Garden, an alternative approach to The Chin, and a good ski line in its own right.\nFrom behind the gondola, bootpack up through the trees to a steep section; above it the gully widens and the angle eases. Top out at a notch in the ridge. For Rock Garden, follow the ridge south. To ski the gully, drop in from the notch: open turns with an alpine feel lead back to treeline.",

  // Climbing Gully
  "cb3305ba-859b-4477-936b-067304bc083b":
    "The obvious, roughly S-shaped chute, and the standard hiking route to the lines on The Chin. It also skis well.\nHike up to the signed backcountry gate and follow a cut trail to the bottom of the gully. Climb the gully to a section of trees, then a low-angle upper gully, and top out on the ridge; The Chin is about another hundred feet along it. To ski the gully, drop in from the top: open turns lead through small trees into the lower gully. Rather than traversing back right on the access trail, ski straight out the bottom to join Chin Clip.",

  // Drifter
  "d9ae5e4c-93a9-4da4-84fc-14366c146964":
    "Glades and drainages along the left edge of Nosedive.\nFollowing Cliff Trail down to Nosedive, look for a drop-in on skier’s left about 20 feet before the trails merge. Cut right before the big creek gully to avoid a long traverse out.",

  // Easy Gully
  "6d732e17-c402-475e-9e37-2be5792fa752":
    "Despite the name, a serious line, and the most defined couloir in the Notch.\nClimb from near the height of land on the Notch Road through the woods to a boulder field. Above it the gully narrows into a high-walled couloir, with several rock steps forming the cruxes. It needs a deep snow year.",

  // Empress Woods
  "f6d9b7a2-a985-46e7-b1e7-e5b2629becfc":
    "Moderately spaced conifer glades off the top of Sterling, between Thomke’s Express and Bootlegger, ending on Rumrunner.",

  // Fifth Avenue
  "6283610b-3d7d-41ef-a4e9-ffe92d2bb57c":
    "Two sections of glades starting at the split between Lord and Sunrise, and a good introduction to harder tree skiing at Stowe.\nThe upper section is steeper, flowing conifer glades with easy exits to either side. Cross Toll Road for the lower section: easier, open hardwoods with many possible lines, similar to Chapel Glades.\nLink with Christie Glades and Triple Treasure for a long gladed run down the sunny side of the mountain.",

  // Football Fields
  "b513cfc0-5a4b-4394-ba35-e981c788d090":
    "A large open patch beside Hellbrook, easily seen from afar, that often has fresh snow after Hellbrook is tracked out. Reaching it takes route-finding.\nSki the first couple of hundred feet of Hellbrook and cut left into the woods, probably sooner than expected. Bushwhack and traverse roughly toward the middle of the open patch. Drop through natural glades into the Football Fields, then follow open turns to a drainage. An open gully leads back toward Hellbrook, joining the exit glades that bypass the cliffs in lower Hellbrook. For more untracked terrain, stay left and take steeper lines out to the Notch Road.",

  // Free Fall Glades
  "bf72d4a0-6228-42a7-a308-992f7d8bd1ab":
    "The woods between Freefall and F.I.S., like an unmarked and slightly less steep Black Hole: tight conifer glades with a few rocky sections.",

  // Frontside Chutes
  "4287e880-54e9-4a19-9f69-5e9a9f38d9a8":
    "Very tight chutes off Drifter. Look for an entrance on skier’s right and drop in; the chutes end on Catwalk, where more skiing continues across the trail.",

  // Garden of Eden
  "051de073-e95a-4511-b60f-32aa1d04bf26":
    "The least explored area of The Chin, between Cliff Trail Gully and Climbing Gully. A variety of open terrain feeds into the lower part of Climbing Gully. Scope the line from below first, to avoid getting cliffed out while trying to re-enter Climbing Gully.",

  // General’s Line
  "cc16ba33-ab9a-4cb9-afa4-19760952bc1b":
    "The patch of woods directly across from where Wishbone exits onto Switchback. Usually not heavily tracked.",

  // Gnarnia
  "33d8e6ea-9d20-4481-b5f9-f45bdff4d549":
    "Moderately tight conifer glades between Whirlaway and Sterling, rejoining Sterling. Green Mile continues the woods skiing from there.",

  // Goat Woods
  "71b449f1-d35f-4cbe-9014-210aa40c59af":
    "A short, engaging glade entered on the left, across from where Haychute meets Middle Goat, ending on Midway.",

  // Gone to Smuggs
  "2aab90b4-9041-4e8b-86cb-3aed7af0d50f":
    "A more direct entrance to the Birthday Bowls.\nHike to the summit of Spruce Peak and look for a tight traverse into the woods. It eventually turns hard to skier’s right into a steep fall-line glade, which drops directly into the heart of the Birthday Bowls.\nHistory: cut by Kim Brown and Skip.",

  // Green Acres
  "bd326069-632f-4a8e-b4fa-ef3e0f9d5f20":
    "Glades in three sections. The top section, a steep chute off Armando’s Alley just after it crosses Spruce Line, is usually closed.\nThe next section is reached by skiing Sterling to #1 Cut Across. It rejoins Sterling, where one more section of glades on skier’s right ends near #3 Cut Across.",

  // Gulch Glades
  "850d9405-3046-405c-953a-e92fa7d7b1e5":
    "A narrow strip of hardwood glades on skier’s right of Gulch, once on the resort trail map. Below Crossover, the lower section is low-angle skiing through tall, healthy trees, and a good introduction to unmarked glades.",

  // Hazelton Trail
  "b22c06ba-3b0d-4280-bc5d-d166d9e86189":
    "A combination route that uses glades up high to reach the lower half of the summer Hazelton hiking trail.\nFollow Rimrock and look for a drop-in near a small area boundary sign. Follow well-spaced glades and drainages to a creek, then traverse left to where the zip line is visible. Join the Hazelton Trail and follow it along a very narrow ridge, the unusual highlight of the route, then take hardwood glades back to Perry Merrill.",

  // Hellbrook
  "a8a55e6c-b3a1-425b-92a5-6a5cc958f404":
    "A long descent from the col between The Chin and the Adam’s Apple to the Notch Road, down a brook that grows into a big gully.\nReach the col by Profanity Chute (some hiking required), Hourglass, or North Ridge (the most direct). Ski the Hellbrook Trail around the back of the Adam’s Apple to the top of a narrow brook. A narrow drop-in leads into a faint riverbed that slowly opens up, with side glades and tributaries offering fresh turns. Everything eventually funnels into one big, halfpipe-like gully. Take the traverse left before the lower gully, where cliff drops begin.\nNatural glades lead down to the Notch Road; skate back to the gondola.",

  // Hershey Highway
  "1f4df2aa-e57a-4ca2-a858-992afb7960e4":
    "Wide-open woods with a remote feel, close to the trails at Smugglers’ Notch Resort.\nFrom the top of Sterling Peak, ski back to the Long Trail and follow it north over a small knoll. From there, traverse into the woods to a series of drop-ins. Short aisles lead to open woods until the line crosses Shuttle; Lower Hershey continues below.",

  // Hourglass
  "0cd00d25-fbc4-413e-976d-7dadd0c9dda2":
    "A tight, steep chute straight off the summit of Mount Mansfield, and a Vermont classic.\nDrop in near a prominent boulder on the summit and ski a low-angle snowfield that funnels into a very steep, narrow chute. Below the choke the runout fans out, giving the line its name. From there, either continue straight down through another chute toward Taft Lodge, or turn hard left toward the Adam’s Apple for Hellbrook and the lines around it.",

  // Hourglass (to Notch)
  "b714eb22-8aee-4308-a9a4-5a5932975b9d":
    "A tight, steep chute straight off the summit of Mount Mansfield, and a Vermont classic.\nDrop in near a prominent boulder on the summit and ski a low-angle snowfield that funnels into a very steep, narrow chute. Below the choke the runout fans out, giving the line its name. From there, either continue straight down through another chute toward Taft Lodge, or turn hard left toward the Adam’s Apple for Hellbrook and the lines around it.",

  // Hundred Inch Chute
  "f8507d24-e5b3-41a3-ba34-56887f08d638":
    "An unlikely line down the center of the Kitchen Wall. It skis best with very deep snow, because of the many trees in the line.\nThere are two approaches: skin up the Auto Road to the Long Trail and follow it to the top, or bootpack Cliff Trail Gully and hike south along the ridge, over Rock Garden, to the next prominent snowfield. Open turns among sparse trees in the upper snowfield funnel into a tree-filled gully. Ski tight fir glades beneath the most prominent rock buttress, following the terrain down and right to the bottom of Amherst Chute. Cut through the woods to an unmarked crosscut, and join Mac and Cheese from there.",

  // Kitchen Wall Traverse
  "214f4f8b-a3d7-4812-a415-cfbb05e2f13e":
    "A traverse along the base of the Kitchen Wall cliffs to wide, low-angle glades.\nFrom the top of Perry Merrill, just before the first turn, look for a traverse to skier’s right. Stay high and follow it past a couple of steep turns and around the corner to a prominent cliff band, then along the base of the cliff, with a striking view of the mountain. Earlier drop-ins are tempting, but the widest glades are at the end. Ski among large snow-covered boulders and low-angle conifer glades to an unmarked crosscut, and join Mac and Cheese back to Rimrock.",

  // Left of Center
  "b2636d71-1a1c-4fc8-aaba-148032dc9868":
    "A short glade on the left side of Centerline.\nHistory: cut by a local named Johnny O. (Kim Brown’s six-part series in the Stowe Reporter.)",

  // Lookout Glades
  "bf5b9f75-7bbb-4d99-8860-e9b84912ff55":
    "Now an official run at Stowe. The trail map shows it starting from S53, but it can be skied from the top.\nDrop in between Starr and Lookout; a hidden entrance leads to two possible chutes, like wider versions of Pipeline 2. The chutes end just above S53, and hardwood glades with features to jump continue down to Starr.\nHistory: originally cut by the Friends of the Devil trail crew.",

  // Lower Goat Woods
  "288273fa-b668-4ec8-9c1e-7b1307a6a147":
    "Listed separately from Goat Woods because the character changes. These were once among the best hardwood glades on the mountain, until a microburst flattened the area in 2014. It was closed for a time and has since reopened. It is now full of new growth, but still has a few good lanes and can hold fresh snow.",

  // Lower Hershey
  "26e3922f-63fd-4e13-8cd5-cfb5288afd3b":
    "From Shuttle, after exiting Hershey Highway or coming from the top of the double, drop in on skier’s right and ski a gladed chute down to a large drainage. Lower-angle hardwood glades lead out to Lower Rumrunner.",

  // Lower Tomba
  "75179825-0a32-46ed-9d93-272ae2d50187":
    "Directly across from the exit air of Tomba, ski into the next patch of woods. A tight entrance leads into a tight glade; follow it to a faint drainage that comes out on High Road. The next patch of woods can be cut through to reach Rimrock and connect with Hazelton.",

  // Mac and Cheese
  "e93f7810-cd5b-47e6-aeb4-3632ca5d543b":
    "A short conifer glade below the unmarked crosscut where the Kitchen Wall Traverse comes out. Well-spaced trees lead to Rimrock.",

  // Mary Mason Glades
  "e20f6c4c-c988-4628-b651-a1912e483542":
    "Formerly unmarked glades between Nosedive and National, now cleaned up, named for Mary Mason and shown on the trail map. A moderate glade with many places to exit.",

  // Meadows East Glades
  "8fbe11b7-be4b-4fd0-953b-63c3ca2529cc":
    "Short, low-angle hardwood glades on skier’s left of Upper Meadows. Often overlooked, they can hold fresh snow well after the usual spots are tracked, and they are a good place to learn tree skiing.",

  // Miniboos
  "ccd74837-0c94-4f2d-9b15-529b5f4d8113":
    "Open hardwood glades reached from the area boundary sign on the skier’s-left side of Chin Clip. Traverse left into the hardwoods and ski open woods to a traverse that leads back to Chin Clip, for an easy return to the gondola.",

  // Mustache Woods
  "85d6f2a6-de6e-4d35-b9a1-69b1e5cf9eec":
    "Mellow, well-spaced mixed hardwoods and conifers, reached from the intersection of Ruthie’s and Father Bob’s. Stay skier’s left of the drainage until an exit left to Lower Chillcoot.",

  // National Glades
  "b1723812-90f8-4ecc-b73e-b5da513b3bfd":
    "Very tight woods entered on the left just before National Drop In, ending in an awkward straight-line exit on skier’s right of the Liftline waterfall.",

  // North Ridge
  "51ddbfa7-88b7-4821-bf07-4e227fb472ba":
    "An unusual line for the Northeast, following the sharp ridge of the Long Trail with many options off its side.\nSki north off the summit along the ridge, side-slipping through rocks as it steepens. Follow the ridge as far as desired; at any point, drop off to skier’s right onto the steep open face. This is the most direct way to Hellbrook.",

  // Nosedive Glades
  "0e306886-03cc-4261-8ce2-3117c74cc42d":
    "Among the first glades cut on the mountain, by Charlie Lord and Perry Merrill’s CCC crew in 1934, and still one of the most popular zones: widely spaced conifers with many aisles. Mostly roomy and low-angle, with tighter spots to either side.\nCrossing Glades Return marks the end of the marked section. Beyond it, tighter woods continue down to Cliff Trail. Ski out to Nosedive, or continue down Drifter for a long run in the woods beside Nosedive.",

  // Notch Road
  "af80ccef-95ea-4322-9cf0-6f6754302d1d":
    "Route 108 through Smugglers’ Notch. Unplowed in winter, it is the main access to the sidecountry on both sides of the Notch: the way back to Stowe or Smugglers’ Notch Resort after skiing the glades, the approach to bottom-up objectives such as Blind Fate and Playground Gully, and a popular skin or snowshoe in its own right.\nThe height of land is near Playground Gully. From anything south of Playground Gully there is an easy glide back to the gondola. From the Birthday Bowls or Back Bowls, walk back up to the height of land before skiing back to Stowe, and allow extra time for it.",

  // Old Nosedive
  "fcc3f787-2bf7-45a6-86ef-ea5ee4a16a1b":
    "The original Nosedive Trail, which ran to the summit of The Nose before there were chairlifts. Partly grown in, it can still be skied.\nHike the obvious trail above Toll Road until it narrows to a hiking trail. Tight turns around trees and over rollers lead back to Nosedive. It combines well with The Bruce.",

  // One More Exit
  "e2339fa5-2a06-42be-9a6c-cb645f89050f":
    "The last worthwhile line on the Spruce side of the Notch: short, but rarely tracked.\nDrop into the drainage off Lower Smugglers and make a few mellow turns down to the Long Trail, then follow it back to the parking area at the Notch Road gate.",

  // Outer Planets (three lines share this entry)
  "af84ea81-c954-4db3-ba2a-f018be628a7a":
    "A series of glades and chutes beyond Angel Food that get steeper and shorter the farther out they are. Widely spaced trees up high roll into steep chutes and big cliffs. The lines once had signs reading Uranus, Neptune and Pluto; the signs have since been stolen and the lines have picked up other names.\nTraverse past Angel Food and a big drainage, then sidestep up to a painting hung on a tree. Uranus, the first drop-in, is a long open glade that stays left of the big gully and leads to some small slides. Neptune, the next line and also called Banana Chute, descends through wide-open glades, then follows a faint right-trending drainage under a steep waterfall into a steep, open chute out to the Notch Road. Pluto, a little farther along the traverse, is another open glade that funnels into a gully, which becomes a high-walled chute threading a prominent cliff band. Cross a small creek at the bottom to reach the Notch Road.",
  "4c23b12f-9bf0-47ab-b3c1-f5e7c26d49f6":
    "A series of glades and chutes beyond Angel Food that get steeper and shorter the farther out they are. Widely spaced trees up high roll into steep chutes and big cliffs. The lines once had signs reading Uranus, Neptune and Pluto; the signs have since been stolen and the lines have picked up other names.\nTraverse past Angel Food and a big drainage, then sidestep up to a painting hung on a tree. Uranus, the first drop-in, is a long open glade that stays left of the big gully and leads to some small slides. Neptune, the next line and also called Banana Chute, descends through wide-open glades, then follows a faint right-trending drainage under a steep waterfall into a steep, open chute out to the Notch Road. Pluto, a little farther along the traverse, is another open glade that funnels into a gully, which becomes a high-walled chute threading a prominent cliff band. Cross a small creek at the bottom to reach the Notch Road.",
  "4979245a-eac5-4824-a550-826473344357":
    "A series of glades and chutes beyond Angel Food that get steeper and shorter the farther out they are. Widely spaced trees up high roll into steep chutes and big cliffs. The lines once had signs reading Uranus, Neptune and Pluto; the signs have since been stolen and the lines have picked up other names.\nTraverse past Angel Food and a big drainage, then sidestep up to a painting hung on a tree. Uranus, the first drop-in, is a long open glade that stays left of the big gully and leads to some small slides. Neptune, the next line and also called Banana Chute, descends through wide-open glades, then follows a faint right-trending drainage under a steep waterfall into a steep, open chute out to the Notch Road. Pluto, a little farther along the traverse, is another open glade that funnels into a gully, which becomes a high-walled chute threading a prominent cliff band. Cross a small creek at the bottom to reach the Notch Road.",

  // Oz
  "8293a302-2bac-47e6-9a55-e294eb916118":
    "A sharp, gladed ridge reached from upper Angel Food, ending at the gondola parking lot. It is often treated as part of Angel Food, but it was originally its own zone.\nAfter the upper section of Angel Food, take the obvious traverse right onto the ridge and follow it down and right. Signed drop-ins appear along the left side; many of the signs have been stolen, though some remained as of 2024. Staying on the ridge leads to a short hill that ends in the gondola parking lot, for a short walk back.\nHistory: cut and named by Dale, the local behind Angel Food and the Outer Planets. See Angel Food, and part 4 of Kim Brown’s six-part series in the Stowe Reporter.",

  // Pipeline
  "5b1e5308-cb1e-42ea-a09d-210227fe93cc":
    "Very steep, very tight turns through the woods below the Octagon.\nFrom the top of the quad, turn hard left beneath the Octagon and above Upper Goat, and enter the woods at an unlikely-looking spot. The steep section leads to a traverse right that blends into Goat Woods and exits on Midway.\nHistory: originally cut by Peter Ruschp as a narrow trail for running water up to spigots at the Octagon, and later improved by locals John and Skip. (Kim Brown’s six-part series in the Stowe Reporter.)",

  // Pipeline 2
  "192c4820-a757-400e-a541-6ee0d7a9db40":
    "A tight chute off Upper Goat, a little wider than Pipeline but with more obstacles.\nLook for an entrance on skier’s left off Upper Goat. The chute drops quickly into Goat Woods and exits to Midway.\nHistory: Kim Brown and Skip spent a summer cutting a tight aisle through spruce and fir, hoping to keep it secret. In October 1984 a friend, Roger, told them he could see the cut from the Spruce parking lot, and over time other skiers found it. (Kim Brown, Stowe Reporter.)",

  // Playground Gully
  "fe9e8b59-b792-419e-856a-095d1120a20f":
    "A short, striking gully on the Spruce Peak side of Smugglers’ Notch, named for The Playground (WI3–4), the ice slab on climber’s left.\nFrom the height of land on the Notch Road, near some large boulders, find where the gully spills into the road and bootpack up it until it ends in rocks and trees. Steep turns in the upper section lead to a pinch at a dogleg: make a few tight turns between the ice on the right and the rock wall on the left, then turn left for more open turns down to the Notch Road.",

  // Profanity Chute
  "23881639-dcde-4cc7-91ca-8ebe6cd6ef74":
    "A classic, and the easiest option off The Chin.\nIt is hard to spot from the ridge: look for a faint col between a false summit and the true summit. Ski an open chute to a dogleg, then go left down the narrower exit chute and back into treeline. Follow the path of least resistance toward Taft Lodge; for the easiest exit, take a drainage gully on the right out to Chin Clip.",

  // Ridge Glades
  "577a420c-6b04-4e98-b81a-f08359d4f467": "A short, steep basin off Ridge Run, dropping to Side Street.",

  // Rock Garden
  "6bfe10c0-0142-4576-9dfd-50ec1604f8d1":
    "The obvious alpine zone above Perry Merrill, and unusual terrain for the East: rather than a chute, gully or slide, it is a field of pillows, drops, boulders and small trees.\nBootpack Cliff Trail Gully to the ridge and hike south along it to an obvious crest of boulders. There are two main drop-ins: skier’s left is the easier; skier’s right is steeper and blind at a right-trending ramp. Ski down to treeline and connect with the Kitchen Wall Traverse.",

  // Roger’s Chute
  "9ec894f0-f24d-41b9-9cff-8ee09b196085":
    "Two chutes in the woods below the intersection of Liftline and National.\nSki behind the small pumphouse into the woods. A wide, low-angle chute comes out on Midway; a steeper chute below continues to Lower Midway.\nHistory: named for a local, Roger, who broke his leg at the exit onto Lower Midway.",

  // Rope Tow Woods
  "5d81086d-239b-43a1-a0d0-15bedf01bc2b":
    "Not notable skiing, but it passes the concrete steps of the old Practice Rope Tow. Drop through the woods and across the flats to a clearing with the old steps, joining the very bottom of Lower Liftline.",

  // Smuggler’s Woods
  "aa82146c-ae75-467e-85e0-5c02cb5881c5":
    "Glades on skier’s right of Smugglers Alley. Similar to Hershey Highway, but tighter and usually more tracked.",

  // Smuggs - Spruce
  "cf4d1842-656f-41df-b761-426485b8c1e4":
    "An easy downhill route from Smugglers’ Notch Resort back to Spruce Peak. Pole to the south end of Sterling Pond and pick up a gentle trail that descends slowly to the Sterling trail. Little used, since most people crossing between the two resorts are headed for the Birthday Bowls.",

  // Snuffy’s (Spruce - Smuggs)
  "914ed87e-a862-432f-b644-19b054fa6d7f":
    "The route from Spruce Peak to Smugglers’ Notch Resort. From the backcountry gate, follow a narrow trail downhill to Sterling Pond, then hike the obvious climb to Sterling Peak.",

  // Springtime Special
  "80217c2f-5390-4520-9d34-906c9a87d6bc":
    "A steep, exposed and committing line on the looker’s-left side of Rock Garden, in full view from the top of the gondola.\nBootpack Cliff Trail Gully to the top of Rock Garden and continue until the ridge widens. Bushwhack along the right edge of Rock Garden to a narrow, tree-lined chute. Tight turns lead to the crux, a 5-foot air in the middle of the line onto the next ramp. Here the right wall of the chute drops away as a 50-foot cliff: avoid turning hard right after landing. Scrub speed before the next crux, a short straight-line or side-slip that rejoins Rock Garden.\nIt feels less intimidating once in it, but remains very committing and exposed.",

  // Starr Woods
  "eeea1321-7e5e-4add-afa9-6845fd78404a":
    "Now on the trail map as S53 Woods, and one of the most popular glades on the mountain.\nThe top section, between Upper Starr and Upper National, is very tight and technical, with an awkward, side-slipping entrance; a better entrance is from S53. Open hardwoods drop steeply down the face below S53. From there it is most natural to exit to Liftline, but the woods continue all the way down, crossing Phil’s Zuggy and Houghton’s as they tighten. Watch for cliffs in the middle section.",

  // Stu’s Chute
  "79ccbec3-eac4-415c-ad58-4e82db0113d0":
    "An open patch below the Auto Road leading into good tree skiing.\nHike the Auto Road until roughly across from the exit of The Booger, where a prominent open patch is visible below the road: the top of Stu’s Chute. Ski the open patch into the woods to a flat bench, then go left or right; both routes lead through good tree skiing to the Bypass Chutes traverse.\nHistory: cut in 1982 by Kim Brown, John and Skip with loppers and a small pole saw, after a trip to the Wasatch convinced Brown he needed a local powder stash to practice in. It is named for Stuart Hall, who installed the well-known snow stake on Mount Mansfield close to the top of the chute. The route was later found to roughly follow the original Bypass. (Kim Brown, Stowe Reporter.)",

  // Sunrise Glades
  "3b6effc0-209d-4404-b6a1-e6bb60714697":
    "Now on the trail map with a signed entrance. Enter on skier’s right off Sunset, or more steeply off Toll Road. Wide hardwood glades trending right make a good place for new glade skiers. Exit to Chapel Lane.",

  // T-Line Treasure
  "82d3a681-e8ab-4127-a4c3-402788e90e88":
    "The strip of woods between T-Line and Gulch. The upper section is tighter and steeper; below Crossover it becomes a mellow, well-spaced glade among large, healthy trees, a good learning area. Continue to the base area.",

  // Taint
  "8acbdf65-d88e-443b-9531-0cd83ac83e5d":
    "The woods between Doc Dempsey’s and F.I.S.: tight conifer glades, like a tighter Doc Dempsey’s, crossing cut-across trails along the way.",

  // Teardrop Glade
  "5952ada5-8e21-4679-99e9-b81f9b82e072":
    "One of the longest continuous glades on Mount Mansfield, on skier’s right of the Teardrop Trail and mostly uninterrupted from the top of the mountain to the base; only Hellbrook and Beast of the East may be longer.\nFrom the top of the Teardrop, drop in to skier’s right. Conifer glades gradually widen into hardwoods. At the halfway point the line crosses the CCC Road: traverse back to the Teardrop here, or continue into the lower section, which is lower-angle and less defined. Trend skier’s left for an easy return to the parking lot.",

  // Teardrop Trail
  "b060f360-8d47-45f6-91e3-8c9337120b21":
    "One of the two original ski trails on Mount Mansfield, with The Bruce, and a classic New England route down the Underhill side.\nThe bottom is about an hour and 45 minutes from Stowe by road, so most parties skin up from Underhill; it can also be skied from the Stowe side and skinned back up. The Teardrop ends abruptly below the Forehead, so from the Auto Road a short, tight section of the Long Trail is needed to reach it.\nThe trail winds through a series of turns with a few steeper rolls. About halfway down, the CCC Road splits off to skier’s right; stay left for the Teardrop. A short low-angle section finishes at the parking lot in Underhill State Park.\nHistory: as the east side developed into Stowe Mountain Resort, the Teardrop fell out of fashion. It was maintained by Burlington and Underhill locals, but the connection from the Stowe side was lost to overgrowth. In 1982 Kim Brown, John and Skip bushwhacked to find it, eventually locating a sign showing only the letters “EA” and “RO” (TEARDROP), and re-established the connection a few feet off the Bypass trail beneath the Forehead. (Part 1 of Kim Brown’s six-part series in the Stowe Reporter.)",

  // The Booger
  "185bec73-276d-4e91-b9d5-aa708873433d":
    "A very tight chute through otherwise improbable terrain off the summit of The Nose. The entrance is blind from above, and there is a large cliff here.\nHike Old Nosedive or skin the Auto Road to the summit of The Nose and find the hidden entrance under a prominent rock formation. Ski a very exposed panel, with care if it is sloughing, since the cliff is below. Turn right just before the exposure into a very tight passage through the trees and on into the exit chute. A tight exit leads to a flat area and out to the Auto Road.",

  // The Bruce
  "68312e01-455d-423f-b7e2-c88ce2986bb0":
    "The first trail cut on Mount Mansfield, older than the chairlifts, and preserved through nearly a century of Stowe’s history. It is now skied from the quad.\nDrop into what looks like a glade behind the boundary rope near the top of Toll Road. A long traverse leads into a long, winding classic New England trail, including a short, very steep pitch called the Elevator Shaft. The trail gradually eases until it meets the Burt Trail; skate out the Burt Trail to Route 108, exiting next to The Matterhorn.",

  // The Ledges
  "b3f2a8fc-a6cd-4e6b-8218-ff8b73e9a4ee":
    "The narrow strip of woods on skier’s left of Hackett’s Highway, which can be entered from either side at any point.\nFor the full run, drop in from the crosscut between Hayride and Lord. A tight chute leads to a steep section; cross Maiden Lane into open hardwoods. Follow the glades down to the drainage that crosses Hackett’s and exit right. Staying left of the creek here leads to an obviously improved glade on skier’s left.",

  // The Partridge
  "ecdd7363-bb61-46de-9658-641551d95f77":
    "Tight conifer glades between Liftline and Goat.\nSki along Haychute, drop into the woods, and keep trending right until the line comes out on middle National.\nHistory: cut in 1985 by Skip, who first called it “Skippy’s Dream”. It was renamed after Roger, of Roger’s Chute, skied over a nesting partridge (more likely a spruce grouse) on an early run and took it home for a stew. (Kim Brown, Stowe Reporter.)",

  // The Riverbed
  "34517fd5-1d45-4c53-8344-b0740d85552b":
    "A wide riverbed off Chin Clip, almost as wide as a cut trail, with a few small waterfalls to drop.\nLook for the obvious entrance on skier’s right of Chin Clip; a tight drop-in opens quickly. Ski down to a rope line closing off a large waterfall drop into a flat pool. Traverse right there, then either drop back into the Riverbed or ski Whitewater.",

  // The Sneak
  "6d13f18e-aca7-46a2-a99b-ae729b3197ab":
    "Not a glade so much as a route: the only way to reach the top of Sunny Spruce from Sensation without walking.\nLook for a drop-in on skier’s right of the final headwall of Upper Smuggler’s. A few tight turns lead to a traverse right beneath a prominent rock band, which comes out above Sunny Spruce. It links the trails up here with a run on Upper Smuggler’s, and can also reach Town Line Chutes and Butt Crack, or Notch lines usually accessed from Stowe when starting from the Smugglers’ Notch side.",

  // The Survey Line
  "e1d87045-0c05-4381-834e-dc674ac7f200":
    "Like Pipeline, but much steeper, narrower and more serious. The line is officially closed.\nThe narrow entrance is off Chillcoot near its intersection with Catwalk. It quickly turns steep: hop turns and half turns lead down a narrow chute into dense vegetation. A small mandatory air gives way to lower-angle woods to finish. It needs time to fill in and is best in fresh snow.",

  // The Tusk
  "3cd6ae4b-2b90-4812-b0f7-46a8b84958bb":
    "The most prominent slide on the Spruce Peak side. When it slid, it reportedly blocked the Notch Road with dirt and debris; earlier glade cuts happen to lead straight to it.\nSki Upper Smugglers to an area boundary disk on skier’s right and side-slip into a small aisle that opens into a drainage wide enough for tight turns. The top entrance to the slide is usually a jumble of rocks and stumps; a better entrance is a little farther down. A short upper section reaches a low-angle bushy section; below it is the crux, where the line steepens over a series of ice bulges. Ski through tight chokes and small drops out to the Notch Road.\nIt needs a lot of snow to be skiable.",

  // Thunder Bowl
  "6dc92760-9b4a-40b7-8622-a20dc87ce3e1":
    "A short bowl on the back side of Mount Mansfield. It is usually wind-scoured and needs a lot of snow.\nPick through the rocks and ski the bowl down to treeline, then skin back up the way in.",

  // Tits
  "697faf4a-86e1-4751-b4a7-ddf0eee07c8c":
    "Woods on skier’s left of the Riverbed.\nDrop into the Riverbed and turn left into the woods as soon as an opening is obvious. A tight chute leads to a wider hardwood glade, similar to Whitewater, that continues all the way down to the Chin Clip runout.\nHistory: cut by Dale, a Cliff House caretaker who kept a private stash for years and cut several classics, including Tomba and Angel Food.",

  // Tomba
  "5a8eb05b-63c4-4644-9ea2-7b94da2e39c9":
    "From the start of Perry Merrill, look for entrances to the woods on skier’s left. A conifer glade leads to a very short slide; ski the obvious chute to a waterfall drop, then air it or skirt it to rejoin Perry Merrill.",

  // Town Line Chutes
  "11cc3ada-d776-41e0-a037-f80e5d9201f8":
    "A hardwood glade and faint chute that end at the Cambridge–Stowe town line sign on the Notch Road, which gives the line its name.\nOn the first turn of West Run, ski into the woods and sidestep up and right. Traverse right, holding elevation, past a deep drainage into a hardwood glade. Drop in and follow a natural weakness down and right into a faint chute, and ski it to the Notch Road.",

  // Treasure Island
  "525a8e40-db10-4c82-b3f3-e643b74aa792":
    "A small patch of woods between Hayride and Hayride Loop with a few good turns.\nHistory: cut by the Friends of the Devil trail crew in 1990. (Kim Brown, Stowe Reporter.)",

  // Tres Amigos Glades
  "97b52e68-617a-442f-ba02-5e2277b5684a":
    "Glades shown on the resort trail map, included here for their history.\nThere are several entrances; the highest is on skier’s left of Hayride and easy to miss. A short, tight conifer entrance leads to a tight, technical chute, then wider but still steep hardwoods. Below Shyfter’s Shot, more glades continue down to Houghton’s.\nHistory: the “Tres Amigos” are John, Skip and Christian. What is now one glade was once about four separate lines: Tres Amigos, Red Sled, Major Jones and Oh Shit. (Kim Brown’s six-part series in the Stowe Reporter.)",

  // Triple Treasure
  "3057b8f4-9bef-41b3-a922-f0b46bce9294":
    "Hardwood glades between Hackett’s Highway and North Slope, said to be the first glade cut in this area when the Mountain Triple was introduced.",

  // Troll
  "2cd49d4c-f38e-4117-b2a3-ac66d5fd4f74":
    "A short chute and glade off Sunrise.\nTake the long, obvious traverse into the woods on skier’s right of Sunrise and crest a knoll into a short chute. It opens briefly into a wider glade before spilling out onto Toll Road.\nHistory: cut in the 1990s by a local named Jeffrey as an alternative to the busy glades of the Front Four. (Kim Brown, Stowe Reporter.)",

  // Ultimate Chutes
  "9fb262ff-c6a5-4065-89ca-e536ea41d3f5":
    "One of the best lines in the Notch, and one of the most serious. Unlike most terrain reached from the gondola, where avalanche features are small and poorly connected, Ultimate Chute is steep, sustained and can slide along its whole length, and it sits above a 100-foot ice cliff. Vermont’s only avalanche fatality happened here, when a skier was swept over the cliff in a wet slide. Ski it only when conditions are favorable.\nTraverse out from Hellbrook just above the Football Fields. There is no easy way across: bushwhack and traverse, going high or low around thick sections and checking position often, while losing as little elevation as possible. Reach the far left end of the Football Fields and traverse around the corner. Stay high and enter the chute a little below the ice flow at the top. The chute is steep and well defined; keep track of the ice cliff below. Turn hard left and traverse through steep woods to the exit. From there, traverse right into the gully beneath the ice flow, or left into a much larger slide path; both lead down to the Notch Road.",

  // Upper Sepp’s
  "b13a699e-0c17-425c-afc5-4367b4482089":
    "Low-angle glades that loosely follow a faint drainage to Sepp’s Run, hence the name.\nFollow Lower Midway to just before it meets Lower Liftline and drop in on skier’s left.\nLink National Glades, The Partridge, Roger’s Chute and Upper Sepp’s for an all-glade run down the Front Four.",

  // Whitewater
  "1321dd41-1383-43ca-9b65-47ad24305def":
    "A hardwood glade to the right of the Riverbed, marked with a wooden “Whitewater” sign. Widely spaced trees lead to the Chin Clip runout.",

  // Wishbone
  "a23e9dd5-4048-4e13-958f-f06ffb0157c7":
    "A riverbed gully at the junction of Perry Merrill and Gondolier. It splits partway down: go left into Gondolier, or traverse right into a glade that exits onto Switchback.",
};
