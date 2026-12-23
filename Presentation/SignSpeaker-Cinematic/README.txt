SignSpeaker - interactive 3D presentation
=========================================

HOW TO RUN
  1. Double-click "Start Presentation.cmd".
     A small window opens (a local server) and the presentation opens by itself.
  2. It starts on slide 1. The first click or key also switches to full screen; press F if it does not.
  3. Keep the small window open while presenting. Close it when you are done.

  No installation and no internet connection are needed. Windows, with Microsoft Edge or Google Chrome.
  Opening index.html directly does not work: use the launcher.

CONTROLS
  Right arrow / Space / Page Down / click / clicker   next
  Left arrow / Page Up / right-click                  back
  Drag the glove or the Vision Box (slide 7)          turn it
  R                                                   full turn (slide 7), or replay the test video (slide 10)
  Home / End                                          first / last slide
  F  full screen      P  pause      B  black screen
  Move the mouse to show the slide bar at the bottom, then click a part to jump to that slide.
  Open one slide directly: add ?slide=7 to the address.

THE 11 SLIDES
   1 Introducing SignSpeaker    5 Hardware components        9 Software
   2 The problem                6 Circuit design            10 Real testing (your video)
   3 Project overview           7 CAD design in SolidWorks  11 Closing
   4 Objectives                 8 System architecture

  Slide 5 takes four clicks: the glove, the glove taken apart, the Vision Box, the Vision Box taken apart.
  Slide 7 takes two: the glove, then the Vision Box.
  Slide 8 says "Hi" out loud, so check the sound before you start.

ACCURACY NOTES
  - The 3D models follow the project's SolidWorks images. The glove's board is drawn compact, at about 80% of
    real scale next to the hand. The motion sensor is shown a little larger when it is taken apart.
  - Pin numbers, the 25 readings a second and the k-NN model come from the project's own firmware and code.
  - The dashboard on the laptop screen was recorded with the simulator input.

FILES
  index.html, js/   the presentation          seq/     rendered 3D shots
  media/            test video and voice      img/     component and CAD pictures
  fonts/            typeface                  CREDITS.txt  licences
