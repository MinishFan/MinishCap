# Catch a Fairy in a bottle

[Controls](ControlsReference.md#equip-an-item-on-x) · [Castle supply alcove](Ending.md#fairies-during-the-escape) · [Fourth bottle](GoronCave.md)

1. Open Inventory with **I** or **Start**. Choose an **Empty Bottle** below the equipment grid. You can also choose a bottle in **Settings → X item**. The X badge marks the selected slot.
2. Stand about one tile away from a loose Fairy and face it. Tap **X** on the controller or touchscreen, or press **H** on the keyboard. The description follows your remapped key. Keyboard **X** rolls by default.
3. Link swings the bottle. On a catch, a corked bottle with a pink Fairy replaces the empty icon in the same slot. A miss leaves it empty. **Interact** (default **E**) shows a hint without using a bottle.
4. Press the equipped control again to release the Fairy and recover up to four hearts. Use it before you run out of health. Reaching zero hearts leaves stored Fairies in their bottles. Walking into a loose Fairy still gives a full refill.

The four bottle slots keep their own contents after saving and reloading. A bottle containing water, mineral water, milk, dog food, a charm or a potion cannot receive a Fairy. Catching requires reachable ground on Link’s floor. Swimming, rolling, carrying another object and ordinary outdoor Minish movement prevent a swing. The enlarged Minish tunnel allows it.

## Liquids and charms

Choose a bottle in **Inventory** or **Settings → X item** to equip it. Close the menu, then press **H** on the keyboard or **X** on the controller or touchscreen. If you remapped **X item**, use that control. Each press uses the selected slot once. The same slot stays equipped when empty.

The first empty bottle you own, reading left to right in Inventory, receives a new potion, Picolyte, milk, charm or water. A bottle of dog food stays reserved until you use it at the dish in Stockwell’s house. Acquiring a new bottle leaves the contents of every other slot in place.

* **Charms** show a ✦ on the filled bottle. [Visit a tenant](OptionalTown.md) to receive one. Drinking it changes Link’s tunic for 60 seconds of play. [Din gives red, Nayru blue and Farore violet](https://zelda.fandom.com/fr/wiki/Amulettes). Drinking another replaces the previous effect. Inventory pauses the timer and shows the remaining time. Saving keeps the color and remaining time. When the effect ends, the tunic returns to green.
* **Lon Lon Milk** shows the servings left. Drinking once leaves the second serving in the same slot.
* **Water** and **Mt. Crenel Mineral Water** can occupy different bottles. Collect water with **Interact**. Equip plain water for the blue bean and mineral water for the green bean. Fireplaces accept either kind from the selected slot. If you have no empty bottle at the hot spring, you can choose whether to replace ordinary water. Keeping it is the default.

The mixed inventory tests (`proof/src/bottle-gift-slots-test.cjs` and `proof/src/bottle-water-slots-test.cjs`) cover gifts, new bottles, full inventories, older saves, both beans, library fires and Pico Bloom. The Chrome check (`proof/src/bottle-menu-review.cjs`) compares the icons and contents across Inventory, Settings, an unrelated Rupee award, export and reload. The matching views are in `proof/src/bottle-menu-compare.png`.

## Animation and collection

The supplied LA Playerlink **bottle_swing** clip runs for 35 simulation frames. The bottle rests on the **itemA_L** hand socket. On frame four its mouth reaches forward. A successful catch consumes one actor, records item 40 and switches from **ItemBottle** to **ItemBottleFairy** with the animated **ItemFairy** inside. The award uses USA message `5:40`. Changing rooms before contact clears the pending swing.

Spring Fairies retain their flight path and direct healing. A Kinstone fountain records the same reward flag for a catch or a pickup. A captured Fairy cannot also refill Link’s health on contact. Great Fairies remain story characters.

In the Veil Falls chest cave (51/0), the Fairy jar releases a loose Fairy even at full health. Break the jar and swing from the adjacent tile to keep the Fairy. Walk onto its tile to collect it directly.

## Checks and comparisons

* The Chrome checks (`proof/src/bottle-x-controls-test.cjs` and `--phone`) exercise four slots at 1280 × 720 and 390 × 844. They cover both menus, remapped keys, simulated gamepad and touch input, repeat presses, identical potions, two milk servings, charms, Picolyte, Fairy release and reload.
* The quest check (`proof/src/bottle-x-quest-test.cjs`) tests the dog dish, both beans and both fireplaces with duplicate bottles. The tunic comparison (`proof/src/charm-tunics.png`) shows the same field and Inventory views with Ezlo and with the green cap. The test (`proof/src/charm-tunics.cjs`) checks each charm’s stats, save and reload, a paused timer and expiry at ×5.

* The gameplay test (`proof/src/bottle-catch-test.cjs`) uses staged rooms and bottle contents. It checks a miss, frame four, a selected third bottle, save and reload, manual release, reaching zero health, interrupted contact, occupied slots and different floor heights. It checks moving Fairies in South Hyrule Field and both Trilby springs, both Kinstone fountains, a Minish tunnel jar and swimming.
* The Edge test (`proof/src/bottle-controls-test.cjs`) uses a temporary profile, a late-game room with four available bottles and a staged Fairy. It remaps the keyboard action to **Z**, tests the standard controller **X** input and sends touch pointer events. Results (`proof/src/bottle-controls.log`)
* The Veil Falls test (`proof/src/sky-actors-test.cjs`) breaks the same jar in two separate visits to test direct healing and capture. It reloads after each visit and checks that no second reward appears. Results (`proof/src/bottle-veil.log`)
* Compare the swing (`proof/src/bottle-motion-comparison.png`), Inventory (`proof/src/bottle-inventory.png`), desktop Settings (`proof/src/bottle-settings.png`) and phone Settings (`proof/src/bottle-phone.png`). The controls checks simulate the controller and touchscreen in a browser.
