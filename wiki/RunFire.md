# Cave of Flames playthrough

[Cave guide](CaveOfFlames.md) · Input route (`proof/src/run-fire.js`) · Shared runner (`proof/src/playthrough.cjs`)

The local run covered **34 · Cave of Flames** through **41 · The Fire Element**. Run `node src/playthrough.cjs fire mountain` after the mountain leg to repeat it. The runner loads the preceding save, uses the game’s controls and advances at 60 ticks per second. Room changes, damage, enemy drops and rewards come from normal gameplay.

* Link entered with two hearts and fell once in the Bob-omb room. The retry continued from that room. He cleared the Spiked Beetles, Helmasaurs and Spiny Chuchus, opened the Map and Compass chests, collected both Small Keys and acquired the Cane of Pacci.
* In the lava basin he glided southeast for the 100 Rupee chest, dropped north and charged the pit to return to the whirlwind. He continued to the Big Key, opened the gate and broke a jar in the last room to heal before the fight.
* Three Cane hits and eleven sword strikes defeated Gleerok. The Fire Element sequence put Link at (192,144). The Heart Container raised capacity from four to five hearts and fully healed him. The exit warp returned him to (136,152) at the entrance with six bombs. Both tested runs left over 100 Rupees for the next leg.

This checks one route with deterministic randomness in the game’s CPU runner. It does not check the rendered scene or every optional chest.
