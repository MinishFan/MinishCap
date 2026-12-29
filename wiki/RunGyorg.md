# Continuous playtest · Gyorg Pair

[Walkthrough](GyorgPair.md) · Inputs (`proof/src/run-gyorg.js`) · Playthrough harness (`proof/src/playthrough.cjs`)

The [Palace walkthrough replay](PalaceWalkthrough.md) continued the previous leg’s own save after the Gyorg introduction. In PowerShell, use the same folder and options for both legs.

```powershell
$env:RUN_DIR='run-palace-walkthrough'
$env:PLAY_EASY='1'
$env:PLAY_SPEED='5'
$env:PLAY_PALACE_EXTRAS='1'
node src/playthrough.cjs gyorg palace
```

The leg begins in **Chapter 139** at (512,528). Link matches the exposed eyes with two copies, rides the blue Gyorgs, jumps back with Roc’s Cape and uses sword cuts to intercept incoming shots between formations. The test checks all seven combat phases and the two separate openings needed in each 24-health round.

After the return to (472,216), the test checks the Wind Element in **Chapter 140**, the Heart Container and full healing. A tap on the green warp at (440,264) returns Link to the Wind Tribe roof at (120,120) in **Chapter 141**. The next leg can start after Ezlo’s roof message.

The expanded Palace handoff had four hearts left. The Gyorg leg took 8,978 game ticks without a death, reaching a cumulative 523,050 ticks. The roof save retained ten full hearts, 29 arrows, four bombs and 100 Rupees. The replay watches the lit eyes, intercepts shots with the charged sword and waits for a new pattern if a parry hits the previous set. The test uses fixed randomness.
