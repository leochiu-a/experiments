// Said in the menu and on the paper page alike.
export const KEYS: [string[], string][] = [
  [["W", "A", "S", "D"], "Drive. The arrow keys work too"],
  [["Shift"], "Hurry"],
  [["B"], "Brake"],
  [["Space"], "Hop"],
  [["Enter"], "Do what the white marker offers"],
  [["M"], "Map"],
  [["R"], "Set the van upright, or fetch it from the sea"],
  [["H"], "Horn"],
  [["L"], "Sound on or off"],
  [["Esc"], "Menu"],
];
export const TOUCH: [string, string][] = [
  ["Drive that way; pull further to hurry", "Drag with one finger"],
  ["Turn the view, move closer or away", "Two fingers"],
  ["Hop", "Tap the van"],
];

export function HowMade() {
  return (
    <>
      <p>
        Float is a study of <a href="https://bruno-simon.com">Bruno Simon’s portfolio</a>, where one drives a
        small car through his work. The idea of the drive is his. The island, the van, the words and every
        line of code here are new.
      </p>
      <p>
        <b>Three.js</b> draws it and <b>Rapier</b> decides what falls over. There are no model files and no
        sound files: the van is boxes and lathes, the leaves are 230 small hexagons around nothing, and the
        motor is two oscillators that follow the speed.
      </p>
      <p>
        One picture, 384 pixels square, says where the shore, the grass and the road are. The ground, the sea,
        the grass, the wheels and the trees all read that picture, so they agree.
      </p>
    </>
  );
}
